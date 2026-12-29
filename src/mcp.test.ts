import { mkdtemp, rm } from 'node:fs/promises';
import * as os from 'node:os';
import * as path from 'path';
import { afterEach, describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { buildCLI } from './cli/index';
import { createMposMcpServer } from './mcp';

async function initWorkspace(): Promise<string> {
  const root = await mkdtemp(path.join(os.tmpdir(), 'mpos-mcp-'));
  const cwd = process.cwd();
  process.chdir(root);
  try {
    await buildCLI().parseAsync(['node', 'mpos', 'init', '-n', 'MCP Test', '-d', 'handshake']);
  } finally {
    process.chdir(cwd);
  }
  return root;
}

async function connect(root: string, flags: { write?: boolean; ai?: boolean } = {}) {
  const server = await createMposMcpServer({
    root,
    write: flags.write !== false,
    ai: Boolean(flags.ai),
    version: '1.2.0',
  });
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'mpos-test', version: '1.2.0' });
  await Promise.all([server.connect(serverTransport), client.connect(clientTransport)]);
  return { client, server };
}

function parse(result: { content: Array<{ type: string; text?: string }>; isError?: boolean }) {
  const text = result.content.map((c) => c.text ?? '').join('');
  try {
    return { isError: Boolean(result.isError), data: JSON.parse(text) as unknown, text };
  } catch {
    return { isError: Boolean(result.isError), data: text, text };
  }
}

describe('MCP handshake', () => {
  const roots: string[] = [];
  afterEach(async () => {
    await Promise.all(roots.splice(0).map((dir) => rm(dir, { recursive: true, force: true })));
  });

  it('lists tools, reads a document, and applies a revision-checked section edit', async () => {
    const root = await initWorkspace();
    roots.push(root);
    const { client, server } = await connect(root);

    const init = client.getServerVersion();
    expect(init?.name).toBe('markdownmpos');
    expect(client.getServerCapabilities()?.tools).toBeTruthy();
    expect(client.getServerCapabilities()?.resources).toBeTruthy();

    const tools = await client.listTools();
    expect(tools.tools.map((t) => t.name).sort()).toEqual(
      ['create_document', 'get_document', 'list_documents', 'search_documents', 'update_document', 'validate_workspace', 'workspace_status'].sort()
    );

    const listed = parse(await client.callTool({ name: 'list_documents', arguments: { type: 'prd' } }));
    expect(listed.isError).toBe(false);
    expect(listed.data).toEqual(expect.arrayContaining([expect.objectContaining({ id: 'prd', type: 'prd' })]));

    const resource = await client.readResource({ uri: 'mpos://doc/prd' });
    expect(resource.contents[0]).toEqual(expect.objectContaining({ mimeType: 'text/markdown' }));
    expect(String(resource.contents[0].text)).toContain('id: prd');

    const created = parse(
      await client.callTool({
        name: 'create_document',
        arguments: { type: 'epic', title: 'Team workspaces' },
      })
    );
    expect(created.isError).toBe(false);
    const epic = created.data as { id: string; revision: string };
    expect(epic.id).toBe('EPIC-001');

    const before = parse(await client.callTool({ name: 'get_document', arguments: { id: 'EPIC-001' } }));
    const revision = (before.data as { revision: string }).revision;

    const stale = parse(
      await client.callTool({
        name: 'update_document',
        arguments: { id: 'EPIC-001', revision: 'deadbeef', section: 'Summary', text: 'stale' },
      })
    );
    expect(stale.isError).toBe(true);

    const updated = parse(
      await client.callTool({
        name: 'update_document',
        arguments: { id: 'EPIC-001', revision, section: 'Summary', text: 'Users can share a workspace.' },
      })
    );
    expect(updated.isError).toBe(false);
    expect((updated.data as { body: string }).body).toContain('Users can share a workspace.');
    expect((updated.data as { body: string }).body).toContain('## Goals');

    const search = parse(await client.callTool({ name: 'search_documents', arguments: { query: 'share a workspace' } }));
    expect(search.data).toEqual(expect.arrayContaining([expect.objectContaining({ id: 'EPIC-001' })]));

    await client.close();
    await server.close();
  });

  it('includes read and write tools by default, and omits writes when write is false', async () => {
    const root = await initWorkspace();
    roots.push(root);
    const enabled = await connect(root);
    const names = (await enabled.client.listTools()).tools.map((t) => t.name);
    expect(names).toEqual(expect.arrayContaining(['get_document', 'update_document', 'create_document']));
    await enabled.client.close();
    await enabled.server.close();

    const { client, server } = await connect(root, { write: false });
    const tools = await client.listTools();
    expect(tools.tools.map((t) => t.name)).not.toContain('update_document');
    expect(tools.tools.map((t) => t.name)).not.toContain('complete_section');
    await client.close();
    await server.close();
  });
});
