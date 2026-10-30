import { describe, expect, it } from "vitest";
import { Diner } from "../src/diner";

describe("Diner", () => {
    it("creates a valid diner", () => {
        const diner = new Diner(
            "d1",
            "Daniel",
            ["Japanese", "Korean"],
            3,
            ["vegetarian"],
        );

        expect(diner.id).toBe("d1");
        expect(diner.name).toBe("Daniel");
        expect(diner.preferredCuisines).toEqual(["Japanese", "Korean"]);
        expect(diner.maxPriceLevel).toBe(3);
        expect(diner.dietaryRestrictions).toEqual(["vegetarian"]);
    });

    it("rejects an empty ID", () => {
        expect(() => new Diner("", "Daniel", ["Japanese"], 3, [])).toThrow(
            "Diner ID cannot be empty.",
        );
    });

    it("rejects an empty name", () => {
        expect(() => new Diner("d1", "", ["Japanese"], 3, [])).toThrow(
            "Diner name cannot be empty.",
        );
    });

    it("rejects an invalid maximum price level", () => {
        expect(() => new Diner("d1", "Daniel", ["Japanese"], 5, [])).toThrow(
            "Max price level must be between 1 and 4.",
        );
    });

    it("rejects duplicate preferred cuisines", () => {
        expect(
            () =>
                new Diner(
                    "d1",
                    "Daniel",
                    ["Japanese", "Japanese"],
                    3,
                    [],
                ),
        ).toThrow("Diner cannot have duplicate preferred cuisines.");
    });

    it("rejects duplicate dietary restrictions", () => {
        expect(
            () =>
                new Diner(
                    "d1",
                    "Daniel",
                    ["Japanese"],
                    3,
                    ["vegetarian", "vegetarian"],
                ),
        ).toThrow("Diner cannot have duplicate dietary restrictions.");
    });

    it("does not expose its internal arrays", () => {
        const cuisines = ["Japanese", "Korean"];
        const restrictions = ["vegetarian"];

        const diner = new Diner(
            "d1",
            "Daniel",
            cuisines,
            3,
            restrictions,
        );

        cuisines.push("Italian");
        restrictions.push("vegan");

        expect(diner.preferredCuisines).toEqual(["Japanese", "Korean"]);
        expect(diner.dietaryRestrictions).toEqual(["vegetarian"]);

        diner.preferredCuisines.push("Thai");
        diner.dietaryRestrictions.push("gluten-free");

        expect(diner.preferredCuisines).toEqual(["Japanese", "Korean"]);
        expect(diner.dietaryRestrictions).toEqual(["vegetarian"]);
    });
});