import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { logger } from '../utils/logger';

const execFileAsync = promisify(execFile);

export interface GitStatus {
  isRepo: boolean;
  branch: string;
  staged: string[];
  unstaged: string[];
  untracked: string[];
  ahead: number;
  behind: number;
}

export class GitService {
  constructor(private projectRoot: string) {}

  private async git(args: string[]): Promise<string> {
    const { stdout } = await execFileAsync('git', ['-C', this.projectRoot, ...args], {
      encoding: 'utf8',
      maxBuffer: 8 * 1024 * 1024,
    });
    return stdout;
  }

  async isGitRepo(): Promise<boolean> {
    try {
      const out = (await this.git(['rev-parse', '--is-inside-work-tree'])).trim();
      return out === 'true';
    } catch {
      return false;
    }
  }

  async init(): Promise<void> {
    await this.git(['init']);
    logger.success('Git repository initialized');
  }

  async getStatus(): Promise<GitStatus> {
    try {
      const porcelain = await this.git(['status', '--porcelain=v1', '-b']);
      const lines = porcelain.split('\n');
      const header = lines.shift() ?? '';
      const branchMatch = header.match(/^## ([^. \n]+)/);
      const ahead = Number(header.match(/ahead (\d+)/)?.[1] ?? 0);
      const behind = Number(header.match(/behind (\d+)/)?.[1] ?? 0);
      const staged: string[] = [];
      const unstaged: string[] = [];
      const untracked: string[] = [];
      for (const line of lines) {
        if (!line) continue;
        const x = line[0];
        const y = line[1];
        const file = line.slice(3);
        if (line.startsWith('??')) untracked.push(file);
        else {
          if (x !== ' ' && x !== '?') staged.push(file);
          if (y !== ' ' && y !== '?') unstaged.push(file);
        }
      }
      return {
        isRepo: true,
        branch: branchMatch?.[1] ?? 'main',
        staged,
        unstaged,
        untracked,
        ahead,
        behind,
      };
    } catch {
      return { isRepo: false, branch: '', staged: [], unstaged: [], untracked: [], ahead: 0, behind: 0 };
    }
  }

  async getDiff(files?: string[]): Promise<string> {
    try {
      const args = files && files.length > 0 ? ['diff', '--', ...files] : ['diff'];
      return await this.git(args);
    } catch {
      return '';
    }
  }

  async getStagedDiff(): Promise<string> {
    try {
      return await this.git(['diff', '--staged']);
    } catch {
      return '';
    }
  }
}
