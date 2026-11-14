export interface DiscountStrategy {
  calculate(total: number): number;
}

class PremiumDiscountStrategy implements DiscountStrategy {
  calculate(total: number): number {
    return total * 0.15; // Apply 15% discount
  }
}

class VipDiscountStrategy implements DiscountStrategy {
  calculate(total: number): number {
    return total * 0.20;
  }
}


class NegativeDiscountStrategy implements DiscountStrategy {
  calculate(total: number): number {
    return -50;
  }
}