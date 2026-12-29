import { createHash } from 'node:crypto';
import { realpath } from 'node:fs/promises';
import * as path from 'path';
import { z } from 'zod';
import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { complete } from './ai/AIService';
import { configExists, loadConfig, nextId } from './config/ConfigStore';
import { DocumentType, ID_PREFIXES } from './domain/types';
import { applyDocUpdate } from './markdown/applyDocUpdate';
import { DocumentRepository, MarkdownDocument } from './markdown/DocumentRepository';
import { SectionEditError } from './markdown/SectionEditor';
import { searchDocuments } from './search/searchService';
import { getStatusSummary } from './status/statusService';
import { loadTemplate, renderTemplate, stripLeadingComments, TemplateName } from './templates/TemplateRegistry';
import { parseMarkdown, parseSections, stringifyMarkdown, todayString } from './utils/markdownUtils';
import { findDuplicateIds, validateDocument } from './validation/ValidationEngine';

export interface McpServeOptions {
  root?: string;
  write?: boolean;
  readonly?: boolean;
  ai?: boolean;
}

const CREATE_TYPES: Record<string, { type: DocumentType; template: TemplateName }> = {
  epic: { type: DocumentType.Epic, template: 'epic' },
  story: { type: DocumentType.Story, template: 'story' },
  task: { type: DocumentType.Task, template: 'task' },
  sprint: { type: DocumentType.Sprint, template: 'sprint' },
  decision: { type: DocumentType.Decision, template: 'decision' },
  'change-request': { type: DocumentType.ChangeRequest, template: 'change-request' },
  'change-report': { type: DocumentType.ChangeReport, template: 'change-report' },
};

function revisionOf(raw: string): string {
  return createHash('sha256').update(raw).digest('hex').slice(0, 16);
}

function jsonResult(data: unknown) {
  return { content: [{ type: 'text' as const, text: JSON.stringify(data, null, 2) }] };
}

function errorResult(message: string) {
  return { isError: true as const, content: [{ type: 'text' as const, text: message }] };
}

function summarize(doc: MarkdownDocument) {
  return {
    id: String(doc.frontmatter.id ?? ''),
    title: String(doc.frontmatter.title ?? ''),
    type: String(doc.frontmatter.type ?? ''),
    status: String(doc.frontmatter.status ?? ''),
    path: doc.relPath,
    revision: revisionOf(doc.raw),
  };
}

function documentPayload(doc: MarkdownDocument) {
  return {
    ...summarize(doc),
    frontmatter: doc.frontmatter,
    sections: parseSections(doc.body, true)
      .filter((s) => s.level === 2)
      .map((s) => ({ heading: s.heading, content: s.content })),
    body: doc.body,
  };
}

export async function createMposMcpServer(
  options: { root: string; write: boolean; ai: boolean; version: string }
): Promise<McpServer> {
  const root = options.root;
  const config = await loadConfig(root);
  const repository = new DocumentRepository(root);
  const write = options.write !== false;
  const ai = options.ai;

  const server = new McpServer(
    { name: 'markdownmpos', version: options.version },
    {
      instructions: [
        'MPOS stores product docs as Markdown with YAML frontmatter.',
        'Read mpos://doc/{id} or call get_document before editing.',
        'Edits are section-level only. Pass the current revision. Never rewrite a whole file.',
        write ? 'Reads and writes are enabled. Use update_document and create_document.' : 'This session is read-only (--readonly).',
        ai ? 'complete_section is enabled and uses the workspace AI provider.' : 'complete_section is disabled unless you pass --ai.',
      ].join(' '),
    }
  );

  server.registerResource(
    'document',
    new ResourceTemplate('mpos://doc/{id}', {
      list: async () => ({
        resources: (await repository.listAll()).map((doc) => ({
          uri: `mpos://doc/${doc.frontmatter.id}`,
          name: String(doc.frontmatter.id),
          description: `${doc.frontmatter.type}: ${doc.frontmatter.title}`,
          mimeType: 'text/markdown',
        })),
      }),
      complete: {
        id: async (value) =>
          (await repository.listAll())
            .map((d) => String(d.frontmatter.id))
            .filter((id) => id.toLowerCase().startsWith(value.toLowerCase())),
      },
    }),
    { description: 'A managed Markdown document in the MPOS workspace' },
    async (uri, vars) => {
      const doc = await repository.findById(String(vars.id ?? ''));
      if (!doc) throw new Error(`Document "${vars.id}" not found.`);
      return {
        contents: [{ uri: uri.toString(), mimeType: 'text/markdown', text: doc.raw }],
      };
    }
  );

  server.registerTool(
    'list_documents',
    {
      description: 'List managed documents, optionally filtered by type.',
      inputSchema: { type: z.string().optional() },
    },
    async ({ type }) => {
      const docs = await repository.listAll();
      return jsonResult(docs.filter((d) => !type || d.frontmatter.type === type).map(summarize));
    }
  );

  server.registerTool(
    'get_document',
    {
      description: 'Load a document by id (EPIC-001, prd, …) including revision and ## sections.',
      inputSchema: { id: z.string() },
    },
    async ({ id }) => {
      const doc = await repository.findById(id);
      if (!doc) return errorResult(`Document "${id}" not found.`);
      return jsonResult(documentPayload(doc));
    }
  );

  server.registerTool(
    'search_documents',
    {
      description: 'Search titles, ids, tags, body text, or a marker such as OPEN_QUESTION.',
      inputSchema: {
        query: z.string(),
        type: z.string().optional(),
        marker: z.string().optional(),
      },
    },
    async ({ query, type, marker }) => jsonResult(await searchDocuments(repository, query, { type, marker }))
  );

  server.registerTool(
    'validate_workspace',
    {
      description: 'Validate one document or the whole workspace (schema, headings, links, duplicate ids).',
      inputSchema: { id: z.string().optional() },
    },
    async ({ id }) => {
      const docs = id
        ? [await repository.findById(id)].filter((d): d is MarkdownDocument => Boolean(d))
        : await repository.listAll();
      if (id && docs.length === 0) return errorResult(`Document "${id}" not found.`);
      const results = [];
      for (const doc of docs) results.push(await validateDocument(root, doc, config));
      const duplicates = id ? [] : await findDuplicateIds(repository, config);
      return jsonResult({ results, duplicates });
    }
  );

  server.registerTool(
    'workspace_status',
    {
      description: 'Project name, planning counts, active sprint, and validation totals.',
      inputSchema: {},
    },
    async () => jsonResult(await getStatusSummary(root, config, repository))
  );

  if (write) {
    server.registerTool(
      'update_document',
      {
        description:
          'Replace or append one ## section and/or status. Requires the revision from get_document. Does not create headings.',
        inputSchema: {
          id: z.string(),
          revision: z.string(),
          section: z.string().optional(),
          text: z.string().optional(),
          append: z.boolean().optional(),
          status: z.string().optional(),
        },
      },
      async ({ id, revision, section, text, append, status }) => {
        const doc = await repository.findById(id);
        if (!doc) return errorResult(`Document "${id}" not found.`);
        if (revisionOf(doc.raw) !== revision) {
          return errorResult('Revision mismatch. Call get_document and retry with the current revision.');
        }
        if (!section && !status) return errorResult('Provide section and/or status.');
        try {
          const raw = applyDocUpdate(doc, { section, text, append, status });
          await repository.writeRaw(doc.absPath, raw);
          const updated = await repository.findById(id);
          return jsonResult(updated ? documentPayload(updated) : { ok: true });
        } catch (err) {
          const message = err instanceof SectionEditError || err instanceof Error ? err.message : String(err);
          return errorResult(message);
        }
      }
    );

    server.registerTool(
      'create_document',
      {
        description: 'Create an epic, story, task, sprint, decision, change-request, or change-report from the template.',
        inputSchema: {
          type: z.enum(['epic', 'story', 'task', 'sprint', 'decision', 'change-request', 'change-report']),
          title: z.string(),
          epic: z.string().optional(),
          story: z.string().optional(),
          owner: z.string().optional(),
          priority: z.string().optional(),
        },
      },
      async ({ type, title, epic, story, owner, priority }) => {
        try {
          const created = await createDocument(root, repository, { type, title, epic, story, owner, priority });
          return jsonResult(created);
        } catch (err) {
          return errorResult(err instanceof Error ? err.message : String(err));
        }
      }
    );
  }

  if (ai) {
    server.registerTool(
      'complete_section',
      {
        description: 'Draft Markdown for one section using the workspace AI provider. Does not write the file.',
        inputSchema: {
          prompt: z.string(),
          id: z.string().optional(),
          section: z.string().optional(),
        },
      },
      async ({ prompt, id, section }) => {
        if (!config.ai?.enabled) {
          return errorResult('AI is disabled. Run `mpos ai config --provider ollama --model llama3.1`.');
        }
        let systemPrompt = '';
        if (id) {
          const doc = await repository.findById(id);
          if (!doc) return errorResult(`Document "${id}" not found.`);
          systemPrompt += `\nDocument: "${doc.frontmatter.title}" (${doc.frontmatter.type})\nStatus: ${doc.frontmatter.status}\n`;
          if (section) {
            const match = parseSections(doc.body, true).find(
              (s) => s.level === 2 && s.heading.toLowerCase() === section.toLowerCase()
            );
            if (match) systemPrompt += `\nCurrent section "${section}":\n${match.content}\n`;
          }
        }
        if (section) systemPrompt += `\nTarget section: "${section}"\n`;
        try {
          const result = await complete(config, { prompt, systemPrompt: systemPrompt || undefined, sectionHeading: section });
          return jsonResult(result);
        } catch (err) {
          return errorResult(err instanceof Error ? err.message : String(err));
        }
      }
    );
  }

  server.registerPrompt(
    'edit-section',
    {
      description: 'Instructions for a section-level edit of an existing document.',
      argsSchema: { id: z.string(), section: z.string() },
    },
    async ({ id, section }) => {
      const doc = await repository.findById(id);
      if (!doc) throw new Error(`Document "${id}" not found.`);
      return {
        messages: [
          {
            role: 'user' as const,
            content: {
              type: 'text' as const,
              text: [
                `Edit only ## ${section} in ${id} (${doc.relPath}).`,
                `Revision: ${revisionOf(doc.raw)}`,
                'Call get_document, then update_document with that revision. Do not change other sections or headings.',
                `Current document:\n\n${doc.raw}`,
              ].join('\n'),
            },
          },
        ],
      };
    }
  );

  return server;
}

async function createDocument(
  root: string,
  repository: DocumentRepository,
  options: { type: string; title: string; epic?: string; story?: string; owner?: string; priority?: string }
) {
  const title = options.title.trim();
  if (!title || /[\r\n]/.test(title)) throw new Error('Provide a non-empty, single-line title.');
  const spec = CREATE_TYPES[options.type];
  const vars: Record<string, string> = { title, date: todayString(), owner: options.owner ?? '' };

  if (spec.type === DocumentType.Story) {
    if (!options.epic) throw new Error('Story requires epic.');
    const epicDoc = await repository.findById(options.epic);
    if (epicDoc?.frontmatter.type !== DocumentType.Epic) throw new Error(`Epic "${options.epic}" not found.`);
    vars.epic_id = options.epic;
    vars.epic_slug = path.basename(epicDoc.absPath, '.md').slice(options.epic.length + 1);
  }

  if (spec.type === DocumentType.Task) {
    if (!options.story) throw new Error('Task requires story.');
    const storyDoc = await repository.findById(options.story);
    if (storyDoc?.frontmatter.type !== DocumentType.Story) throw new Error(`Story "${options.story}" not found.`);
    vars.story_id = options.story;
    vars.story_slug = path.basename(storyDoc.absPath, '.md').slice(options.story.length + 1);
    vars.epic_id = options.epic ?? String(storyDoc.frontmatter.epic ?? '');
  }

  const id = await nextId(root, spec.type);
  vars.id = id;
  const template = await loadTemplate(root, spec.template);
  let rendered = renderTemplate(stripLeadingComments(template), vars);
  if (options.priority) {
    const parsed = parseMarkdown(rendered);
    parsed.frontmatter.priority = options.priority;
    rendered = stringifyMarkdown(parsed.frontmatter, parsed.content);
  }
  const destPath = repository.resolveNewPath(spec.type, id, title);
  await repository.writeRaw(destPath, rendered);
  const created = await repository.findById(id);
  if (!created) throw new Error(`Created ${id} but could not read it back.`);
  return documentPayload(created);
}

export async function serveMcp(options: McpServeOptions, version: string): Promise<void> {
  const root = await realpath(options.root ?? process.cwd());
  if (!(await configExists(root))) {
    throw new Error(`Not an MPOS workspace: ${root}. Run mpos init, or pass --root.`);
  }
  const server = await createMposMcpServer({
    root,
    write: options.readonly ? false : options.write !== false,
    ai: Boolean(options.ai),
    version,
  });
  await server.connect(new StdioServerTransport());
}
