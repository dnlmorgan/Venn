import { describe, expect, it } from "vitest";
import { makeDiner } from "../src/diner";

describe("makeDiner", () => {
	it("creates a valid diner", () => {
		const result = makeDiner(
			"d1",
			"Daniel",
			["Japanese", "Korean"],
			3,
			["vegetarian"],
		);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value.id).toBe("d1");
			expect(result.value.name).toBe("Daniel");
			expect(result.value.preferredCuisines).toEqual([
				"Japanese",
				"Korean",
			]);
			expect(result.value.maxPriceLevel).toBe(3);
			expect(result.value.dietaryRestrictions).toEqual(["vegetarian"]);
		}
	});

	it("rejects an empty ID", () => {
		const result = makeDiner(
			"",
			"Daniel",
			["Japanese"],
			3,
			[],
		);

		expect(result.ok).toBe(false);
	});

	it("rejects an empty name", () => {
		const result = makeDiner(
			"d1",
			"",
			["Japanese"],
			3,
			[],
		);

		expect(result.ok).toBe(false);
	});

	it("rejects an invalid maximum price level", () => {
		const result = makeDiner(
			"d1",
			"Daniel",
			["Japanese"],
			5,
			[],
		);

		expect(result.ok).toBe(false);
	});

	it("rejects duplicate preferred cuisines", () => {
		const result = makeDiner(
			"d1",
			"Daniel",
			["Japanese", "Japanese"],
			3,
			[],
		);

		expect(result.ok).toBe(false);
	});

	it("rejects duplicate dietary restrictions", () => {
		const result = makeDiner(
			"d1",
			"Daniel",
			["Japanese"],
			3,
			["vegetarian", "vegetarian"],
		);

		expect(result.ok).toBe(false);
	});
});