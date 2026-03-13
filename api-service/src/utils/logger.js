const pino = require("pino")

/**
 * Structured logger configuration
 * Includes timestamp and log level
 */

const logger = pino({
  level: process.env.LOG_LEVEL || "info",

  transport: {
    target: "pino-pretty",
    options: {
      colorize: true,
      translateTime: "SYS:standard"
    }
  },

  base: {
    service: "api-service"
  }
})

module.exports = logger