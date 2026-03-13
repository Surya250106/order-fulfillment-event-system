const sqs = require("./queue/sqsClient")
const { processOrder } = require("./services/orderProcessor")
const db = require("./db/db")
const logger = require("./utils/logger")

async function pollQueue() {

  try {

    const params = {
      QueueUrl: process.env.SQS_QUEUE_URL,
      MaxNumberOfMessages: 1,
      WaitTimeSeconds: 10,
      MessageAttributeNames: ["All"],
      AttributeNames: ["ApproximateReceiveCount"]
    }

    const response = await sqs.receiveMessage(params).promise()

    if (!response.Messages) {
      return
    }

    for (const message of response.Messages) {

      const receiveCount = parseInt(
        message.Attributes?.ApproximateReceiveCount || "1"
      )

      try {

        await processOrder(message)

        await sqs.deleteMessage({
          QueueUrl: process.env.SQS_QUEUE_URL,
          ReceiptHandle: message.ReceiptHandle
        }).promise()

        logger.info({
          message: "Message processed successfully"
        })

      } catch (error) {

        logger.error({
          error: error.message,
          message: "Processing failed"
        })

        if (receiveCount >= 3) {

          const body = JSON.parse(message.Body)
          const order = body.Message ? JSON.parse(body.Message) : body

          await db.query(
            "UPDATE orders SET status='FAILED', updated_at=NOW() WHERE order_id=$1",
            [order.order_id]
          )

          logger.error({
            order_id: order.order_id,
            message: "Order moved to DLQ"
          })

          await sqs.deleteMessage({
            QueueUrl: process.env.SQS_QUEUE_URL,
            ReceiptHandle: message.ReceiptHandle
          }).promise()
        }
      }
    }

  } catch (err) {

    logger.error({
      error: err.message,
      message: "Queue polling error"
    })
  }
}

module.exports = pollQueue