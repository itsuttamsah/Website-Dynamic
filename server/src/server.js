import './config/loadEnv.js';
import app from './app.js';
import pool from './config/database.js';
import { ensureBootstrapAdmin } from './services/authService.js';

const port = Number(process.env.PORT || 5000);

async function startServer() {
  try {
    await pool.query('SELECT 1');
    await ensureBootstrapAdmin();
    app.listen(port, () => {
      console.log(`API server listening on port ${port}`);
    });
  } catch (error) {
    console.error('API server failed to start:', error);
    await pool.end();
    process.exitCode = 1;
  }
}

void startServer();
