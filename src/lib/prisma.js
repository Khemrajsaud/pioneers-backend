import "dotenv/config";
import pkg from "../generated/prisma/index.js";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const { PrismaClient } = pkg;

const databaseUrl = process.env.DATABASE_URL?.trim();

if (!databaseUrl) {
	throw new Error("DATABASE_URL is missing. Set it in the backend .env file.");
}

const pool = new Pool({
	connectionString: databaseUrl,
});

const adapter = new PrismaPg(pool);

const prisma = new PrismaClient({ adapter });

export default prisma;