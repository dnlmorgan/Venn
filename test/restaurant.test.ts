import { describe, expect, it } from "vitest";
import { Restaurant, RestaurantCollection } from "../src/restaurant";

describe("Restaurant", () => {
	it("creates a valid restaurant", () => {
		const restaurant = new Restaurant("r1", "Marugame Udon", ["Japanese"], 2, 4.5, ["vegetarian"]);

		expect(restaurant.id).toBe("r1");
		expect(restaurant.name).toBe("Marugame Udon");
		expect(restaurant.cuisines).toEqual(["Japanese"]);
		expect(restaurant.priceLevel).toBe(2);
		expect(restaurant.rating).toBe(4.5);
		expect(restaurant.dietaryOptions).toEqual(["vegetarian"]);
	});

	it("rejects an empty ID", () => {
		expect(() => new Restaurant("", "Marugame Udon", ["Japanese"], 2, 4.5, ["vegetarian"])).toThrow();
	});

	it("rejects an empty name", () => {
		expect(() => new Restaurant("r1", "", ["Japanese"], 2, 4.5, ["vegetarian"])).toThrow();
	});

	it("rejects a restaurant with no cuisines", () => {
		expect(() => new Restaurant("r1", "Marugame Udon", [], 2, 4.5, ["vegetarian"])).toThrow();
	});

	it("rejects duplicate cuisines", () => {
		expect(() => new Restaurant("r1", "Marugame Udon", ["Japanese", "Japanese"], 2, 4.5, ["vegetarian"])).toThrow();
	});

	it("rejects an invalid price level", () => {
		expect(() => new Restaurant("r1", "Marugame Udon", ["Japanese"], 5, 4.5, ["vegetarian"])).toThrow();
	});

	it("rejects an invalid rating", () => {
		expect(() => new Restaurant("r1", "Marugame Udon", ["Japanese"], 2, 5.5, ["vegetarian"])).toThrow();
	});

	it("rejects duplicate dietary options", () => {
		expect(() => new Restaurant("r1", "Marugame Udon", ["Japanese"], 2, 4.5, ["vegetarian", "vegetarian"])).toThrow();
	});

	it("protects its internal arrays through defensive copying", () => {
		const cuisines = ["Japanese"];
		const dietaryOptions = ["vegetarian"];

		const restaurant = new Restaurant("r1", "Marugame Udon", cuisines, 2, 4.5, dietaryOptions);

		cuisines.push("Korean");
		dietaryOptions.push("vegan");

		expect(restaurant.cuisines).toEqual(["Japanese"]);
		expect(restaurant.dietaryOptions).toEqual(["vegetarian"]);

		const returnedCuisines = restaurant.cuisines;
		returnedCuisines.push("Thai");

		expect(restaurant.cuisines).toEqual(["Japanese"]);
	});
});

describe("RestaurantCollection", () => {
	const restaurant1 = new Restaurant("r1", "Marugame Udon", ["Japanese"], 2, 4.5, ["vegetarian"]);

	const restaurant2 = new Restaurant("r2", "Seoul House", ["Korean"], 3, 4.2, ["vegetarian"]);

	it("creates an empty restaurant collection", () => {
		const collection = new RestaurantCollection([]);

		expect(collection.restaurants).toEqual([]);
	});

	it("creates a collection containing restaurants", () => {
		const collection = new RestaurantCollection([restaurant1, restaurant2]);

		expect(collection.restaurants).toEqual([restaurant1, restaurant2]);
	});

	it("rejects duplicate restaurant IDs", () => {
		expect(() => new RestaurantCollection([restaurant1, restaurant1])).toThrow();
	});

	it("adds a restaurant to an empty collection", () => {
		const collection = new RestaurantCollection([]);

		const result = collection.addRestaurant(restaurant1);

		expect(result.ok).toBe(true);
		expect(collection.restaurants).toEqual([restaurant1]);
	});

	it("adds a different restaurant to an existing collection", () => {
		const collection = new RestaurantCollection([restaurant1]);

		const result = collection.addRestaurant(restaurant2);

		expect(result.ok).toBe(true);
		expect(collection.restaurants).toEqual([restaurant1, restaurant2]);
	});

	it("rejects a duplicate restaurant ID", () => {
		const collection = new RestaurantCollection([restaurant1]);

		const result = collection.addRestaurant(restaurant1);

		expect(result.ok).toBe(false);
		expect(collection.restaurants).toEqual([restaurant1]);
	});

	it("returns all restaurants in the collection", () => {
		const collection = new RestaurantCollection([restaurant1, restaurant2]);

		const result = collection.viewRestaurants();

		expect(result).toEqual([restaurant1, restaurant2]);
	});

	it("returns a defensive copy of the restaurant array", () => {
		const collection = new RestaurantCollection([restaurant1]);

		const result = collection.viewRestaurants();

		result.pop();

		expect(collection.restaurants).toEqual([restaurant1]);
	});

	it("finds restaurants by cuisine", () => {
		const collection = new RestaurantCollection([restaurant1, restaurant2]);

		expect(collection.findByCuisine("Japanese")).toEqual([restaurant1]);
	});

	it("returns an empty array when no restaurants match a cuisine", () => {
		const collection = new RestaurantCollection([restaurant1, restaurant2]);

		expect(collection.findByCuisine("Italian")).toEqual([]);
	});

	it("removes an existing restaurant", () => {
        const restaurant = new Restaurant(
            "r1",
            "Sushi Place",
            ["Japanese"],
            2,
            4.5,
            [],
        );
        const collection = new RestaurantCollection([restaurant]);

        const result = collection.removeRestaurant("r1");

        expect(result.ok).toBe(true);
        expect(collection.viewRestaurants()).toEqual([]);
    });

    it("returns an error when restaurant does not exist", () => {
        const restaurant = new Restaurant(
            "r1",
            "Sushi Place",
            ["Japanese"],
            2,
            4.5,
            [],
        );
        const collection = new RestaurantCollection([restaurant]);

        const result = collection.removeRestaurant("r2");

        expect(result.ok).toBe(false);
        expect(collection.viewRestaurants()).toEqual([restaurant]);
    });

    it("returns an error when restaurant ID is empty", () => {
        const restaurant = new Restaurant(
            "r1",
            "Sushi Place",
            ["Japanese"],
            2,
            4.5,
            [],
        );
        const collection = new RestaurantCollection([restaurant]);

        const result = collection.removeRestaurant("");

        expect(result.ok).toBe(false);
        expect(collection.viewRestaurants()).toEqual([restaurant]);
    });
});

