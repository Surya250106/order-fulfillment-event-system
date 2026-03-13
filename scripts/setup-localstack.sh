#!/bin/bash

echo "🚀 Setting up LocalStack SNS + SQS resources..."

# Create SNS topic
echo "Creating SNS topic..."
TOPIC_ARN=$(awslocal sns create-topic \
  --name order-topic \
  --query 'TopicArn' \
  --output text)

echo "SNS Topic created: $TOPIC_ARN"



# Create Dead Letter Queue
echo "Creating DLQ..."
DLQ_URL=$(awslocal sqs create-queue \
  --queue-name order-dlq \
  --query 'QueueUrl' \
  --output text)

echo "DLQ URL: $DLQ_URL"


# Get DLQ ARN
DLQ_ARN=$(awslocal sqs get-queue-attributes \
  --queue-url $DLQ_URL \
  --attribute-names QueueArn \
  --query 'Attributes.QueueArn' \
  --output text)

echo "DLQ ARN: $DLQ_ARN"



# Create main order queue with redrive policy
echo "Creating main order queue with DLQ redrive policy..."

QUEUE_URL=$(awslocal sqs create-queue \
  --queue-name order-queue \
  --attributes RedrivePolicy="{\"deadLetterTargetArn\":\"$DLQ_ARN\",\"maxReceiveCount\":\"3\"}" \
  --query 'QueueUrl' \
  --output text)

echo "Main queue URL: $QUEUE_URL"



# Get queue ARN
QUEUE_ARN=$(awslocal sqs get-queue-attributes \
  --queue-url $QUEUE_URL \
  --attribute-names QueueArn \
  --query 'Attributes.QueueArn' \
  --output text)

echo "Queue ARN: $QUEUE_ARN"



# Allow SNS to send messages to SQS
echo "Configuring queue policy..."

awslocal sqs set-queue-attributes \
  --queue-url $QUEUE_URL \
  --attributes '{
    "Policy": "{
      \"Version\":\"2012-10-17\",
      \"Statement\":[{
        \"Effect\":\"Allow\",
        \"Principal\":\"*\",
        \"Action\":\"sqs:SendMessage\",
        \"Resource\":\"'"$QUEUE_ARN"'\" 
      }]
    }"
  }'


# Subscribe SQS queue to SNS topic
echo "Subscribing queue to SNS topic..."

awslocal sns subscribe \
  --topic-arn $TOPIC_ARN \
  --protocol sqs \
  --notification-endpoint $QUEUE_ARN


echo "✅ LocalStack messaging infrastructure ready!"