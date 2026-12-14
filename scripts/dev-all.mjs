import mongoose from 'mongoose';
import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

async function checkDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri || !uri.trim()) {
    console.warn('[TravelGo] Warning: MONGODB_URI is not set in .env (catalog routes will use demo fallback).');
    return;
  }
  try {
    await mongoose.connect(uri.trim(), { serverSelectionTimeoutMS: 5000 });
    console.log('[TravelGo] Database: Connected to MongoDB Atlas (travelgo)');
    await mongoose.disconnect();
  } catch (err) {
    console.warn(`[TravelGo] Database warning: ${err.message}`);
  }
}

async function main() {
  console.log('==============================================');
  console.log('  TravelGo Full-Stack Dev Launcher (dev:all)');
  console.log('  Frontend  : http://localhost:3000');
  console.log('  Backend   : http://localhost:3000/api/*');
  console.log('  API Docs  : http://localhost:3000/api/docs');
  console.log('  Health    : http://localhost:3000/api/health');
  console.log('==============================================');

  await checkDatabase();

  const nextBin = path.join(rootDir, 'node_modules', 'next', 'dist', 'bin', 'next');
  const child = spawn(process.execPath, [nextBin, 'dev'], {
    cwd: rootDir,
    stdio: 'inherit',
    env: process.env,
  });

  const forwardSignal = (signal) => {
    if (!child.killed) {
      child.kill(signal);
    }
  };
  process.on('SIGINT', () => forwardSignal('SIGINT'));
  process.on('SIGTERM', () => forwardSignal('SIGTERM'));

  child.on('exit', (code) => {
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error('[TravelGo] Failed to start dev:all:', err);
  process.exit(1);
});
