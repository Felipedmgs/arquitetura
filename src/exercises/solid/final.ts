
interface PaymentGateway {
  pay(amount: number): boolean;
}

interface RefundablePayment {
  refund(amount: number): void;
}

class PixPayment implements PaymentGateway, RefundablePayment {
  pay(amount: number): boolean {
    console.log("Pagamento PIX:", amount);
    return true;
  }

  refund(amount: number): void {
    console.log("Estorno PIX:", amount);
  }
}

class CreditCardPayment implements PaymentGateway {
  pay(amount: number): boolean {
    console.log("Pagamento cartão:", amount);
    return true;
  }
}

class BoletoPayment implements PaymentGateway {
  pay(amount: number): boolean {
    console.log("Pagamento boleto:", amount);
    return true;
  }
}



class CheckoutService {
  constructor(private payment: PaymentGateway) {}

  checkout(amount: number): boolean {
    return this.payment.pay(amount);
  }
}

const checkout = new CheckoutService(new PixPayment());
checkout.checkout(100);
