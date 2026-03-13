const AWS = require("aws-sdk")
require("dotenv").config()

/**
 * Configure AWS SDK to connect to LocalStack
 */

AWS.config.update({
  region: process.env.AWS_REGION || "us-east-1",
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || "test",
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || "test",
  endpoint: process.env.AWS_ENDPOINT || "http://localstack:4566"
})

/**
 * Create SQS client
 */

const sqs = new AWS.SQS()

module.exports = sqs