import { Order } from "../../../domain/entities/Order";

export interface OrderRepository {
  // Seu exercício aqui
  // Aqui você vai escrever o método findById
  findById(id: number): Promise<Order | null>;
  save(order: Order): Promise<void>;


}

