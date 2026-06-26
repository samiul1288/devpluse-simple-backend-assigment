import { Pool } from "pg";
import config from "../config";

export const pool = new Pool({
  connectionString: config.connection_string,
  ssl: {
    rejectUnauthorized: false,
  },
  connectionTimeoutMillis: 30000,
  idleTimeoutMillis: 30000,
});

pool.on("connect", () => {
  console.log("✅ PostgreSQL Connected");
});

pool.on("error", (err) => {
  console.log("POOL ERROR =>", err);
});


export const initDB = async () => {
  let client;

  try {
    console.log("Connecting to database...");

    client = await pool.connect();

    console.log("✅ Database connected successfully!");

    // ================= USERS TABLE =================
    await client.query(`
   CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role VARCHAR(20)
    DEFAULT 'contributor'
    CHECK (role IN ('contributor','maintainer')),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
    `);

    // ================= ISSUES TABLE =================
    await client.query(`
      CREATE TABLE IF NOT EXISTS issues (
        id SERIAL PRIMARY KEY,
        title VARCHAR(150) NOT NULL,
        description TEXT NOT NULL,
        type VARCHAR(20) NOT NULL 
          CHECK (type IN ('bug', 'feature_request')),
        status VARCHAR(20) DEFAULT 'open'
          CHECK (status IN ('open', 'in_progress', 'resolved')),
        reporter_id INT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        
       
      )
    `);

    console.log("✅ Tables created successfully!");
  } catch (error) {
    console.error("❌ Database Error:", error);
  } finally {
    client?.release();
  }
};
