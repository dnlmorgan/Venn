import { describe, expect, it } from "vitest";
import { Diner } from "../src/diner";
import { Group } from "../src/group";
import { findMatches } from "../src/matching";
import {
    Restaurant,
    RestaurantCollection,
} from "../src/restaurant";

describe("findMatches", () => {
    it("finds restaurants that satisfy the group's constraints", () => {
        const diner = new Diner(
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

        const group = new Group("g1", "Friday Dinner", [diner]);

        const collection = new RestaurantCollection([
            matchingRestaurant,
            expensiveRestaurant,
        ]);

        const result = findMatches(group, collection);

        expect(result.ok).toBe(true);

        if (result.ok) {
            expect(result.value).toHaveLength(1);
            expect(result.value[0].restaurant.id).toBe("r1");
        }
    });

    it("excludes restaurants that do not satisfy dietary restrictions", () => {
        const diner = new Diner(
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

        const group = new Group("g1", "Friday Dinner", [diner]);
        const collection = new RestaurantCollection([restaurant]);

        const result = findMatches(group, collection);

        expect(result.ok).toBe(true);

        if (result.ok) {
            expect(result.value).toEqual([]);
        }
    });

    it("gives a score based on how many diners prefer the restaurant's cuisine", () => {
        const diner1 = new Diner(
            "d1",
            "Daniel",
            ["Japanese"],
            3,
            [],
        );

        const diner2 = new Diner(
            "d2",
            "Alex",
            ["Korean"],
            3,
            [],
        );

        const diner3 = new Diner(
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

        const group = new Group(
            "g1",
            "Friday Dinner",
            [diner1, diner2, diner3],
        );

        const collection = new RestaurantCollection([restaurant]);

        const result = findMatches(group, collection);

        expect(result.ok).toBe(true);

        if (result.ok) {
            expect(result.value[0].score).toBeCloseTo(2 / 3);
        }
    });

    it("orders restaurants from highest compatibility to lowest", () => {
        const diner1 = new Diner(
            "d1",
            "Daniel",
            ["Japanese"],
            3,
            [],
        );

        const diner2 = new Diner(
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

        const group = new Group(
            "g1",
            "Friday Dinner",
            [diner1, diner2],
        );

        const collection = new RestaurantCollection([
            japaneseRestaurant,
            koreanRestaurant,
            fusionRestaurant,
        ]);

        const result = findMatches(group, collection);

        expect(result.ok).toBe(true);

        if (result.ok) {
            expect(
                result.value.map((match) => match.restaurant.id),
            ).toEqual(["r3", "r1", "r2"]);
        }
    });

    it("returns an empty result when there are no matching restaurants", () => {
        const diner = new Diner(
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

        const group = new Group("g1", "Friday Dinner", [diner]);
        const collection = new RestaurantCollection([restaurant]);

        const result = findMatches(group, collection);

        expect(result.ok).toBe(true);

        if (result.ok) {
            expect(result.value).toEqual([]);
        }
    });

    it("gives a restaurant preferred by everyone the highest possible score", () => {
        const diner1 = new Diner(
            "d1",
            "Daniel",
            ["Japanese"],
            3,
            [],
        );

        const diner2 = new Diner(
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

        const group = new Group(
            "g1",
            "Friday Dinner",
            [diner1, diner2],
        );

        const collection = new RestaurantCollection([restaurant]);

        const result = findMatches(group, collection);

        expect(result.ok).toBe(true);

        if (result.ok) {
            expect(result.value).toHaveLength(1);
            expect(result.value[0].score).toBe(1);
        }
    });

    it("rejects an empty group", () => {
        const group = new Group("g1", "Friday Dinner", []);

        const collection = new RestaurantCollection([]);

        const result = findMatches(group, collection);

        expect(result.ok).toBe(false);
    });
});
