import type { Order } from './order.types';

export const ORDER_REPOSITORY = 'ORDER_REPOSITORY';

export interface OrderRepository {
  byId(id: number): Order | undefined;
  all(): Order[];
  save(order: Order): void;
  delete(id: number): boolean;
}

const SEED_ORDERS: Order[] = [
  {
    id: 1,
    customerId: 1,
    restaurantId: 10,
    customerName: 'Abebe',
    phone: '0911223344',
    area: 'Bole',
    dishes: [{ id: 1, name: 'Doro Wot', priceSantim: 45000, quantity: 2 }],
    status: 'PENDING',
    totalSantim: 90000,
  },
  {
    id: 2,
    customerId: 1,
    restaurantId: 10,
    customerName: 'Abebe',
    phone: '0911223344',
    area: 'Bole',
    dishes: [{ id: 2, name: 'Tibs', priceSantim: 35000, quantity: 1 }],
    status: 'PREPARING',
    totalSantim: 35000,
  },
  {
    id: 3,
    customerId: 2,
    restaurantId: 20,
    customerName: 'Hana',
    phone: '0922334455',
    area: 'Gerji',
    dishes: [{ id: 3, name: 'Kitfo', priceSantim: 50000, quantity: 1 }],
    status: 'PENDING',
    totalSantim: 50000,
  },
];

export class InMemoryOrderRepository implements OrderRepository {
  private readonly orders = new Map<number, Order>();

  constructor(initialOrders: Order[] = SEED_ORDERS) {
    for (const order of initialOrders) {
      this.orders.set(order.id, order);
    }
  }

  byId(id: number): Order | undefined {
    return this.orders.get(id);
  }

  all(): Order[] {
    return Array.from(this.orders.values());
  }

  save(order: Order): void {
    this.orders.set(order.id, order);
  }

  delete(id: number): boolean {
    return this.orders.delete(id);
  }
}