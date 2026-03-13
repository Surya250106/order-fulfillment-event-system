const db = require("../db/db")
const logger = require("../utils/logger")

/**
 * Process order message from SQS
 */
async function processOrder(message) {

  const body = JSON.parse(message.Body)

  // If message comes from SNS → SQS subscription
  const order = body.Message ? JSON.parse(body.Message) : body

  const orderId = order.order_id
  const correlationId =
    message.MessageAttributes?.correlationId?.StringValue || "unknown"

  try {

    logger.info({
      correlationId,
      orderId,
      message: "Received order message"
    })


    /**
     * Idempotency Check
     * Skip processing if already PROCESSED
     */
    const existingOrder = await db.query(
      "SELECT status FROM orders WHERE order_id=$1",
      [orderId]
    )

    if (
      existingOrder.rows.length > 0 &&
      existingOrder.rows[0].status === "PROCESSED"
    ) {

      logger.info({
        correlationId,
        orderId,
        message: "Order already processed - skipping"
      })

      return { status: "SKIPPED" }
    }


    /**
     * Simulate transient failure
     * (for testing retry and DLQ)
     */
    if (orderId.endsWith("7")) {

      logger.warn({
        correlationId,
        orderId,
        message: "Simulated transient failure"
      })

      throw new Error("Simulated transient failure")
    }


    /**
     * Process order
     */
    await db.query(
      "UPDATE orders SET status='PROCESSED', updated_at=NOW() WHERE order_id=$1",
      [orderId]
    )


    logger.info({
      correlationId,
      orderId,
      message: "Order successfully processed"
    })

    return { status: "PROCESSED" }

  } catch (error) {

    logger.error({
      correlationId,
      orderId,
      error: error.message
    })

    throw error
  }
}

module.exports = {
  processOrder
}