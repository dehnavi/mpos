import { Command } from 'commander';
import * as path from 'path';
import { registerInit } from './commands/init';
import { registerDoctor } from './commands/doctor';
import { registerStatus } from './commands/status';
import { registerDoc } from './commands/doc';
import { registerSearch } from './commands/search';
import { registerIde } from './commands/ide';
import { registerAi } from './commands/ai';
import { logger, LogLevel } from '../utils/logger';

export function buildCLI(): Command {
  const program = new Command();

  const invoked = path.basename(process.argv[1] ?? 'mpos').replace(/\.js$/, '');
  program
    .name(invoked === 'markdownmpos' ? 'markdownmpos' : 'mpos')
    .description('Markdown Project Operating System — local-first documentation and planning agent')
    .version(require('../../package.json').version, '-v, --version', 'Output the current version')
    .option('--debug', 'Enable debug logging', false)
    .option('--silent', 'Suppress all output except errors', false)
    .hook('preAction', (thisCommand) => {
      const opts = thisCommand.opts() as { debug?: boolean; silent?: boolean };
      if (opts.debug) logger.setLevel(LogLevel.Debug);
      if (opts.silent) logger.setLevel(LogLevel.Error);
    });

  // Register all commands
  registerInit(program);
  registerDoctor(program);
  registerStatus(program);
  registerDoc(program);
  registerSearch(program);
  registerIde(program);
  registerAi(program);
  program.command('mcp')
    .description('Serve MPOS documents over MCP stdio (read and write)')
    .option('--root <directory>', 'Initialized MPOS workspace', process.cwd())
    .option('--readonly', 'Disable create/update tools')
    .option('--write', 'Kept for compatibility; writes are on unless --readonly')
    .option('--ai', 'Allow drafting with the configured AI provider')
    .action(async (options) => {
      const { serveMcp } = await import('../mcp.js');
      await serveMcp(options, program.version()!);
    });

  // Handle unknown commands
  program.on('command:*', (operands: string[]) => {
    logger.error(`Unknown command: ${operands[0]}`);
    logger.info('Run `mpos --help` to see available commands');
    process.exit(1);
  });

  return program;
}
