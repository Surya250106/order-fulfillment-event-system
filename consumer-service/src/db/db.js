const { Pool } = require("pg")
require("dotenv").config()

/**
 * PostgreSQL connection pool for consumer service
 */

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
})

/**
 * Verify database connection at startup
 */
pool.connect()
  .then((client) => {
    console.log("✅ Consumer Service connected to PostgreSQL database")
    client.release()
  })
  .catch((err) => {
    console.error("❌ Consumer Service database connection error:", err)
  })


/**
 * Query helper function
 */
const query = async (text, params) => {
  try {
    const result = await pool.query(text, params)
    return result
  } catch (error) {
    console.error("Database query error:", error)
    throw error
  }
}

/**
 * Export database utilities
 */
module.exports = {
  pool,
  query
}