const { createLogger, format, transports } = require('winston');
const fs = require('fs');
if (!fs.existsSync('logs')) fs.mkdirSync('logs', { recursive: true });

module.exports = createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: format.combine(
    format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    format.printf(({ timestamp, level, message }) => `[${timestamp}] [${level.toUpperCase()}]: ${message}`)
  ),
  transports: [new transports.Console(), new transports.File({ filename: 'logs/execution.log' })],
});
