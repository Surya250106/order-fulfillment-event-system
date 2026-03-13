const express = require("express")
const router = express.Router()
const db = require("../db/db")
const { publishOrderEvent } = require("../services/snsPublisher")
const logger = require("../utils/logger")

/**
 * POST /api/orders
 * Create new order and publish event
 */
router.post("/orders", async (req, res) => {
  const { order_id, item, quantity, customer_id } = req.body
  const correlationId = req.correlationId

  try {
    // Input validation
    if (!order_id || !item || !quantity || !customer_id) {
      return res.status(400).json({
        error: "Missing required fields",
      })
    }

    // Insert order with initial PENDING status
    await db.query(
      `INSERT INTO orders(order_id, item, quantity, customer_id, status)
       VALUES ($1,$2,$3,$4,'PENDING')
       ON CONFLICT (order_id) DO NOTHING`,
      [order_id, item, quantity, customer_id]
    )

    logger.info({
      correlationId,
      order_id,
      message: "Order stored with PENDING status"
    })

    // Publish event to SNS
    await publishOrderEvent(
      { order_id, item, quantity, customer_id },
      correlationId
    )

    logger.info({
      correlationId,
      order_id,
      message: "Order event published to SNS"
    })

    return res.status(202).json({
      message: "Order event published successfully",
      order_id
    })

  } catch (error) {

    logger.error({
      correlationId,
      order_id,
      error: error.message
    })

    return res.status(500).json({
      error: "Internal server error"
    })
  }
})



/**
 * GET /api/orders/:order_id
 * Get order status
 */
router.get("/orders/:order_id", async (req, res) => {
  const orderId = req.params.order_id
  const correlationId = req.correlationId

  try {

    const result = await db.query(
      "SELECT order_id,item,quantity,customer_id,status FROM orders WHERE order_id=$1",
      [orderId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Order not found"
      })
    }

    logger.info({
      correlationId,
      orderId,
      message: "Order status fetched"
    })

    return res.json(result.rows[0])

  } catch (error) {

    logger.error({
      correlationId,
      orderId,
      error: error.message
    })

    return res.status(500).json({
      error: "Internal server error"
    })
  }
})

module.exports = router