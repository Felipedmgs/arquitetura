import { Order } from "../../../domain/entities/Order";
import { InMemoryOrderRepository } from "./InMemoryOrderRepository";

async function main() {
    const repository = new InMemoryOrderRepository();

    const order = new Order(
        500,
        [{ productId: 10, quantity: 2, unitPrice: 15 }],
        102
    );

    await repository.save(order);

    const found = await repository.findById(102);
    const notFound = await repository.findById(999);

    console.log("Pedido encontrado:", found);
    console.log("Pedido inexistente:", notFound);
}

main().catch(console.error);