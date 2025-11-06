import winston from 'winston';
import DailyRotateFile from 'winston-daily-rotate-file';

// Custom format for console output
const consoleFormat = winston.format.combine(
  winston.format.colorize(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.printf(({ timestamp, level, message, ...meta }) => {
    let msg = `${timestamp} [${level}]: ${message}`;
    if (Object.keys(meta).length > 0) {
      msg += ` ${JSON.stringify(meta)}`;
    }
    return msg;
  })
);

// JSON format for file output
const fileFormat = winston.format.combine(
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

// Create logger instance
const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  format: fileFormat,
  defaultMeta: { service: 'd-ride-backend' },
  transports: [
    // Error log file
    new DailyRotateFile({
      filename: 'logs/error-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      level: 'error',
      maxFiles: '30d',
      maxSize: '20m',
    }),
    
    // Combined log file
    new DailyRotateFile({
      filename: 'logs/combined-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxFiles: '30d',
      maxSize: '20m',
    }),
  ],
});

// Add console transport for development
if (process.env.NODE_ENV !== 'production') {
  logger.add(new winston.transports.Console({
    format: consoleFormat,
  }));
}

// Custom logger methods with metadata support
const loggerWithMeta = {
  error: (message, meta = {}) => {
    logger.error(message, meta);
  },
  
  warn: (message, meta = {}) => {
    logger.warn(message, meta);
  },
  
  info: (message, meta = {}) => {
    logger.info(message, meta);
  },
  
  http: (message, meta = {}) => {
    logger.http(message, meta);
  },
  
  debug: (message, meta = {}) => {
    logger.debug(message, meta);
  },
  
  // Helper for logging with request context
  withRequest: (req) => ({
    error: (message, meta = {}) => {
      logger.error(message, {
        ...meta,
        requestId: req.id,
        method: req.method,
        url: req.url,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
      });
    },
    
    info: (message, meta = {}) => {
      logger.info(message, {
        ...meta,
        requestId: req.id,
        method: req.method,
        url: req.url,
        ip: req.ip,
      });
    },
    
    debug: (message, meta = {}) => {
      logger.debug(message, {
        ...meta,
        requestId: req.id,
        method: req.method,
        url: req.url,
        ip: req.ip,
      });
    },
  }),
  
  // Helper for logging with user context
  withUser: (userId) => ({
    error: (message, meta = {}) => {
      logger.error(message, { ...meta, userId });
    },
    
    info: (message, meta = {}) => {
      logger.info(message, { ...meta, userId });
    },
    
    debug: (message, meta = {}) => {
      logger.debug(message, { ...meta, userId });
    },
  }),
};

export { loggerWithMeta as logger };