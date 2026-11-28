export interface DiscountStrategy {
  calculate(total: number): number;
}

export class PremiumDiscountStrategy implements DiscountStrategy {
  calculate(total: number): number {
    return total * 0.15; // Apply 15% discount
  }
}

export class VipDiscountStrategy implements DiscountStrategy {
  calculate(total: number): number {
    return total * 0.20;
  }
}


export class NegativeDiscountStrategy implements DiscountStrategy {
  calculate(total: number): number {
    return -50;
  }
}