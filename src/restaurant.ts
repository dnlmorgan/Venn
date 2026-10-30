import { err, ok, type Result } from "./result";

export class Restaurant {
    private readonly _id: string;
    private readonly _name: string;
    private readonly _cuisines: string[];
    private readonly _priceLevel: number
    private readonly _rating: number;
    private readonly _dietaryOptions: string[];

    constructor(
        id: string,
        name: string,
        cuisines: string[],
        priceLevel: number,
        rating: number,
        dietaryOptions: string[],
    ) {
        if (id.trim() === "") {
            throw new Error("Restaurant ID cannot be empty.");
        }

        if (name.trim() === "") {
            throw new Error("Restaurant name cannot be empty.");
        }

        if (cuisines.length === 0) {
            throw new Error("Restaurant must have at least one cuisine.");
        }

        if (new Set(cuisines).size !== cuisines.length) {
            throw new Error("Restaurant cannot have duplicate cuisines.");
        }

        if (priceLevel < 1 || priceLevel > 4) {
            throw new Error("Price level must be between 1 and 4.");
        }

        if (rating < 0 || rating > 5) {
            throw new Error("Rating must be between 0 and 5.");
        }

        if (new Set(dietaryOptions).size !== dietaryOptions.length) {
            throw new Error("Restaurant cannot have duplicate dietary options.");
        }

        this._id = id;
        this._name = name;
        this._cuisines = [...cuisines];
        this._priceLevel = priceLevel;
        this._rating = rating;
        this._dietaryOptions = [...dietaryOptions];
    }

    get id(): string {
        return this._id;
    }

    get name(): string {
        return this._name;
    }

    get cuisines(): string[] {
        return [...this._cuisines];
    }

    get priceLevel(): number {
        return this._priceLevel;
    }

    get rating(): number {
        return this._rating;
    }

    get dietaryOptions(): string[] {
        return [...this._dietaryOptions];
    }
}

export class RestaurantCollection {
    private readonly _restaurants: Restaurant[];

    constructor(restaurants: Restaurant[]) {
        if (new Set(restaurants.map((restaurant) => restaurant.id)).size !== restaurants.length) {
            throw new Error("Restaurant collection cannot have duplicate restaurant IDs.");
        }

        this._restaurants = [...restaurants];
    }

    get restaurants(): Restaurant[] {
        return [...this._restaurants];
    }

    addRestaurant(restaurant: Restaurant): Result<void, string> {
        if (this._restaurants.some((existing) => existing.id === restaurant.id)) {
            return err("Restaurant with the same ID already exists in the collection.");
        }

        this._restaurants.push(restaurant);
        return ok(undefined);
    }

    viewRestaurants(): Restaurant[] {
        return [...this._restaurants];
    }

    findByCuisine(cuisine: string): Restaurant[] {
        return this._restaurants.filter((restaurant) => restaurant.cuisines.includes(cuisine));
    }
}

// export type Restaurant = {
//     id: string;
//     name: string;
//     cuisines: string[];
//     priceLevel: number;
//     rating: number;
//     dietaryOptions: string[];
// };
// 
// /**
//  * Creates a restaurant after validating its details.
//  * 
//  * @param id Unique restaurant identifier.
//  * @param name Restaurant name.
//  * @param cuisines Cuisines offered by the restaurant.
//  * @param priceLevel Price level from 1 to 4.
//  * @param rating Restaurant rating from 0 to 5.
//  * @param dietaryOptions Dietary options supported by the restaurant.
//  * @returns The restaurant, or an error message if its details are invalid.
//  */
// export function makeRestaurant(
//     id: string,
//     name: string,
//     cuisines: string[],
//     priceLevel: number,
//     rating: number,
//     dietaryOptions: string[],
// ): Result<Restaurant, string> {
//     if (id.trim() === "") {
//         return err("Restaurant ID cannot be empty.");
//     }
// 
//     if (name.trim() === "") {
//         return err("Restaurant name cannot be empty.");
//     }
// 
//     if (cuisines.length === 0) {
//         return err("Restaurant must have at least one cuisine.");
//     }
//     
//     if (new Set(cuisines).size !== cuisines.length) {
//         return err("Restaurant cannot have duplicate cuisines.");
//     }
// 
//     if (priceLevel < 1 || priceLevel > 4) {
//         return err("Price level must be between 1 and 4.");
//     }
// 
//     if (rating < 0 || rating > 5) {
//         return err("Rating must be between 0 and 5.");
//     }
// 
//     if (new Set(dietaryOptions).size !== dietaryOptions.length) {
//         return err("Restaurant cannot have duplicate dietary options.");
//     }
// 
//     return ok({
//         id,
//         name,
//         cuisines: [...cuisines],
//         priceLevel,
//         rating,
//         dietaryOptions: [...dietaryOptions],
//     });
// }
// 
// export type RestaurantCollection = {
//     restaurants: Restaurant[];
// };
// 
// /**
//  * Creates a collection of restaurants with unique IDs.
//  * 
//  * @param restaurants Restaurants to include in the collection.
//  * @returns The collection, or an error message if restaurant IDs are duplicated.
//  */
// export function makeRestaurantCollection(
//     restaurants: Restaurant[],
// ): Result<RestaurantCollection, string> {
//     if (new Set(restaurants.map((restaurant) => restaurant.id)).size !== restaurants.length) {
//         return err("Restaurant collection cannot have duplicate restaurant IDs.");
//     }
// 
//     return ok({
//         restaurants: [...restaurants],
//     });
// }
// 
// /**
//  * Adds a restaurant to a collection if its ID is not already present.
//  * 
//  * @param collection Collection to update.
//  * @param restaurant Restaurant to add.
//  * @returns The updated collection, or an error message if the ID already exists.
//  */
// export function addRestaurant(
//     collection: RestaurantCollection,
//     restaurant: Restaurant,
// ): Result<RestaurantCollection, string> {
//     if (collection.restaurants.some((existing) => existing.id === restaurant.id)) {
//         return err("Restaurant with the same ID already exists in the collection.");
//     }
// 
//     return ok({
//         restaurants: [...collection.restaurants, restaurant],
//     });
// }
// 
// /**
//  * Returns a copy of the restaurants in a collection.
//  * 
//  * @param collection Collection whose restaurants are requested.
//  * @returns A new array containing the collection's restaurants.
//  */
// export function viewRestaurants(
//     collection: RestaurantCollection,
// ): Restaurant[] {
//     return [...collection.restaurants];
// }