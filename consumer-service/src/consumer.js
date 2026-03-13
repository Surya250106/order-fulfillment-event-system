require("dotenv").config()

const pollQueue = require("./worker")
const logger = require("./utils/logger")

async function startConsumer() {

  logger.info({
    service: "consumer-service",
    message: "Consumer service started"
  })

  while (true) {

    try {

      await pollQueue()

    } catch (error) {

      logger.error({
        error: error.message,
        message: "Consumer loop error"
      })

    }

    await new Promise(resolve => setTimeout(resolve, 1000))
  }
}

startConsumer()