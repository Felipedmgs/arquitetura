import request from "supertest";
import { app } from "./app";

describe("POST /orders", () => {
  it("should create an order successfully", async () => {

    const response = await request(app)
      // Qual método e endpoint utilizar aqui?
      .post("/orders")
      .send({
        customerId: 123,
        items: [
          {
            productId: 100,
            quantity: 2,
            unitPrice: 10
          }
        ]
      });

    // ASSERT
    expect(response.status).toBe(201);

    expect(response.body.message).toBe("Order created successfully");
    expect(response.body.total).toBe(20);

  });


  it("should return 400 when quantity is invalid", async () => {
    // ARRANGE + ACT
    const response = await request(app)
      .post("/orders")
      .send({
        customerId: 123,
        items: [
          {
            productId: 100,
            quantity: 0,
            unitPrice: 10
          }
        ]
      });

    // ASSERT
    expect(response.status).toBe(400);
  });



});