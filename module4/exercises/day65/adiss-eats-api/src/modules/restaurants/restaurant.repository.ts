
import type { Restaurant } from './restaurant.types';

export const RESTAURANT_REPOSITORY = 'RESTAURANT_REPOSITORY';

export interface RestaurantRepository {
  all(): Restaurant[];
  byId(id: number): Restaurant | undefined;
  save(restaurant: Restaurant): void;
}

export class InMemoryRestaurantRepository implements RestaurantRepository {
  private readonly restaurants = new Map<number, Restaurant>();

  constructor(initialRestaurants: Restaurant[] = []) {
    for (const restaurant of initialRestaurants) {
      this.restaurants.set(restaurant.id, restaurant);
    }
  }

  all(): Restaurant[] {
    return Array.from(this.restaurants.values());
  }

  byId(id: number): Restaurant | undefined {
    return this.restaurants.get(id);
  }

  save(restaurant: Restaurant): void {
    this.restaurants.set(restaurant.id, restaurant);
  }
}
