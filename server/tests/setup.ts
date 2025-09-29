import pool from "../src/db";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const schema = fs.readFileSync(path.join(__dirname, "../sql/schema.sql"), "utf-8");

beforeAll(async () => {
  await pool.query(schema); 
});

beforeEach(async () => {
  await pool.query("TRUNCATE todo RESTART IDENTITY CASCADE"); 
});

afterAll(async () => {
  await pool.end();
});
