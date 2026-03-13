const request = require("supertest")
const { v4: uuidv4 } = require("uuid")

const API_URL = "http://localhost:8000"

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

describe("Integration Test - Order Processing Flow", () => {

  test("API → SNS → SQS → Consumer → DB should process order", async () => {

    const orderId = uuidv4()

    const orderPayload = {
      order_id: orderId,
      item: "Laptop",
      quantity: 1,
      customer_id: uuidv4()
    }

    // 1️⃣ Send order request
    const response = await request(API_URL)
      .post("/api/orders")
      .send(orderPayload)

    expect(response.statusCode).toBe(202)

    // 2️⃣ Wait for consumer to process message
    await sleep(5000)

    // 3️⃣ Check order status
    const statusResponse = await request(API_URL)
      .get(`/api/orders/${orderId}`)

    expect(statusResponse.statusCode).toBe(200)

    expect(statusResponse.body.status).toBe("PROCESSED")

  })

})