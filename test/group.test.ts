import { describe, expect, it } from "vitest";
import { makeDiner } from "../src/diner";
import { makeGroup, updateDinerPreferences } from "../src/group";

describe("makeGroup", () => {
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
		2,
		["vegetarian"],
	);

	it("creates a valid group", () => {
		if (!diner1.ok || !diner2.ok) {
			throw new Error("Failed to create test diners");
		}

		const result = makeGroup(
			"g1",
			"Friday Dinner",
			[diner1.value, diner2.value],
		);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value.id).toBe("g1");
			expect(result.value.name).toBe("Friday Dinner");
			expect(result.value.diners).toHaveLength(2);
			expect(result.value.diners[0].id).toBe("d1");
			expect(result.value.diners[1].id).toBe("d2");
		}
	});

	it("rejects an empty ID", () => {
		if (!diner1.ok) {
			throw new Error("Failed to create test diner");
		}

		const result = makeGroup(
			"",
			"Friday Dinner",
			[diner1.value],
		);

		expect(result.ok).toBe(false);
	});

	it("rejects an empty name", () => {
		if (!diner1.ok) {
			throw new Error("Failed to create test diner");
		}

		const result = makeGroup(
			"g1",
			"",
			[diner1.value],
		);

		expect(result.ok).toBe(false);
	});

	it("rejects duplicate diners", () => {
		if (!diner1.ok) {
			throw new Error("Failed to create test diner");
		}

		const result = makeGroup(
			"g1",
			"Friday Dinner",
			[diner1.value, diner1.value],
		);

		expect(result.ok).toBe(false);
	});

	it("preserves all diners", () => {
		if (!diner1.ok || !diner2.ok) {
			throw new Error("Failed to create test diners");
		}

		const result = makeGroup(
			"g1",
			"Friday Dinner",
			[diner1.value, diner2.value],
		);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value.diners).toEqual([
				diner1.value,
				diner2.value,
			]);
		}
	});
});

describe("updateDinerPreferences", () => {
	it("updates a diner's maximum price level", () => {
		const diner = makeDiner(
			"d1",
			"Daniel",
			["Japanese"],
			3,
			[],
		);

		if (!diner.ok) {
			throw new Error("Failed to create test diner");
		}

		const group = makeGroup(
			"g1",
			"Friday Dinner",
			[diner.value],
		);

		if (!group.ok) {
			throw new Error("Failed to create test group");
		}

		const result = updateDinerPreferences(
			group.value,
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
		const diner = makeDiner(
			"d1",
			"Daniel",
			["Japanese"],
			3,
			[],
		);

		if (!diner.ok) {
			throw new Error("Failed to create test diner");
		}

		const group = makeGroup(
			"g1",
			"Friday Dinner",
			[diner.value],
		);

		if (!group.ok) {
			throw new Error("Failed to create test group");
		}

		const result = updateDinerPreferences(
			group.value,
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
		const diner = makeDiner(
			"d1",
			"Daniel",
			["Japanese"],
			3,
			[],
		);

		if (!diner.ok) {
			throw new Error("Failed to create test diner");
		}

		const group = makeGroup(
			"g1",
			"Friday Dinner",
			[diner.value],
		);

		if (!group.ok) {
			throw new Error("Failed to create test group");
		}

		const result = updateDinerPreferences(
			group.value,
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
			2,
			["vegetarian"],
		);

		if (!diner1.ok || !diner2.ok) {
			throw new Error("Failed to create test diners");
		}

		const group = makeGroup(
			"g1",
			"Friday Dinner",
			[diner1.value, diner2.value],
		);

		if (!group.ok) {
			throw new Error("Failed to create test group");
		}

		const result = updateDinerPreferences(
			group.value,
			"d1",
			["Italian"],
			1,
			[],
		);

		expect(result.ok).toBe(true);

		if (result.ok) {
			expect(result.value.diners[1]).toEqual(diner2.value);
		}
	});

	it("rejects an invalid maximum price level", () => {
		const diner = makeDiner(
			"d1",
			"Daniel",
			["Japanese"],
			3,
			[],
		);

		if (!diner.ok) {
			throw new Error("Failed to create test diner");
		}

		const group = makeGroup(
			"g1",
			"Friday Dinner",
			[diner.value],
		);

		if (!group.ok) {
			throw new Error("Failed to create test group");
		}

		const result = updateDinerPreferences(
			group.value,
			"d1",
			["Japanese"],
			5,
			[],
		);

		expect(result.ok).toBe(false);

		expect(group.value.diners[0].maxPriceLevel).toBe(3);
	});

	it("rejects updating a diner who is not in the group", () => {
		const diner = makeDiner(
			"d1",
			"Daniel",
			["Japanese"],
			3,
			[],
		);

		if (!diner.ok) {
			throw new Error("Failed to create test diner");
		}

		const group = makeGroup(
			"g1",
			"Friday Dinner",
			[diner.value],
		);

		if (!group.ok) {
			throw new Error("Failed to create test group");
		}

		const result = updateDinerPreferences(
			group.value,
			"d999",
			["Korean"],
			2,
			[],
		);

		expect(result.ok).toBe(false);
	});
});