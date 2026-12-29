export enum LogLevel {
  Debug = 0,
  Info = 1,
  Success = 2,
  Warn = 3,
  Error = 4,
  Silent = 5,
}

const color = {
  gray: (s: string) => `\x1b[90m${s}\x1b[0m`,
  blue: (s: string) => `\x1b[34m${s}\x1b[0m`,
  green: (s: string) => `\x1b[32m${s}\x1b[0m`,
  yellow: (s: string) => `\x1b[33m${s}\x1b[0m`,
  red: (s: string) => `\x1b[31m${s}\x1b[0m`,
  cyan: (s: string) => `\x1b[36m${s}\x1b[0m`,
  magenta: (s: string) => `\x1b[35m${s}\x1b[0m`,
  bold: (s: string) => `\x1b[1m${s}\x1b[0m`,
  dim: (s: string) => `\x1b[2m${s}\x1b[0m`,
};

let currentLevel: LogLevel = LogLevel.Info;
let dryRunMode = false;

export const logger = {
  setLevel(level: LogLevel): void {
    currentLevel = level;
  },

  setDryRun(enabled: boolean): void {
    dryRunMode = enabled;
  },

  debug(message: string): void {
    if (currentLevel <= LogLevel.Debug) console.log(color.gray(`[DEBUG] ${message}`));
  },

  info(message: string): void {
    if (currentLevel <= LogLevel.Info) console.log(color.blue('ℹ ') + message);
  },

  success(message: string): void {
    if (currentLevel <= LogLevel.Success) console.log(color.green('✓ ') + message);
  },

  warn(message: string): void {
    if (currentLevel <= LogLevel.Warn) console.log(color.yellow('⚠ ') + message);
  },

  error(message: string, err?: unknown): void {
    if (currentLevel <= LogLevel.Error) {
      console.error(color.red('✗ ') + message);
      if (err instanceof Error && currentLevel <= LogLevel.Debug) {
        console.error(color.gray(err.stack ?? err.message));
      }
    }
  },

  section(title: string): void {
    if (currentLevel <= LogLevel.Info) {
      console.log('');
      console.log(color.bold(color.cyan(`── ${title} ──`)));
    }
  },

  dryRun(message: string): void {
    if (currentLevel <= LogLevel.Info) console.log(color.magenta('[DRY-RUN] ') + color.gray(message));
  },

  conflict(message: string): void {
    if (currentLevel <= LogLevel.Warn) console.log(color.bold(color.red(`[CONFLICT] ${message}`)));
  },

  change(file: string, changeType: string): void {
    if (currentLevel <= LogLevel.Info) {
      const icon =
        changeType === 'addition' ? color.green('+') : changeType === 'removal' ? color.red('-') : color.yellow('~');
      console.log(`  ${icon} ${color.dim(file)}`);
    }
  },

  table(rows: [string, string][]): void {
    if (currentLevel <= LogLevel.Info) {
      const maxKey = Math.max(...rows.map(([k]) => k.length));
      for (const [key, value] of rows) {
        console.log(`  ${color.bold(key.padEnd(maxKey))}  ${value}`);
      }
    }
  },

  isDryRun(): boolean {
    return dryRunMode;
  },
};
