# Order Fulfillment Event Processor Architecture

## Overview

This project implements an Event-Driven Architecture (EDA) for
processing order fulfillment events in an e-commerce system.

The system decouples the API service from the order processing worker
using asynchronous messaging with AWS SNS and SQS (simulated locally
with LocalStack).

Key goals: - Scalability - Fault tolerance - Idempotent message
processing - Retry mechanisms - Dead-Letter Queue (DLQ) handling

------------------------------------------------------------------------

# System Architecture

Client \| POST /api/orders \| API Service (Producer) \| SNS Topic
(order-topic) \| SQS Queue (order-queue) \| Consumer Service (Worker) \|
PostgreSQL Database \| Dead Letter Queue (order-dlq)

------------------------------------------------------------------------

# Components

## API Service

Handles incoming order requests and publishes events.

Responsibilities: - Validate request payload - Store initial order with
status PENDING - Publish event to SNS - Provide order status endpoint

Endpoints:

POST /api/orders GET /api/orders/{order_id}

------------------------------------------------------------------------

## SNS Topic

Topic: order-topic

Used to broadcast order events to subscribers.

------------------------------------------------------------------------

## SQS Queue

Queue: order-queue

Responsibilities: - Store order messages - Retry failed processing -
Deliver messages to consumer workers

------------------------------------------------------------------------

## Consumer Service

Processes order events asynchronously.

Responsibilities: - Poll SQS queue - Simulate transient failures -
Ensure idempotent processing - Update database order status

------------------------------------------------------------------------

# Idempotency

Consumer ensures duplicate messages do not cause inconsistent state.

Logic: 1. Check order status 2. If PROCESSED → skip 3. Otherwise process
order

------------------------------------------------------------------------

# Retry Strategy

Retries are controlled using SQS Redrive Policy.

Retry flow:

Attempt 1 → Fail\
Attempt 2 → Fail\
Attempt 3 → Fail\
Move to DLQ

maxReceiveCount = 3

------------------------------------------------------------------------

# Dead Letter Queue

Queue: order-dlq

Purpose: - Capture permanently failing messages - Enable debugging and
inspection

Database status becomes:

FAILED

------------------------------------------------------------------------

# Database Schema

orders table

order_id UUID PRIMARY KEY\
item VARCHAR\
quantity INTEGER\
customer_id UUID\
status VARCHAR\
created_at TIMESTAMP\
updated_at TIMESTAMP

------------------------------------------------------------------------

# Order Lifecycle

PENDING → PROCESSED\
PENDING → FAILED

------------------------------------------------------------------------

# Logging

Structured logs include: - service name - orderId - correlationId -
message - timestamp

------------------------------------------------------------------------

# Infrastructure

Services managed using Docker Compose:

api-service\
consumer-service\
postgres database\
localstack (SNS + SQS)\
adminer (DB UI)

------------------------------------------------------------------------

# Local Development

LocalStack endpoint:

http://localhost:4566

Simulated AWS services: - SNS - SQS

------------------------------------------------------------------------

# Failure Simulation

Consumer intentionally fails when:

order_id ends with "7"

Example:

00000000-0000-0000-0000-000000000007

------------------------------------------------------------------------

# Testing

Unit Tests tests/unit

Integration Tests tests/integration

Validated flow:

API → SNS → SQS → Consumer → Database

------------------------------------------------------------------------

# Conclusion

This project demonstrates a resilient event-driven microservice
architecture with:

-   asynchronous event processing
-   retry mechanisms
-   idempotent consumers
-   dead-letter queues
-   containerized infrastructure
