import { err, ok, type Result } from "./result";


/**
 * Represents a restaurant and the information used to evaluate its compatibility with a dining group.
 */
export class Restaurant {
	private readonly _id: string;
	private readonly _name: string;
	private readonly _cuisines: string[];
	private readonly _priceLevel: number;
	private readonly _rating: number;
	private readonly _dietaryOptions: string[];

    /**
     * Creates a restaurant after validating its details.
     * 
     * @param id Unique restaurant identifier.
     * @param name Restaurant name.
     * @param cuisines Cuisines offered by the restaurant.
     * @param priceLevel Price level from 1 to 4.
     * @param rating Restaurant rating from 0 to 5.
     * @param dietaryOptions Dietary options supported by the restaurant.
     * @throws Error if any of the parameters are invalid or an array contains duplicates.
     */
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

    /** @returns The restaurant's ID. */
	get id(): string {
		return this._id;
	}

    /** @returns The restaurant's name. */
	get name(): string {
		return this._name;
	}

    /** @returns The cuisines offered by the restaurant. */
	get cuisines(): string[] {
		return [...this._cuisines];
	}

    /** @returns The price level of the restaurant. */
	get priceLevel(): number {
		return this._priceLevel;
	}

    /** @returns The rating of the restaurant. */
	get rating(): number {
		return this._rating;
	}

    /** @returns The dietary options supported by the restaurant. */
	get dietaryOptions(): string[] {
		return [...this._dietaryOptions];
	}
}

/**
 * Stores and manages a collection of restaurants
 * 
 * Restaurant IDs must be unique within a collection
 */
export class RestaurantCollection {
	private readonly _restaurants: Restaurant[];

    /**
     * Creates a restaurant collection
     * 
     * @param restaurants Restaurants to include in the collection.
     * @throws Error if there are duplicate restaurant IDs in the collection.
     */
	constructor(restaurants: Restaurant[]) {
		if (new Set(restaurants.map((restaurant) => restaurant.id)).size !== restaurants.length) {
			throw new Error("Restaurant collection cannot have duplicate restaurant IDs.");
		}

		this._restaurants = [...restaurants];
	}

    /** @returns The restaurants in the collection. */
	get restaurants(): Restaurant[] {
		return [...this._restaurants];
	}

    /**
     * Adds a restaurant to the collection if its ID is not already present.
     * 
     * @param restaurant The restaurant to add.
     * @returns A result indicating success or failure.
     */
	addRestaurant(restaurant: Restaurant): Result<void, string> {
		if (this._restaurants.some((existing) => existing.id === restaurant.id)) {
			return err("Restaurant with the same ID already exists in the collection.");
		}

		this._restaurants.push(restaurant);
		return ok(undefined);
	}

	/**
	 * Removes a restaurant from the collection by its ID.
	 * 
	 * @param id The ID of the restaurant to remove.
	 * @returns A result indicating success or failure.
	 */
	removeRestaurant(id: string): Result<void, string> {
		if (id.trim() === "") {
			return err("Restaurant ID cannot be empty.");
		}

		const index = this._restaurants.findIndex((restaurant) => restaurant.id === id);

		if (index === -1) {
			return err("Restaurant not found in the collection.");
		}

		this._restaurants.splice(index, 1);
		return ok(undefined);
	}

    /**
     * Views all restaurants in the collection.
     * 
     * @returns An array of all restaurants in the collection.
     */
	viewRestaurants(): Restaurant[] {
		return [...this._restaurants];
	}

    /**
     * Finds restaurants by a specific cuisine.
     * 
     * @param cuisine The cuisine to search for.
     * @returns An array of restaurants that offer the specified cuisine.
     */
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
