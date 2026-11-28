import { Order } from "../../../domain/entities/Order";
import { InMemoryOrderRepository } from "./InMemoryOrderRepository";

describe("InMemoryOrderRepository", () => {

    it("should save and find an order by id", async () => {

        const repository = new InMemoryOrderRepository();

        const order = new Order(
            500,
            [{ productId: 10, quantity: 2, unitPrice: 15 }],
            102
        );

        await repository.save(order);

        const result = await repository.findById(102);

        // Vamos escrever a validação aqui
    });

    it("should return null when order does not exist", async () => {
        const repository = new InMemoryOrderRepository();

        const result = await repository.findById(999);

        expect(result).toBe(null);
    });

});