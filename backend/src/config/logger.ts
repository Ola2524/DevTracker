type LogLevel = 'info' | 'warn' | 'error' | 'debug';

const formatMessage = (level: LogLevel, message: string, meta?: unknown) => {
  const log = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...(meta !== undefined ? { meta } : {}),
  };
  return JSON.stringify(log);
};

export const logger = {
  info: (message: string, meta?: unknown) => console.log(formatMessage('info', message, meta)),
  warn: (message: string, meta?: unknown) => console.warn(formatMessage('warn', message, meta)),
  error: (message: string, meta?: unknown) => console.error(formatMessage('error', message, meta)),
  debug: (message: string, meta?: unknown) => {
    if (process.env.NODE_ENV === 'development') {
      console.debug(formatMessage('debug', message, meta));
    }
  },
};
