class NinetyNineOrderAdapter {
    private static statusMap = {
        ACCEPTED: "CONFIRMED",
        CANCELLED: "CANCELED",
        DELIVERED: "COMPLETED"
    };

    static toExternalStatus(status: string): string {
        // Seu código aqui
        const externalStatus =
            this.statusMap[status as keyof typeof this.statusMap];

        if (!externalStatus) {
            throw new Error(`Status desconhecido: ${status}`);
        }

        return externalStatus;
    }

    static toExternalOrder(order: {
        id: number;
        storeId: number;
        status: string;
    }) {
        const payload = {
            order_id: order.id,
            shop_id: order.storeId,
            status: this.toExternalStatus(order.status)
        };

        return payload;
    }

}

export { NinetyNineOrderAdapter };

