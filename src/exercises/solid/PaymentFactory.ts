
import {
  PaymentGateway,
  PixPayment,
  CreditCardPayment,
  BoletoPayment
} from "./final";

class PaymentFactory {
    static create(method: string): PaymentGateway {

        if (method === "PIX") {
            return new PixPayment();
        }

        if (method === "CREDIT_CARD") {
            return new CreditCardPayment();
        }
        
        if (method === "BOLETO") {
            return new BoletoPayment();
        }
        throw new Error("Método de pagamento não suportado");

    }
}