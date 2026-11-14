import { NinetyNineOrderAdapter } from "./NinetyNineOrderAdapter";

const order = {
  id: 123,
  storeId: 456,
  status: "CANCELLED"
};

const result = NinetyNineOrderAdapter.toExternalOrder(order);

console.log(result);