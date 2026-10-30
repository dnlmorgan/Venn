import { describe, expect, it } from "vitest";
import { Diner } from "../src/diner";
import { Group } from "../src/group";

describe("Group", () => {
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
        2,
        ["vegetarian"],
    );

    it("creates a valid group", () => {
        const group = new Group(
            "g1",
            "Friday Dinner",
            [diner1, diner2],
        );

        expect(group.id).toBe("g1");
        expect(group.name).toBe("Friday Dinner");
        expect(group.diners).toHaveLength(2);
        expect(group.diners[0].id).toBe("d1");
        expect(group.diners[1].id).toBe("d2");
    });

    it("rejects an empty ID", () => {
        expect(() => new Group("", "Friday Dinner", [diner1])).toThrow(
            "Group ID cannot be empty.",
        );
    });

    it("rejects an empty name", () => {
        expect(() => new Group("g1", "", [diner1])).toThrow(
            "Group name cannot be empty.",
        );
    });

    it("rejects duplicate diners", () => {
        expect(
            () => new Group("g1", "Friday Dinner", [diner1, diner1]),
        ).toThrow("Group cannot have duplicate diners.");
    });

    it("preserves all diners", () => {
        const group = new Group(
            "g1",
            "Friday Dinner",
            [diner1, diner2],
        );

        expect(group.diners).toEqual([diner1, diner2]);
    });

    it("does not expose its internal diner array", () => {
        const diners = [diner1, diner2];
        const group = new Group("g1", "Friday Dinner", diners);

        diners.pop();

        expect(group.diners).toHaveLength(2);

        const returnedDiners = group.diners;
        returnedDiners.pop();

        expect(group.diners).toHaveLength(2);
    });
});

describe("Group.updateDinerPreferences", () => {
    it("updates a diner's maximum price level", () => {
        const diner = new Diner("d1", "Daniel", ["Japanese"], 3, []);
        const group = new Group("g1", "Friday Dinner", [diner]);

        const result = group.updateDinerPreferences(
            "d1",
            ["Japanese"],
            2,
            [],
        );

        expect(result.ok).toBe(true);

        if (result.ok) {
            expect(result.value.diners[0].maxPriceLevel).toBe(2);
        }
    });

    it("updates preferred cuisines", () => {
        const diner = new Diner("d1", "Daniel", ["Japanese"], 3, []);
        const group = new Group("g1", "Friday Dinner", [diner]);

        const result = group.updateDinerPreferences(
            "d1",
            ["Japanese", "Korean"],
            3,
            [],
        );

        expect(result.ok).toBe(true);

        if (result.ok) {
            expect(result.value.diners[0].preferredCuisines).toEqual([
                "Japanese",
                "Korean",
            ]);
        }
    });

    it("updates dietary restrictions", () => {
        const diner = new Diner("d1", "Daniel", ["Japanese"], 3, []);
        const group = new Group("g1", "Friday Dinner", [diner]);

        const result = group.updateDinerPreferences(
            "d1",
            ["Japanese"],
            3,
            ["vegetarian"],
        );

        expect(result.ok).toBe(true);

        if (result.ok) {
            expect(result.value.diners[0].dietaryRestrictions).toEqual([
                "vegetarian",
            ]);
        }
    });

    it("does not modify the other diners", () => {
        const diner1 = new Diner("d1", "Daniel", ["Japanese"], 3, []);
        const diner2 = new Diner("d2", "Alex", ["Korean"], 2, [
            "vegetarian",
        ]);

        const group = new Group("g1", "Friday Dinner", [diner1, diner2]);

        const result = group.updateDinerPreferences(
            "d1",
            ["Italian"],
            1,
            [],
        );

        expect(result.ok).toBe(true);

        if (result.ok) {
            expect(result.value.diners[1]).toEqual(diner2);
        }
    });

    it("rejects an invalid maximum price level", () => {
        const diner = new Diner("d1", "Daniel", ["Japanese"], 3, []);
        const group = new Group("g1", "Friday Dinner", [diner]);

        const result = group.updateDinerPreferences(
            "d1",
            ["Japanese"],
            5,
            [],
        );

        expect(result.ok).toBe(false);

        // The original group remains unchanged.
        expect(group.diners[0].maxPriceLevel).toBe(3);
    });

    it("rejects updating a diner who is not in the group", () => {
        const diner = new Diner("d1", "Daniel", ["Japanese"], 3, []);
        const group = new Group("g1", "Friday Dinner", [diner]);

        const result = group.updateDinerPreferences(
            "d999",
            ["Korean"],
            2,
            [],
        );

        expect(result.ok).toBe(false);
    });

    it("does not modify the original group when preferences are updated", () => {
        const diner = new Diner("d1", "Daniel", ["Japanese"], 3, []);
        const group = new Group("g1", "Friday Dinner", [diner]);

        const result = group.updateDinerPreferences(
            "d1",
            ["Italian"],
            1,
            [],
        );

        expect(result.ok).toBe(true);
        expect(group.diners[0].preferredCuisines).toEqual(["Japanese"]);

        if (result.ok) {
            expect(result.value.diners[0].preferredCuisines).toEqual([
                "Italian",
            ]);
        }
    });
});
