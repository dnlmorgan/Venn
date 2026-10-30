import { ok, err, type Result } from "./result";

export class Diner {
    private readonly _id: string;
    private readonly _name: string;
    private readonly _preferredCuisines: string[];
    private readonly _maxPriceLevel: number;
    private readonly _dietaryRestrictions: string[];

    constructor(
        id: string,
        name: string,
        preferredCuisines: string[],
        maxPriceLevel: number,
        dietaryRestrictions: string[],
    ) {
        if (id.trim() === "") {
            throw new Error("Diner ID cannot be empty.");
        }
        if (name.trim() === "") {
            throw new Error("Diner name cannot be empty.");
        }
        if (maxPriceLevel < 1 || maxPriceLevel > 4) {
            throw new Error("Max price level must be between 1 and 4.");
        }
        if (new Set(preferredCuisines).size !== preferredCuisines.length) {
            throw new Error("Diner cannot have duplicate preferred cuisines.");
        }
        if (new Set(dietaryRestrictions).size !== dietaryRestrictions.length) {
            throw new Error("Diner cannot have duplicate dietary restrictions.");
        }

        this._id = id;
        this._name = name;
        this._preferredCuisines = [...preferredCuisines];
        this._maxPriceLevel = maxPriceLevel;
        this._dietaryRestrictions = [...dietaryRestrictions];
    }

    get id(): string {
        return this._id;
    }

    get name(): string {
        return this._name;
    }

    get preferredCuisines(): string[] {
        return [...this._preferredCuisines];
    }

    get maxPriceLevel(): number {
        return this._maxPriceLevel;
    }

    get dietaryRestrictions(): string[] {
        return [...this._dietaryRestrictions];
    }
}

// export type Diner = {
//     id: string;
//     name: string;
//     preferredCuisines: string[];
//     maxPriceLevel: number;
//     dietaryRestrictions: string[];
// };
// 
// /**
//  * Creates a diner after validating their details and preferences.
//  * 
//  * @param id Unique diner identifier.
//  * @param name Diner's name.
//  * @param preferredCuisines Cuisines preferred by the diner.
//  * @param maxPriceLevel Maximum acceptable price level, from 1 to 4.
//  * @param dietaryRestrictions Dietary requirements that restaurants must satisfy.
//  * @returns The diner, or an error message if the details or preferences are invalid.
//  */
// export function makeDiner(
//     id: string,
//     name: string,
//     preferredCuisines: string[],
//     maxPriceLevel: number,
//     dietaryRestrictions: string[],
// ): Result<Diner, string> {
//     if (id.trim() === "") {
//         return err("Diner ID cannot be empty.");
//     }
// 
//     if (name.trim() === "") {
//         return err("Diner name cannot be empty.");
//     }
// 
//     if (maxPriceLevel < 1 || maxPriceLevel > 4) {
//         return err("Max price level must be between 1 and 4.");
//     }
// 
//     if (new Set(preferredCuisines).size !== preferredCuisines.length) {
//         return err("Diner cannot have duplicate preferred cuisines.");
//     }
// 
//     if (new Set(dietaryRestrictions).size !== dietaryRestrictions.length) {
//         return err("Diner cannot have duplicate dietary restrictions.");
//     }
// 
//     return ok({
//         id,
//         name,
//         preferredCuisines: [...preferredCuisines],
//         maxPriceLevel,
//         dietaryRestrictions: [...dietaryRestrictions],
//     });
// }