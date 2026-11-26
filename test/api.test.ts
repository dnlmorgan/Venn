import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import {
    getGroups,
    getRestaurants,
    addRestaurant,
    removeRestaurant,
    createGroup,
    getGroup,
    updateDinerPreferences,
    getMatches,
    type RestaurantData,
    type GroupData,
} from "../src/client/api";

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


    test("addRestaurant sends restaurant data and returns the created restaurant", async () => {
        const restaurant: RestaurantData = {
            id: "r1",
            name: "Sushi House",
            cuisines: ["Japanese"],
            priceLevel: 2,
            rating: 4.5,
            dietaryOptions: ["Vegetarian"],
        };

        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => restaurant,
        } as Response);

        const result = await addRestaurant(restaurant);

        expect(result.ok).to.equal(true);
        expect(fetch).toHaveBeenCalledWith("/restaurants", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(restaurant),
        });

        if (result.ok) {
            expect(result.value).to.deep.equal(restaurant);
        }
    });

    test("removeRestaurant sends a DELETE request", async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => ({ message: "Restaurant removed." }),
        } as Response);

        const result = await removeRestaurant("r1");

        expect(result.ok).to.equal(true);
        expect(fetch).toHaveBeenCalledWith("/restaurants/r1", {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: undefined,
        });
    });

    test("createGroup sends group data and returns the created group", async () => {
        const group: GroupData = {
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
        };

        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => group,
        } as Response);

        const result = await createGroup(group);

        expect(result.ok).to.equal(true);
        expect(fetch).toHaveBeenCalledWith("/groups", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(group),
        });

        if (result.ok) {
            expect(result.value).to.deep.equal(group);
        }
    });

    test("getGroup retrieves a group by ID", async () => {
        const group: GroupData = {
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
        };

        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => group,
        } as Response);

        const result = await getGroup("g1");

        expect(result.ok).to.equal(true);
        expect(fetch).toHaveBeenCalledWith("/groups/g1", {
            method: "GET",
            headers: { "Content-Type": "application/json" },
            body: undefined,
        });

        if (result.ok) {
            expect(result.value).to.deep.equal(group);
        }
    });

    test("updateDinerPreferences sends updated preferences", async () => {
        const updatedGroup: GroupData = {
            id: "g1",
            name: "Friday Dinner",
            diners: [
                {
                    id: "d1",
                    name: "Alex",
                    preferredCuisines: ["Korean"],
                    maxPriceLevel: 3,
                    dietaryRestrictions: ["Vegetarian"],
                },
            ],
        };

        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => updatedGroup,
        } as Response);

        const result = await updateDinerPreferences(
            "g1",
            "d1",
            ["Korean"],
            3,
            ["Vegetarian"],
        );

        expect(result.ok).to.equal(true);
        expect(fetch).toHaveBeenCalledWith(
            "/groups/g1/diners/d1/preferences",
            {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    preferredCuisines: ["Korean"],
                    maxPriceLevel: 3,
                    dietaryRestrictions: ["Vegetarian"],
                }),
            },
        );

        if (result.ok) {
            expect(result.value).to.deep.equal(updatedGroup);
        }
    });

    test("getMatches retrieves matching restaurants for a group", async () => {
        const group: GroupData = {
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
        };

        const matches = [
            {
                restaurant: {
                    id: "r1",
                    name: "Sushi House",
                    cuisines: ["Japanese"],
                    priceLevel: 2,
                    rating: 4.5,
                    dietaryOptions: ["Vegetarian"],
                },
                score: 0.9,
            },
        ];

        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => matches,
        } as Response);

        const result = await getMatches(group);

        expect(result.ok).to.equal(true);
        expect(fetch).toHaveBeenCalledWith("/matches", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ group }),
        });

        if (result.ok) {
            expect(result.value).to.deep.equal(matches);
        }
    });

    test("getMatches rejects invalid matching data", async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => [
                {
                    restaurant: {
                        id: "r1",
                        name: "Sushi House",
                        cuisines: ["Japanese"],
                        priceLevel: 2,
                        rating: 4.5,
                        dietaryOptions: [],
                    },
                    score: 1.5,
                },
            ],
        } as Response);

        const group: GroupData = {
            id: "g1",
            name: "Friday Dinner",
            diners: [],
        };

        const result = await getMatches(group);

        expect(result.ok).to.equal(false);

        if (!result.ok) {
            expect(result.error).to.equal(
                "Invalid matching data received from server.",
            );
        }
    });


    test("addRestaurant rejects invalid restaurant data", async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => ({ id: "r1", name: "Incomplete Restaurant" }),
        } as Response);

        const restaurant: RestaurantData = {
            id: "r1",
            name: "Sushi House",
            cuisines: ["Japanese"],
            priceLevel: 2,
            rating: 4.5,
            dietaryOptions: [],
        };

        const result = await addRestaurant(restaurant);

        expect(result.ok).to.equal(false);

        if (!result.ok) {
            expect(result.error).to.equal(
                "Invalid restaurant data received from server.",
            );
        }
    });

    test("removeRestaurant rejects an invalid response", async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => ({ invalid: "response" }),
        } as Response);

        const result = await removeRestaurant("r1");

        expect(result.ok).to.equal(false);

        if (!result.ok) {
            expect(result.error).to.equal(
                "Invalid response received from server.",
            );
        }
    });

    test("createGroup rejects invalid group data", async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => ({
                id: "g1",
                name: "Incomplete Group",
                diners: [{ id: "d1", name: "Alex" }],
            }),
        } as Response);

        const group: GroupData = {
            id: "g1",
            name: "Friday Dinner",
            diners: [],
        };

        const result = await createGroup(group);

        expect(result.ok).to.equal(false);

        if (!result.ok) {
            expect(result.error).to.equal(
                "Invalid group data received from server.",
            );
        }
    });

    test("getGroup rejects invalid group data", async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => ({
                id: "g1",
                name: "Incomplete Group",
                diners: [{ id: "d1", name: "Alex" }],
            }),
        } as Response);

        const result = await getGroup("g1");

        expect(result.ok).to.equal(false);

        if (!result.ok) {
            expect(result.error).to.equal(
                "Invalid group data received from server.",
            );
        }
    });

    test("updateDinerPreferences rejects invalid group data", async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: true,
            json: async () => ({
                id: "g1",
                name: "Incomplete Group",
                diners: [{ id: "d1", name: "Alex" }],
            }),
        } as Response);

        const result = await updateDinerPreferences(
            "g1",
            "d1",
            ["Korean"],
            3,
            ["Vegetarian"],
        );

        expect(result.ok).to.equal(false);

        if (!result.ok) {
            expect(result.error).to.equal(
                "Invalid group data received from server.",
            );
        }
    });

    test("getMatches returns an error when the server rejects the request", async () => {
        vi.mocked(fetch).mockResolvedValue({
            ok: false,
            status: 500,
            json: async () => ({ error: "Matching failed." }),
        } as Response);

        const group: GroupData = {
            id: "g1",
            name: "Friday Dinner",
            diners: [],
        };

        const result = await getMatches(group);

        expect(result.ok).to.equal(false);

        if (!result.ok) {
            expect(result.error).to.equal("Matching failed.");
        }
    });

});