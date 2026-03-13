require("dotenv").config()

const app = require("./app")
const logger = require("./utils/logger")

const PORT = process.env.PORT || 8000

/**
 * Start API Server
 */
app.listen(PORT, () => {

  logger.info({
    service: "api-service",
    port: PORT,
    message: "API Service started successfully"
  })

})