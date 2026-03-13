const request = require("supertest")
const app = require("../src/app")
const db = require("../src/db/db")

// Mock SNS publisher
jest.mock("../src/services/snsPublisher", () => ({
  publishOrderEvent: jest.fn().mockResolvedValue({
    MessageId: "mock-message-id"
  })
}))

describe("API Service Tests", () => {

  const testOrder = {
    order_id: "11111111-1111-1111-1111-111111111111",
    item: "Laptop",
    quantity: 1,
    customer_id: "22222222-2222-2222-2222-222222222222"
  }

  beforeAll(async () => {
    // Ensure DB table exists (optional safety)
    await db.query(`
      CREATE TABLE IF NOT EXISTS orders (
        order_id UUID PRIMARY KEY,
        item VARCHAR(255),
        quantity INTEGER,
        customer_id UUID,
        status VARCHAR(50)
      )
    `)
  })

  afterAll(async () => {
    // Clean up
    await db.query("DELETE FROM orders")
    await db.pool.end()
  })



  /**
   * Health Check Test
   */
  test("GET /health should return service status", async () => {

    const res = await request(app).get("/health")

    expect(res.statusCode).toBe(200)
    expect(res.body.status).toBe("ok")
  })



  /**
   * Create Order Test
   */
  test("POST /api/orders should create order and return 202", async () => {

    const res = await request(app)
      .post("/api/orders")
      .send(testOrder)

    expect(res.statusCode).toBe(202)
    expect(res.body.order_id).toBe(testOrder.order_id)

  })



  /**
   * Validation Test
   */
  test("POST /api/orders should fail if required fields missing", async () => {

    const res = await request(app)
      .post("/api/orders")
      .send({})

    expect(res.statusCode).toBe(400)
    expect(res.body.error).toBe("Missing required fields")

  })



  /**
   * Fetch Order Test
   */
  test("GET /api/orders/:order_id should return order status", async () => {

    const res = await request(app)
      .get(`/api/orders/${testOrder.order_id}`)

    expect(res.statusCode).toBe(200)
    expect(res.body.order_id).toBe(testOrder.order_id)
  })



  /**
   * Not Found Test
   */
  test("GET /api/orders/:order_id should return 404 for unknown order", async () => {

    const res = await request(app)
      .get("/api/orders/aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa")

    expect(res.statusCode).toBe(404)

  })

})