import {
  DiscountStrategy,
  NegativeDiscountStrategy
} from "./DiscountStrategy";

function calculateFinalPrice(
  strategy: DiscountStrategy,
  total: number
): number {
  const discount = strategy.calculate(total);

  return total - discount;
}


const strategy = new NegativeDiscountStrategy();

console.log(calculateFinalPrice(strategy, 100));