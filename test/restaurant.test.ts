import { describe, expect, it } from "vitest";
import { addRestaurant, makeRestaurant, makeRestaurantCollection, viewRestaurants } from "../src/restaurant";

describe("makeRestaurant", () => {
	it("creates a valid restaurant", () => {
		const result = makeRestaurant(
			"r1",
			"Marugame Udon",
			["Japanese"],
			2,
			4.5,
			["vegetarian"],
		);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value.id).toBe("r1");
			expect(result.value.name).toBe("Marugame Udon");
			expect(result.value.cuisines).toEqual(["Japanese"]);
			expect(result.value.priceLevel).toBe(2);
			expect(result.value.rating).toBe(4.5);
			expect(result.value.dietaryOptions).toEqual(["vegetarian"]);
		}
	});

	it("rejects an empty ID", () => {
		const result = makeRestaurant(
			"",
			"Marugame Udon",
			["Japanese"],
			2,
			4.5,
			["vegetarian"],
		);

		expect(result.ok).toBe(false);
	});

	it("rejects an empty name", () => {
		const result = makeRestaurant(
			"r1",
			"",
			["Japanese"],
			2,
			4.5,
			["vegetarian"],
		);

		expect(result.ok).toBe(false);
	});

	it("rejects a restaurant with no cuisines", () => {
		const result = makeRestaurant(
			"r1",
			"Marugame Udon",
			[],
			2,
			4.5,
			["vegetarian"],
		);

		expect(result.ok).toBe(false);
	});

	it("rejects duplicate cuisines", () => {
		const result = makeRestaurant(
			"r1",
			"Marugame Udon",
			["Japanese", "Japanese"],
			2,
			4.5,
			["vegetarian"],
		);

		expect(result.ok).toBe(false);
	});

	it("rejects an invalid price level", () => {
		const result = makeRestaurant(
			"r1",
			"Marugame Udon",
			["Japanese"],
			5,
			4.5,
			["vegetarian"],
		);

		expect(result.ok).toBe(false);
	});

	it("rejects an invalid rating", () => {
		const result = makeRestaurant(
			"r1",
			"Marugame Udon",
			["Japanese"],
			2,
			5.5,
			["vegetarian"],
		);

		expect(result.ok).toBe(false);
	});

	it("rejects duplicate dietary options", () => {
		const result = makeRestaurant(
			"r1",
			"Marugame Udon",
			["Japanese"],
			2,
			4.5,
			["vegetarian", "vegetarian"],
		);

		expect(result.ok).toBe(false);
	});
});

describe("makeRestaurantCollection", () => {
	const restaurant1 = makeRestaurant(
		"r1",
		"Marugame Udon",
		["Japanese"],
		2,
		4.5,
		["vegetarian"],
	);

	const restaurant2 = makeRestaurant(
		"r2",
		"Seoul House",
		["Korean"],
		3,
		4.2,
		["vegetarian"],
	);

	it("creates an empty restaurant collection", () => {
		const result = makeRestaurantCollection([]);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value.restaurants).toEqual([]);
		}
	});

	it("creates a collection containing restaurants", () => {
		if (!restaurant1.ok || !restaurant2.ok) {
			throw new Error("Failed to create test restaurants");
		}

		const result = makeRestaurantCollection([
			restaurant1.value,
			restaurant2.value,
		]);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value.restaurants).toEqual([
				restaurant1.value,
				restaurant2.value,
			]);
		}
	});

	it("rejects duplicate restaurant IDs", () => {
		if (!restaurant1.ok) {
			throw new Error("Failed to create test restaurant");
		}

		const result = makeRestaurantCollection([
			restaurant1.value,
			restaurant1.value,
		]);

		expect(result.ok).toBe(false);
	});
});

describe("addRestaurant", () => {
	it("adds a restaurant to an empty collection", () => {
		const restaurant = makeRestaurant(
			"r1",
			"Marugame Udon",
			["Japanese"],
			2,
			4.5,
			["vegetarian"],
		);

		if (!restaurant.ok) {
			throw new Error("Failed to create test restaurant");
		}

		const collection = makeRestaurantCollection([]);

		if (!collection.ok) {
			throw new Error("Failed to create test collection");
		}

		const result = addRestaurant(
			collection.value,
			restaurant.value,
		);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value.restaurants).toEqual([
				restaurant.value,
			]);
		}
	});

	it("adds a different restaurant to an existing collection", () => {
		const restaurant1 = makeRestaurant(
			"r1",
			"Marugame Udon",
			["Japanese"],
			2,
			4.5,
			["vegetarian"],
		);

		const restaurant2 = makeRestaurant(
			"r2",
			"Seoul House",
			["Korean"],
			3,
			4.2,
			["vegetarian"],
		);

		if (!restaurant1.ok || !restaurant2.ok) {
			throw new Error("Failed to create test restaurants");
		}

		const collection = makeRestaurantCollection([
			restaurant1.value,
		]);

		if (!collection.ok) {
			throw new Error("Failed to create test collection");
		}

		const result = addRestaurant(
			collection.value,
			restaurant2.value,
		);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value.restaurants).toEqual([
				restaurant1.value,
				restaurant2.value,
			]);
		}
	});

	it("rejects a duplicate restaurant ID", () => {
		const restaurant = makeRestaurant(
			"r1",
			"Marugame Udon",
			["Japanese"],
			2,
			4.5,
			["vegetarian"],
		);

		if (!restaurant.ok) {
			throw new Error("Failed to create test restaurant");
		}

		const collection = makeRestaurantCollection([
			restaurant.value,
		]);

		if (!collection.ok) {
			throw new Error("Failed to create test collection");
		}

		const result = addRestaurant(
			collection.value,
			restaurant.value,
		);

		expect(result.ok).toBe(false);
	});
});

describe("viewRestaurants", () => {
	it("returns an empty array for an empty collection", () => {
		const collection = makeRestaurantCollection([]);

		if (!collection.ok) {
			throw new Error("Failed to create test collection");
		}

		const result = viewRestaurants(collection.value);

		expect(result).toEqual([]);
	});

	it("returns all restaurants in the collection", () => {
		const restaurant1 = makeRestaurant(
			"r1",
			"Marugame Udon",
			["Japanese"],
			2,
			4.5,
			["vegetarian"],
		);

		const restaurant2 = makeRestaurant(
			"r2",
			"Seoul House",
			["Korean"],
			3,
			4.2,
			["vegetarian"],
		);

		if (!restaurant1.ok || !restaurant2.ok) {
			throw new Error("Failed to create test restaurants");
		}

		const collection = makeRestaurantCollection([
			restaurant1.value,
			restaurant2.value,
		]);

		if (!collection.ok) {
			throw new Error("Failed to create test collection");
		}

		const result = viewRestaurants(collection.value);

		expect(result).toEqual([
			restaurant1.value,
			restaurant2.value,
		]);
	});

	it("returns a copy of the restaurant array", () => {
		const restaurant = makeRestaurant(
			"r1",
			"Marugame Udon",
			["Japanese"],
			2,
			4.5,
			["vegetarian"],
		);

		if (!restaurant.ok) {
			throw new Error("Failed to create test restaurant");
		}

		const collection = makeRestaurantCollection([
			restaurant.value,
		]);

		if (!collection.ok) {
			throw new Error("Failed to create test collection");
		}

		const result = viewRestaurants(collection.value);

		result.pop();

		expect(collection.value.restaurants).toEqual([
			restaurant.value,
		]);
	});
});