
import type { Server } from 'socket.io';
import type { JwtService } from '@nestjs/jwt';

import { OrdersGateway } from './orders.gateway';
import type { OrdersService } from './orders.service';
import type { Dish } from '../modules/dishes/dish.types';
import type { Order } from '../modules/orders/order.types';

describe('OrdersGateway', () => {
  let gateway: OrdersGateway;

  const emitMock = jest.fn();
  const toMock = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    toMock.mockReturnValue({
      emit: emitMock,
    });

    gateway = new OrdersGateway(
      {} as JwtService,
      {} as OrdersService,
    );

    gateway.server = {
      to: toMock,
    } as unknown as Server;
  });

  it('sends a dish update only to its restaurant room', () => {
    const dish: Dish = {
      id: 10,
      restaurantId: 1,
      name: 'Doro Wot',
      priceSantim: 45000,
    };

    gateway.handleDishUpdated(dish);

    expect(toMock).toHaveBeenCalledTimes(1);
    expect(toMock).toHaveBeenCalledWith('restaurant:1');
    expect(emitMock).toHaveBeenCalledTimes(1);
    expect(emitMock).toHaveBeenCalledWith('dish.updated', dish);
  });

  it('sends an order update only to its order room', () => {
    const order = {
      id: 101,
      restaurantId: 1,
    } as Order;

    gateway.handleOrderUpdated(order);

    expect(toMock).toHaveBeenCalledTimes(1);
    expect(toMock).toHaveBeenCalledWith('order:101');
    expect(emitMock).toHaveBeenCalledTimes(1);
    expect(emitMock).toHaveBeenCalledWith('order.updated', order);
  });
});

