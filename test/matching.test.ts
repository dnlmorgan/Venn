import { describe, expect, it } from "vitest";
import { makeDiner } from "../src/diner";
import { makeGroup } from "../src/group";
import { findMatches } from "../src/matching";
import {
	makeRestaurant,
	makeRestaurantCollection,
} from "../src/restaurant";

describe("findMatches", () => {
	it("finds restaurants that satisfy the group's constraints", () => {
		const diner = makeDiner(
			"d1",
			"Daniel",
			["Japanese"],
			2,
			["vegetarian"],
		);

		const matchingRestaurant = makeRestaurant(
			"r1",
			"Marugame Udon",
			["Japanese"],
			2,
			4.5,
			["vegetarian"],
		);

		const expensiveRestaurant = makeRestaurant(
			"r2",
			"Fancy Japanese",
			["Japanese"],
			4,
			4.8,
			["vegetarian"],
		);

		if (
			!diner.ok ||
			!matchingRestaurant.ok ||
			!expensiveRestaurant.ok
		) {
			throw new Error("Failed to create test data");
		}

		const group = makeGroup(
			"g1",
			"Friday Dinner",
			[diner.value],
		);

		const collection = makeRestaurantCollection([
			matchingRestaurant.value,
			expensiveRestaurant.value,
		]);

		if (!group.ok || !collection.ok) {
			throw new Error("Failed to create test data");
		}

		const result = findMatches(
			group.value,
			collection.value,
		);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value).toHaveLength(1);
			expect(result.value[0].restaurant.id).toBe("r1");
		}
	});

	it("excludes restaurants that do not satisfy dietary restrictions", () => {
		const diner = makeDiner(
			"d1",
			"Daniel",
			["Japanese"],
			3,
			["vegan"],
		);

		const restaurant = makeRestaurant(
			"r1",
			"Japanese Restaurant",
			["Japanese"],
			2,
			4.5,
			["vegetarian"],
		);

		if (!diner.ok || !restaurant.ok) {
			throw new Error("Failed to create test data");
		}

		const group = makeGroup(
			"g1",
			"Friday Dinner",
			[diner.value],
		);

		const collection = makeRestaurantCollection([
			restaurant.value,
		]);

		if (!group.ok || !collection.ok) {
			throw new Error("Failed to create test data");
		}

		const result = findMatches(
			group.value,
			collection.value,
		);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value).toEqual([]);
		}
	});

	it("gives a score based on how many diners prefer the restaurant's cuisine", () => {
		const diner1 = makeDiner(
			"d1",
			"Daniel",
			["Japanese"],
			3,
			[],
		);

		const diner2 = makeDiner(
			"d2",
			"Alex",
			["Korean"],
			3,
			[],
		);

		const diner3 = makeDiner(
			"d3",
			"Sarah",
			["Japanese", "Thai"],
			3,
			[],
		);

		const restaurant = makeRestaurant(
			"r1",
			"Japanese Restaurant",
			["Japanese"],
			2,
			4.5,
			[],
		);

		if (
			!diner1.ok ||
			!diner2.ok ||
			!diner3.ok ||
			!restaurant.ok
		) {
			throw new Error("Failed to create test data");
		}

		const group = makeGroup(
			"g1",
			"Friday Dinner",
			[
				diner1.value,
				diner2.value,
				diner3.value,
			],
		);

		const collection = makeRestaurantCollection([
			restaurant.value,
		]);

		if (!group.ok || !collection.ok) {
			throw new Error("Failed to create test data");
		}

		const result = findMatches(
			group.value,
			collection.value,
		);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value[0].score).toBeCloseTo(2 / 3);
		}
	});

	it("orders restaurants from highest compatibility to lowest", () => {
		const diner1 = makeDiner(
			"d1",
			"Daniel",
			["Japanese"],
			3,
			[],
		);

		const diner2 = makeDiner(
			"d2",
			"Alex",
			["Korean"],
			3,
			[],
		);

		const japaneseRestaurant = makeRestaurant(
			"r1",
			"Japanese Restaurant",
			["Japanese"],
			2,
			4.5,
			[],
		);

		const koreanRestaurant = makeRestaurant(
			"r2",
			"Korean Restaurant",
			["Korean"],
			2,
			4.5,
			[],
		);

		const fusionRestaurant = makeRestaurant(
			"r3",
			"Japanese Korean Restaurant",
			["Japanese", "Korean"],
			2,
			4.5,
			[],
		);

		if (
			!diner1.ok ||
			!diner2.ok ||
			!japaneseRestaurant.ok ||
			!koreanRestaurant.ok ||
			!fusionRestaurant.ok
		) {
			throw new Error("Failed to create test data");
		}

		const group = makeGroup(
			"g1",
			"Friday Dinner",
			[
				diner1.value,
				diner2.value,
			],
		);

		const collection = makeRestaurantCollection([
			japaneseRestaurant.value,
			koreanRestaurant.value,
			fusionRestaurant.value,
		]);

		if (!group.ok || !collection.ok) {
			throw new Error("Failed to create test data");
		}

		const result = findMatches(
			group.value,
			collection.value,
		);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(
				result.value.map(
					(match) => match.restaurant.id,
				),
			).toEqual([
				"r3",
				"r1",
				"r2",
			]);
		}
	});

	it("returns an empty result when there are no matching restaurants", () => {
		const diner = makeDiner(
			"d1",
			"Daniel",
			["Japanese"],
			1,
			[],
		);

		const restaurant = makeRestaurant(
			"r1",
			"Expensive Restaurant",
			["Japanese"],
			4,
			4.5,
			[],
		);

		if (!diner.ok || !restaurant.ok) {
			throw new Error("Failed to create test data");
		}

		const group = makeGroup(
			"g1",
			"Friday Dinner",
			[diner.value],
		);

		const collection = makeRestaurantCollection([
			restaurant.value,
		]);

		if (!group.ok || !collection.ok) {
			throw new Error("Failed to create test data");
		}

		const result = findMatches(
			group.value,
			collection.value,
		);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value).toEqual([]);
		}
	});

	it("gives a restaurant preferred by everyone the highest possible score", () => {
		const diner1 = makeDiner(
			"d1",
			"Daniel",
			["Japanese"],
			3,
			[],
		);

		const diner2 = makeDiner(
			"d2",
			"Alex",
			["Japanese", "Korean"],
			3,
			[],
		);

		const restaurant = makeRestaurant(
			"r1",
			"Japanese Restaurant",
			["Japanese"],
			2,
			4.5,
			[],
		);

		if (!diner1.ok || !diner2.ok || !restaurant.ok) {
			throw new Error("Failed to create test data");
		}

		const group = makeGroup(
			"g1",
			"Friday Dinner",
			[
				diner1.value,
				diner2.value,
			],
		);

		const collection = makeRestaurantCollection([
			restaurant.value,
		]);

		if (!group.ok || !collection.ok) {
			throw new Error("Failed to create test data");
		}

		const result = findMatches(
			group.value,
			collection.value,
		);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value).toHaveLength(1);
			expect(result.value[0].score).toBe(1);
		}
	});

	it("rejects an empty group", () => {
		const group = makeGroup(
			"g1",
			"Friday Dinner",
			[],
		);

		const collection = makeRestaurantCollection([]);

		if (!group.ok || !collection.ok) {
			throw new Error("Failed to create test data");
		}

		const result = findMatches(
			group.value,
			collection.value,
		);

		expect(result.ok).toBe(false);
	});
});