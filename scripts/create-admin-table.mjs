import 'dotenv/config';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL?.trim();
if (!connectionString) {
  throw new Error('DATABASE_URL is missing');
}

const pool = new Pool({ connectionString });
const sql = `
CREATE TABLE IF NOT EXISTS "Admin" (
  "id" TEXT NOT NULL,
  "username" TEXT NOT NULL,
  "password" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Admin_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "Admin_username_key" ON "Admin"("username");
`;

const client = await pool.connect();
try {
  await client.query(sql);
  console.log('Admin table ensured');
} finally {
  client.release();
  await pool.end();
}
