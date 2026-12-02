export const AREAS = ['Bole', 'Kazanchis', 'Piassa', 'Gerji'] as const;
export type Area = (typeof AREAS)[number];

export const ORDER_STATUSES = [
  'PENDING',
  'CONFIRMED',
  'PREPARING',
  'DELIVERED',
  'CANCELLED',
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export interface Page<T> {
  items: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface Dish {
  id: number;
  name: string;
  priceSantim: number;
  quantity: number;
}

export interface Order {
  id: number;
  customerId?: number;
  restaurantId?: number;
  customerName: string;
  phone: string;
  area: Area;
  dishes: Dish[];
  status: OrderStatus;
  totalSantim: number;
}