
import { DomainError } from "../errors/DomainError";
import { Order, OrderStatus } from "./Order";

describe("Order State Machine", () => {

    let order: Order;

    beforeEach(() => {
        // Criar uma nova instância de Order
        //Arrange
        order = new Order(500, [
            {
                productId: 10,
                quantity: 2,
                unitPrice: 15
            }
        ]);
    });


    it("should create an order with CREATED status", () => {

        // Validação do teste
        expect(order.status).toBe("CREATED");

    });


    it("should change status from CREATED to ACCEPTED", () => {

        // Act
        order.updateStatus("ACCEPTED");

        // Assert
        expect(order.status).toBe("ACCEPTED");

    });

    it("should reject transition from CREATED to DELIVERED", () => {
        // Act e Assert
        expect(() => {
            order.updateStatus("DELIVERED");

        }).toThrow(DomainError);

        // Verificar se o estado original foi preservado
        expect(order.status).toBe("CREATED");


    });

    it("should complete the order lifecycle", () => {


        // Act

        // Realizar as três transições
        order.updateStatus("ACCEPTED");
        order.updateStatus("INVOICED");
        order.updateStatus("DELIVERED");

        // Assert
        expect(order.status).toBe("DELIVERED");

    });



    const statuses: OrderStatus[] = [
        "CREATED",
        "ACCEPTED",
        "INVOICED",
        "DELIVERED",
        "CANCELED"
    ];



    it.each(statuses)
        (
            "should reject transition from CANCELED to %s",
            (newStatus) => {
                // Implementaremos depois
                // Cancelar o pedido
                order.updateStatus("CANCELED");

                // Act e Assert
                expect(() => {
                    order.updateStatus(newStatus);
                }).toThrow(DomainError);

                // Verificar se o estado final ainda é CANCELED
                expect(order.status).toBe("CANCELED");

            }

        );

    it.each(statuses)
        (
            "should reject transition from DELIVERED to %s",
            (newStatus) => {

                // Realizar as transições até DELIVERED
                order.updateStatus("ACCEPTED");
                order.updateStatus("INVOICED");
                order.updateStatus("DELIVERED");

                // Act e Assert
                expect(() => {
                    order.updateStatus(newStatus);
                }).toThrow(DomainError);

                // Verificar se o estado final ainda é DELIVERED
                expect(order.status).toBe("DELIVERED");
            }
        );

});