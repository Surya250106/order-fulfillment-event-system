# Order Fulfillment Event Processor

A resilient **event‑driven backend system** that processes e‑commerce
order events using **AWS SNS, SQS, retries, and Dead‑Letter Queues
(DLQ)**.

This project demonstrates best practices for building **fault‑tolerant
distributed systems** including idempotent consumers, asynchronous
processing, and containerized microservices.

------------------------------------------------------------------------

# Architecture Overview

Client \| POST /api/orders \| API Service (Producer) \| SNS Topic
(order-topic) \| SQS Queue (order-queue) \| Consumer Service (Worker) \|
PostgreSQL Database \| Dead Letter Queue (order-dlq)

------------------------------------------------------------------------

# Features

-   Event‑Driven Architecture (EDA)
-   Asynchronous order processing
-   Idempotent consumer design
-   Automatic retry handling
-   Dead‑Letter Queue support
-   Docker containerization
-   Local AWS simulation using LocalStack
-   Unit tests and integration tests
-   Structured logging with correlation IDs

------------------------------------------------------------------------

# Tech Stack

Backend - Node.js - Express.js

Messaging - AWS SNS - AWS SQS - LocalStack

Database - PostgreSQL

Infrastructure - Docker - Docker Compose

Testing - Jest

------------------------------------------------------------------------

# Project Structure

    order-fulfillment-event-system/
    │
    ├── api-service/
    │   ├── src/
    │   ├── tests/
    │   ├── Dockerfile
    │   └── package.json
    │
    ├── consumer-service/
    │   ├── src/
    │   ├── tests/
    │   ├── Dockerfile
    │   └── package.json
    │
    ├── db/
    │   └── init.sql
    │
    ├── scripts/
    │   └── setup-localstack.sh
    │
    ├── tests/
    │   ├── integration/
    │   └── unit/
    │
    ├── docker-compose.yml
    ├── .env.example
    ├── ARCHITECTURE.md
    └── README.md

------------------------------------------------------------------------

# Setup Instructions

## 1. Clone Repository

    git clone <repository-url>
    cd order-fulfillment-event-system

------------------------------------------------------------------------

## 2. Create Environment File

    cp .env.example .env

Edit `.env` if needed.

------------------------------------------------------------------------

## 3. Start the System

    docker-compose up --build

Services started:

-   API Service
-   Consumer Service
-   PostgreSQL
-   LocalStack
-   Adminer (optional DB UI)

------------------------------------------------------------------------

## 4. Setup Messaging Infrastructure

Run the setup script inside LocalStack:

    docker exec -it localstack bash /etc/localstack/init/ready.d/setup-localstack.sh

This creates:

-   SNS Topic
-   SQS Queue
-   Dead‑Letter Queue
-   SNS → SQS Subscription

------------------------------------------------------------------------

# API Documentation

## Create Order

POST `/api/orders`

Request Body

``` json
{
  "order_id": "UUID",
  "item": "Laptop",
  "quantity": 1,
  "customer_id": "UUID"
}
```

Response

    202 Accepted

------------------------------------------------------------------------

## Get Order Status

GET `/api/orders/{order_id}`

Example Response

``` json
{
  "order_id": "UUID",
  "item": "Laptop",
  "quantity": 1,
  "customer_id": "UUID",
  "status": "PROCESSED"
}
```

Statuses:

-   PENDING
-   PROCESSED
-   FAILED

------------------------------------------------------------------------

# Testing the System

## Successful Order

    curl -X POST http://localhost:8000/api/orders -H "Content-Type: application/json" -d '{
    "order_id":"11111111-1111-1111-1111-111111111111",
    "item":"Laptop",
    "quantity":1,
    "customer_id":"22222222-2222-2222-2222-222222222222"
    }'

Check status:

    curl http://localhost:8000/api/orders/11111111-1111-1111-1111-111111111111

Expected result:

    PROCESSED

------------------------------------------------------------------------

## DLQ Failure Scenario

Use an order id ending with **7**.

    curl -X POST http://localhost:8000/api/orders -H "Content-Type: application/json" -d '{
    "order_id":"00000000-0000-0000-0000-000000000007",
    "item":"Keyboard",
    "quantity":1,
    "customer_id":"33333333-3333-3333-3333-333333333333"
    }'

After retries the result will be:

    FAILED

------------------------------------------------------------------------

# Retry Mechanism

The system retries processing failures automatically.

Configuration:

    maxReceiveCount = 3

Retry flow:

Attempt 1 → Fail\
Attempt 2 → Fail\
Attempt 3 → Fail\
Move to DLQ

------------------------------------------------------------------------

# Dead Letter Queue

Queue:

    order-dlq

Purpose:

-   Store permanently failing messages
-   Allow debugging
-   Prevent infinite retry loops

------------------------------------------------------------------------

# Database Schema

  Column        Type
  ------------- -----------
  order_id      UUID
  item          VARCHAR
  quantity      INTEGER
  customer_id   UUID
  status        VARCHAR
  created_at    TIMESTAMP
  updated_at    TIMESTAMP

  : orders

------------------------------------------------------------------------

# Running Tests

Unit tests

    npm run test:unit

Integration tests

    npm run test:integration

------------------------------------------------------------------------

# Logging

Structured logs include:

-   service name
-   correlation ID
-   order ID
-   timestamp
-   log level

Example:

    Order successfully processed

------------------------------------------------------------------------

# Docker Services

    api-service
    consumer-service
    postgres
    localstack
    adminer

Start system

    docker-compose up

Stop system

    docker-compose down

------------------------------------------------------------------------

# Conclusion

This project demonstrates a **production‑style event‑driven backend
system** with:

-   asynchronous microservices
-   reliable message delivery
-   idempotent event processing
-   retry handling
-   dead‑letter queues
-   containerized infrastructure

Suitable for **scalable e‑commerce backend systems**.
