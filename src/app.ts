import express from "express";

import { InMemoryOrderRepository } from "./infra/repositories/InMemoryOrderRepository";
import { CreateOrderUseCase } from "./application/useCases/CreateOrderUseCase";
import { OrderController } from "./interfaces/http/controllers/OrderController";
import { InMemoryStockGateway } from "./infra/gateways/InMemoryStockGateway";

const app = express();

app.use(express.json());

// Dependências
const repository = new InMemoryOrderRepository();
const stockGateway = new InMemoryStockGateway();

const createOrderUseCase = new CreateOrderUseCase(
  repository,
  stockGateway
);

// Controller
const orderController = new OrderController(createOrderUseCase);

// Rota HTTP
app.post("/orders", (req, res) => {
  void orderController.create(req, res);
});

export { app };