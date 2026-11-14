import { Order } from "../../../domain/entities/Order";
import { OrderRepository } from "./OrderRepository";

export class InMemoryOrderRepository implements OrderRepository {
    // Sua implementação aqui

    // Aqui ficam armazenados os pedidos
    private orders: Order[] = [];

    async findById(id: number): Promise<Order | null> {
        const order = this.orders.find(order => order.id  === id);

        return order ?? null;
    }
}