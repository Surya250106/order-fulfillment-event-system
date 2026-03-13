const AWS = require("aws-sdk")
const logger = require("../utils/logger")

// Configure AWS SDK for LocalStack
AWS.config.update({
  region: process.env.AWS_REGION || "us-east-1",
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || "test",
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "test",
  endpoint: process.env.AWS_ENDPOINT || "http://localstack:4566"
})

const sns = new AWS.SNS()

/**
 * Publish OrderPlaced event to SNS topic
 */
async function publishOrderEvent(order, correlationId) {

  try {

    const params = {
      TopicArn: process.env.SNS_TOPIC_ARN,
      Message: JSON.stringify(order),

      MessageAttributes: {
        correlationId: {
          DataType: "String",
          StringValue: correlationId
        },
        eventType: {
          DataType: "String",
          StringValue: "OrderPlaced"
        }
      }
    }

    const result = await sns.publish(params).promise()

    logger.info({
      correlationId,
      order_id: order.order_id,
      messageId: result.MessageId,
      message: "Order event published to SNS"
    })

    return result

  } catch (error) {

    logger.error({
      correlationId,
      order_id: order.order_id,
      error: error.message,
      message: "Failed to publish order event"
    })

    throw error
  }
}

module.exports = {
  publishOrderEvent
}