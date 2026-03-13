const request = require("supertest")
const AWS = require("aws-sdk")

const API_URL = "http://localhost:8000"

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms))
}

describe("Integration Test - DLQ Flow", () => {

  test("Order should move to DLQ after retries", async () => {

    const failingOrderId = "00000000-0000-0000-0000-000000000007"

    const payload = {
      order_id: failingOrderId,
      item: "Keyboard",
      quantity: 1,
      customer_id: "12345678-1234-1234-1234-123456789000"
    }

    // Send order that triggers simulated failure
    const response = await request(API_URL)
      .post("/api/orders")
      .send(payload)

    expect(response.statusCode).toBe(202)

    // Wait for retries + DLQ move
    await sleep(45000)

    // Check order status
    const statusResponse = await request(API_URL)
      .get(`/api/orders/${failingOrderId}`)

    expect(statusResponse.body.status).toBe("FAILED")

  })

})