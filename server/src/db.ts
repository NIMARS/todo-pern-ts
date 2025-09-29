import {Pool} from "pg";
import dotenv from "dotenv";

dotenv.config({
  path: process.env.NODE_ENV === "test" ? ".env.test" : ".env",
});

const pool = new Pool({
    user: "todoadmin",
    password: "todoadmin",
    host: "127.0.0.1",
    port: 5432,
    database: "tododb"
});

export const poolTest = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

export default pool;

//  user:     "todoadmin",
//  password: "todoadmin",