import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { Pool } from 'pg';

const connectionString = process.env.DATABASE_URL?.trim();
if (!connectionString) {
  throw new Error('DATABASE_URL is missing');
}

const username = 'schooladmin';
const password = 'admin123';
const hashedPassword = await bcrypt.hash(password, 10);

const pool = new Pool({ connectionString });
const client = await pool.connect();

try {
  await client.query(
    `
    INSERT INTO "Admin" ("id", "username", "password", "createdAt")
    VALUES (gen_random_uuid()::text, $1, $2, CURRENT_TIMESTAMP)
    ON CONFLICT ("username") DO UPDATE
    SET "password" = EXCLUDED."password"
    `,
    [username, hashedPassword]
  );
  console.log('Seeded admin account:', username);
} finally {
  client.release();
  await pool.end();
}
