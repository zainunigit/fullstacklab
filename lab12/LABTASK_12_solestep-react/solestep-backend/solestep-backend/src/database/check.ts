import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { databaseOptions } from './database.config';

async function main() {
const db = new DataSource(databaseOptions);  try {
    await db.initialize();
    const version = await db.query(
      'SELECT current_database() AS name, current_user AS username',
    );
    console.log('Connected to PostgreSQL:', version[0]);
    const pending = await db.showMigrations();
    console.log(
      'Pending migrations:',
      pending ? 'yes — run npm run db:migrate' : 'no',
    );
  } finally {
    if (db.isInitialized) await db.destroy();
  }
}

void main().catch(error => {
  console.error('PostgreSQL connection failed:', error.message);
  process.exitCode = 1;
});