const { processOrder } = require("../src/services/orderProcessor")
const db = require("../src/db/db")

// Mock logger to avoid clutter in tests
jest.mock("../src/utils/logger", () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn()
}))

describe("Consumer Order Processing Tests", () => {

  const order = {
    order_id: "33333333-3333-3333-3333-333333333333",
    item: "Keyboard",
    quantity: 2,
    customer_id: "44444444-4444-4444-4444-444444444444"
  }

  const message = {
    Body: JSON.stringify({
      Message: JSON.stringify(order)
    }),
    MessageAttributes: {
      correlationId: {
        StringValue: "test-correlation-id"
      }
    }
  }

  beforeAll(async () => {

    await db.query(`
      CREATE TABLE IF NOT EXISTS orders (
        order_id UUID PRIMARY KEY,
        item VARCHAR(255),
        quantity INTEGER,
        customer_id UUID,
        status VARCHAR(50),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      )
    `)

    await db.query(
      "INSERT INTO orders(order_id,item,quantity,customer_id,status) VALUES ($1,$2,$3,$4,'PENDING')",
      [order.order_id, order.item, order.quantity, order.customer_id]
    )
  })

  afterAll(async () => {

    await db.query("DELETE FROM orders")
    await db.pool.end()

  })


  /**
   * Test successful processing
   */
  test("should process order successfully", async () => {

    const result = await processOrder(message)

    const dbResult = await db.query(
      "SELECT status FROM orders WHERE order_id=$1",
      [order.order_id]
    )

    expect(result.status).toBe("PROCESSED")
    expect(dbResult.rows[0].status).toBe("PROCESSED")

  })


  /**
   * Test idempotency (duplicate processing)
   */
  test("should skip already processed order", async () => {

    const result = await processOrder(message)

    expect(result.status).toBe("SKIPPED")

  })


  /**
   * Test simulated failure
   */
  test("should simulate transient failure", async () => {

    const failingOrder = {
      order_id: "00000000-0000-0000-0000-000000000007",
      item: "Mouse",
      quantity: 1,
      customer_id: "55555555-5555-5555-5555-555555555555"
    }

    await db.query(
      "INSERT INTO orders(order_id,item,quantity,customer_id,status) VALUES ($1,$2,$3,$4,'PENDING')",
      [failingOrder.order_id, failingOrder.item, failingOrder.quantity, failingOrder.customer_id]
    )

    const failingMessage = {
      Body: JSON.stringify({
        Message: JSON.stringify(failingOrder)
      })
    }

    await expect(processOrder(failingMessage))
      .rejects
      .toThrow("Simulated transient failure")

  })

})