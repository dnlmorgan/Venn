import { ok, err, type Result } from "./result";

export type Diner = {
    id: string;
    name: string;
    preferredCuisines: string[];
    maxPriceLevel: number;
    dietaryRestrictions: string[];
};

/**
 * Creates a diner after validating their details and preferences.
 * 
 * @param id Unique diner identifier.
 * @param name Diner's name.
 * @param preferredCuisines Cuisines preferred by the diner.
 * @param maxPriceLevel Maximum acceptable price level, from 1 to 4.
 * @param dietaryRestrictions Dietary requirements that restaurants must satisfy.
 * @returns The diner, or an error message if the details or preferences are invalid.
 */
export function makeDiner(
    id: string,
    name: string,
    preferredCuisines: string[],
    maxPriceLevel: number,
    dietaryRestrictions: string[],
): Result<Diner, string> {
    if (id.trim() === "") {
        return err("Diner ID cannot be empty.");
    }

    if (name.trim() === "") {
        return err("Diner name cannot be empty.");
    }

    if (maxPriceLevel < 1 || maxPriceLevel > 4) {
        return err("Max price level must be between 1 and 4.");
    }

    if (new Set(preferredCuisines).size !== preferredCuisines.length) {
        return err("Diner cannot have duplicate preferred cuisines.");
    }

    if (new Set(dietaryRestrictions).size !== dietaryRestrictions.length) {
        return err("Diner cannot have duplicate dietary restrictions.");
    }

    return ok({
        id,
        name,
        preferredCuisines: [...preferredCuisines],
        maxPriceLevel,
        dietaryRestrictions: [...dietaryRestrictions],
    });
}