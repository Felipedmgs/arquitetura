import { DomainError } from "../errors/DomainError";

export type OrderItem = {
  productId: number;
  quantity: number;
  unitPrice: number;
};

export type OrderStatus =
  | "CREATED"
  | "ACCEPTED"
  | "INVOICED"
  | "DELIVERED"
  | "CANCELED";

export class Order {
  //  public readonly status = "CREATED";
  private _status: OrderStatus = "CREATED";

  // Define the allowed transitions for each status90regra esta aqui
  private static readonly allowedTransitions: Record<OrderStatus, OrderStatus[]> = {
    CREATED: ["ACCEPTED", "CANCELED"],
    ACCEPTED: ["INVOICED", "CANCELED"],
    INVOICED: ["DELIVERED"],
    DELIVERED: [],
    CANCELED: []
  };

  constructor(
    public readonly customerId: number,
    public readonly items: OrderItem[],
    public readonly id?: number
  ) {
    this.validate();
  }

  public get status(): OrderStatus {
    // Retorne a propriedade privada aqui
    return this._status;
  }

  public updateStatus(newStatus: OrderStatus): void {
    const allowed = Order.allowedTransitions[this.status];

    if (!allowed.includes(newStatus)) {
      throw new DomainError(
        `Invalid status transition from ${this.status} to ${newStatus}`
      );
    }

    this._status = newStatus;
  }


  private validate(): void {
    // O pedido deve possuir pelo menos um item
    if (this.items.length === 0) {
      throw new DomainError(
        "Order must have at least one item"
      );
    }

    // Validação dos itens
    for (const item of this.items) {
      if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
        throw new DomainError(
          "Quantity must be greater than zero"
        );
      }

      if (!Number.isFinite(item.unitPrice) || item.unitPrice < 0) {
        throw new DomainError(
          "Unit price cannot be negative"
        );
      }
    }
  }

  public getTotal(): number {
    return this.items.reduce(
      (total, item) =>
        total + item.quantity * item.unitPrice,
      0
    );
  }
}
