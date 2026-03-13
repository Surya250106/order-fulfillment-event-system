const express = require("express")
const cors = require("cors")
const bodyParser = require("body-parser")

const correlationIdMiddleware = require("./middleware/correlationId")
const ordersRoutes = require("./routes/orders")
const logger = require("./utils/logger")

const app = express()

/**
 * Global Middleware
 */
app.use(cors())
app.use(bodyParser.json())

/**
 * Correlation ID middleware
 */
app.use(correlationIdMiddleware)

/**
 * Health Check Endpoint
 */
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "api-service"
  })
})

/**
 * API Routes
 */
app.use("/api", ordersRoutes)

/**
 * Global Error Handler
 */
app.use((err, req, res, next) => {

  logger.error({
    correlationId: req.correlationId,
    error: err.message
  })

  res.status(500).json({
    error: "Internal Server Error"
  })
})

module.exports = app