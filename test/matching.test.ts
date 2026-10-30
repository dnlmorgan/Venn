
import { describe, expect, it } from "vitest";
import { makeDiner } from "../src/diner";
import { makeGroup } from "../src/group";
import { findMatches } from "../src/matching";
import {
    Restaurant,
    RestaurantCollection,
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

        const matchingRestaurant = new Restaurant(
            "r1",
            "Marugame Udon",
            ["Japanese"],
            2,
            4.5,
            ["vegetarian"],
        );

        const expensiveRestaurant = new Restaurant(
            "r2",
            "Fancy Japanese",
            ["Japanese"],
            4,
            4.8,
            ["vegetarian"],
        );

        if (!diner.ok) {
            throw new Error("Failed to create test data");
        }

        const group = makeGroup(
            "g1",
            "Friday Dinner",
            [diner.value],
        );

        const collection = new RestaurantCollection([
            matchingRestaurant,
            expensiveRestaurant,
        ]);

        if (!group.ok) {
            throw new Error("Failed to create test data");
        }

        const result = findMatches(group.value, collection);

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

        const restaurant = new Restaurant(
            "r1",
            "Japanese Restaurant",
            ["Japanese"],
            2,
            4.5,
            ["vegetarian"],
        );

        if (!diner.ok) {
            throw new Error("Failed to create test data");
        }

        const group = makeGroup(
            "g1",
            "Friday Dinner",
            [diner.value],
        );

        const collection = new RestaurantCollection([restaurant]);

        if (!group.ok) {
            throw new Error("Failed to create test data");
        }

        const result = findMatches(group.value, collection);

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

        const restaurant = new Restaurant(
            "r1",
            "Japanese Restaurant",
            ["Japanese"],
            2,
            4.5,
            [],
        );

        if (!diner1.ok || !diner2.ok || !diner3.ok) {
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

        const collection = new RestaurantCollection([restaurant]);

        if (!group.ok) {
            throw new Error("Failed to create test data");
        }

        const result = findMatches(group.value, collection);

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

        const japaneseRestaurant = new Restaurant(
            "r1",
            "Japanese Restaurant",
            ["Japanese"],
            2,
            4.5,
            [],
        );

        const koreanRestaurant = new Restaurant(
            "r2",
            "Korean Restaurant",
            ["Korean"],
            2,
            4.5,
            [],
        );

        const fusionRestaurant = new Restaurant(
            "r3",
            "Japanese Korean Restaurant",
            ["Japanese", "Korean"],
            2,
            4.5,
            [],
        );

        if (!diner1.ok || !diner2.ok) {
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

        const collection = new RestaurantCollection([
            japaneseRestaurant,
            koreanRestaurant,
            fusionRestaurant,
        ]);

        if (!group.ok) {
            throw new Error("Failed to create test data");
        }

        const result = findMatches(group.value, collection);

        expect(result.ok).toBe(true);

        if (result.ok) {
            expect(
                result.value.map((match) => match.restaurant.id),
            ).toEqual(["r3", "r1", "r2"]);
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

        const restaurant = new Restaurant(
            "r1",
            "Expensive Restaurant",
            ["Japanese"],
            4,
            4.5,
            [],
        );

        if (!diner.ok) {
            throw new Error("Failed to create test data");
        }

        const group = makeGroup(
            "g1",
            "Friday Dinner",
            [diner.value],
        );

        const collection = new RestaurantCollection([restaurant]);

        if (!group.ok) {
            throw new Error("Failed to create test data");
        }

        const result = findMatches(group.value, collection);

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

        const restaurant = new Restaurant(
            "r1",
            "Japanese Restaurant",
            ["Japanese"],
            2,
            4.5,
            [],
        );

        if (!diner1.ok || !diner2.ok) {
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

        const collection = new RestaurantCollection([restaurant]);

        if (!group.ok) {
            throw new Error("Failed to create test data");
        }

        const result = findMatches(group.value, collection);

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

        const collection = new RestaurantCollection([]);

        if (!group.ok) {
            throw new Error("Failed to create test data");
        }

        const result = findMatches(group.value, collection);

        expect(result.ok).toBe(false);
    });
});
