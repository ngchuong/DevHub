import { WinstonModuleOptions } from 'nest-winston';
import * as winston from 'winston';
import { format } from 'winston';

const { combine, timestamp, errors, json, printf, colorize, metadata } = format;

// Custom format for console output (development)
const consoleFormat = printf(({ level, message, timestamp, context, trace, ...meta }) => {
  const contextStr = context ? `[${context}]` : '';
  const traceStr = trace ? `\n${trace}` : '';
  const metaStr = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  return `${timestamp} ${level} ${contextStr} ${message}${metaStr}${traceStr}`;
});

// Determine log level based on environment
const getLogLevel = (): string => {
  const env = process.env.NODE_ENV || 'development';
  const logLevel = process.env.LOG_LEVEL || '';

  if (logLevel) {
    return logLevel.toLowerCase();
  }

  return env === 'production' ? 'info' : 'debug';
};

// Determine if we should use file transport
const shouldLogToFile = (): boolean => {
  return process.env.NODE_ENV === 'production' || process.env.LOG_TO_FILE === 'true';
};

export const winstonConfig: WinstonModuleOptions = {
  level: getLogLevel(),
  format: combine(
    errors({ stack: true }), // Capture stack traces
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    metadata({ fillWith: ['context', 'trace'] }),
    json(), // JSON format for structured logging
  ),
  defaultMeta: {
    service: 'devhub-backend',
    environment: process.env.NODE_ENV || 'development',
  },
  transports: [
    // Console transport - always enabled
    new winston.transports.Console({
      format: combine(
        colorize({ all: true }),
        timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
        errors({ stack: true }),
        consoleFormat,
      ),
      handleExceptions: true,
      handleRejections: true,
    }),

    // File transport for errors - always enabled
    new winston.transports.File({
      filename: 'logs/error.log',
      level: 'error',
      format: combine(timestamp(), errors({ stack: true }), json()),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
      handleExceptions: true,
      handleRejections: true,
    }),

    // File transport for all logs (production only)
    ...(shouldLogToFile()
      ? [
          new winston.transports.File({
            filename: 'logs/combined.log',
            format: combine(timestamp(), errors({ stack: true }), json()),
            maxsize: 5242880, // 5MB
            maxFiles: 10,
            handleExceptions: true,
            handleRejections: true,
          }),
        ]
      : []),
  ],
  // Handle uncaught exceptions and unhandled rejections
  exceptionHandlers: [
    new winston.transports.File({
      filename: 'logs/exceptions.log',
      format: combine(timestamp(), errors({ stack: true }), json()),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
  rejectionHandlers: [
    new winston.transports.File({
      filename: 'logs/rejections.log',
      format: combine(timestamp(), errors({ stack: true }), json()),
      maxsize: 5242880, // 5MB
      maxFiles: 5,
    }),
  ],
  exitOnError: false, // Don't exit on handled exceptions
};
