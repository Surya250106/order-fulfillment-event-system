const { Pool } = require("pg")
require("dotenv").config()

/**
 * PostgreSQL Connection Pool
 * Uses DATABASE_URL from environment variables
 */

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

/**
 * Verify DB connection on startup
 */
pool
  .connect()
  .then((client) => {
    console.log("✅ API Service connected to PostgreSQL database")
    client.release()
  })
  .catch((err) => {
    console.error("❌ Failed to connect to database:", err)
  })

/**
 * Query helper
 */
const query = async (text, params) => {
  try {
    const res = await pool.query(text, params)
    return res
  } catch (error) {
    console.error("Database query error:", error)
    throw error
  }
}

/**
 * Export DB utilities
 */
module.exports = {
  query,
  pool,
}