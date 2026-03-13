const pino = require("pino")

/**
 * Structured logger for consumer service
 * Includes service name and timestamps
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
    service: "consumer-service"
  }
})

module.exports = logger