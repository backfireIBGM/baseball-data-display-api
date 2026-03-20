import express from 'express';

export default function createDbCheckRouter(db, logger) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    try {
      logger.info('Running database check query...');
      const [rows] = await db.query('SELECT NOW() AS database_time');
      res.json({
        success: true,
        message: 'Connection successful',
        data: rows[0],
      });
    } catch (error) {
      console.error('--- DATABASE ERROR ---');
      console.error(error); 
      
      res.status(500).json({
        success: false,
        error: error.code,
        message: error.message
      });
    }
  });

  return router;
}
