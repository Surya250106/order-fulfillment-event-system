const { v4: uuidv4 } = require("uuid")

/**
 * Correlation ID Middleware
 *
 * Ensures every request has a unique correlation ID
 * for tracing across distributed services.
 */

function correlationIdMiddleware(req, res, next) {
  // Check if client already sent correlation ID
  let correlationId = req.headers["x-correlation-id"]

  // If not present, generate new one
  if (!correlationId) {
    correlationId = uuidv4()
  }

  // Attach to request object
  req.correlationId = correlationId

  // Attach to response header
  res.setHeader("x-correlation-id", correlationId)

  next()
}

module.exports = correlationIdMiddleware