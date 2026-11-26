import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { getGroups, getRestaurants } from "../src/client/api";

describe("API client", () => {
    beforeEach(() => {
        vi.stubGlobal("fetch", vi.fn());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    
    test("getRestaurants returns restaurants when the request succeeds", async () => {
        const restaurants = [
            {
                id: "r1",
                name: "Sushi House",
                cuisines: ["Japanese"],
                priceLevel: 2,
                rating: 4.5,
                dietaryOptions: ["Vegetarian"],
            },
        ];

        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => restaurants,
        } as Response);

        const result = await getRestaurants();

        expect(result.ok).to.equal(true);

        if (result.ok) {
            expect(result.value).to.deep.equal(restaurants);
        }
    });

    test("getRestaurants returns an error when the server rejects the request", async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: false,
            status: 500,
            json: async () => ({ error: "Something went wrong." }),
        } as Response);

        const result = await getRestaurants();

        expect(result.ok).to.equal(false);

        if (!result.ok) {
            expect(result.error).to.equal("Something went wrong.");
        }
    });

    test("getRestaurants rejects invalid restaurant data", async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => [{ id: "r1", name: "Incomplete Restaurant" }],
        } as Response);

        const result = await getRestaurants();

        expect(result.ok).to.equal(false);

        if (!result.ok) {
            expect(result.error).to.equal(
                "Invalid restaurant data received from server.",
            );
        }
    });

    test("getRestaurants handles connection failures", async () => {
        vi.mocked(fetch).mockRejectedValue(new Error("Network error"));

        const result = await getRestaurants();

        expect(result.ok).to.equal(false);

        if (!result.ok) {
            expect(result.error).to.equal("Could not connect to the server.");
        }
    });

    test("getGroups returns groups when the request succeeds", async () => {
        const groups = [
            {
                id: "g1",
                name: "Friday Dinner",
                diners: [
                    {
                        id: "d1",
                        name: "Alex",
                        preferredCuisines: ["Japanese"],
                        maxPriceLevel: 2,
                        dietaryRestrictions: [],
                    },
                ],
            },
            {
                id: "g2",
                name: "Saturday Lunch",
                diners: [
                    {
                        id: "d2",
                        name: "Sam",
                        preferredCuisines: ["Italian"],
                        maxPriceLevel: 3,
                        dietaryRestrictions: ["Vegetarian"],
                    },
                ],
            },
        ];

        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => groups,
        } as Response);

        const result = await getGroups();

        expect(result.ok).to.equal(true);

        if (result.ok) {
            expect(result.value).to.deep.equal(groups);
        }
    });

    test("getGroups returns an empty array when no groups exist", async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => [],
        } as Response);

        const result = await getGroups();

        expect(result.ok).to.equal(true);

        if (result.ok) {
            expect(result.value).to.deep.equal([]);
        }
    });

    test("getGroups returns an error when the server rejects the request", async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: false,
            status: 500,
            json: async () => ({ error: "Something went wrong." }),
        } as Response);

        const result = await getGroups();

        expect(result.ok).to.equal(false);

        if (!result.ok) {
            expect(result.error).to.equal("Something went wrong.");
        }
    });

    test("getGroups rejects invalid group data", async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => [
                {
                    id: "g1",
                    name: "Incomplete Group",
                    diners: [{ id: "d1", name: "Alex" }],
                },
            ],
        } as Response);

        const result = await getGroups();

        expect(result.ok).to.equal(false);

        if (!result.ok) {
            expect(result.error).to.equal(
                "Invalid group data received from server.",
            );
        }
    });

});