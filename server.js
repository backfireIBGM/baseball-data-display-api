import 'dotenv/config';
import express from 'express';
import mysql from 'mysql2/promise';
import winston from 'winston';
import cors from 'cors';
import createDbCheckRouter from './routes/db-check.js';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    winston.format.printf(
      ({ level, message, timestamp }) => `${timestamp} ${level.toUpperCase()}: ${message}`
    )
  ),
  transports: [new winston.transports.Console()],
});

let db;
try {
  db = await mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: parseInt(process.env.DB_PORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  });
  logger.info(`MySQL pool initialized for ${process.env.DB_HOST}`);
} catch (error) {
  logger.error('Failed to initialize database pool:', error.message);
  process.exit(1);
}

app.use('/api/db-check', createDbCheckRouter(db, logger));

app.listen(port, () => {
  logger.info(`Server listening at http://localhost:${port}`);
});
