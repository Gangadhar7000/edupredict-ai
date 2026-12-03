type LogLevel = 'INFO' | 'WARN' | 'ERROR';

function formatMessage(level: LogLevel, message: string): string {
  const timestamp = new Date().toISOString();
  return `[${timestamp}] [${level}] ${message}`;
}

export const logger = {
  info(message: string): void {
    console.log(formatMessage('INFO', message));
  },
  warn(message: string): void {
    console.warn(formatMessage('WARN', message));
  },
  error(message: string, error?: unknown): void {
    if (error instanceof Error) {
      console.error(formatMessage('ERROR', `${message}: ${error.message}`));
      return;
    }
    console.error(formatMessage('ERROR', message));
  },
};
