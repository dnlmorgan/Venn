import { err, ok, type Result } from "./result";
import { Diner } from "./diner";

export class Group {
    private readonly _id: string
    private readonly _name: string;
    private readonly _diners: Diner[];

    constructor(id: string, name: string, diners: Diner[]) {
        if (id.trim() === "") {
            throw new Error("Group ID cannot be empty.");
        }
        if (name.trim() === "") {
            throw new Error("Group name cannot be empty.");
        }
        if (new Set(diners.map((diner) => diner.id)).size !== diners.length) {
            throw new Error("Group cannot have duplicate diners.");
        }

        this._id = id;
        this._name = name;
        this._diners = [...diners];
    }

    get id(): string {
        return this._id;
    }

    get name(): string {
        return this._name;
    }

    get diners(): Diner[] {
        return [...this._diners];
    }

    updateDinerPreferences(
        dinerId: string,
        preferredCuisines: string[],
        maxPriceLevel: number,
        dietaryRestrictions: string[],
    ): Result<Group, string> {
        const dinerIndex = this._diners.findIndex((diner) => diner.id === dinerId);

        if (dinerIndex === -1) {
            return err("Diner not found in the group.");
        }

        let updatedDiner: Diner;

        try {
            updatedDiner = new Diner(
                dinerId,
                this._diners[dinerIndex].name,
                preferredCuisines,
                maxPriceLevel,
                dietaryRestrictions,
            );
        } catch (error) {
            if (error instanceof Error) {
                return err(error.message);
            } else {
                return err("An unknown error occurred while updating diner preferences.");
            }
        }

        const updatedDiners = [...this._diners];
        updatedDiners[dinerIndex] = updatedDiner;

        return ok(new Group(this._id, this._name, updatedDiners));
    }           
}

// };
// 
// /**
//  * Creates a group with a unique ID for each diner.
//  * 
//  * @param id Unique group identifier.
//  * @param name Group name.
//  * @param diners Diners to include in the group.
//  * @returns The group, or an error message if the group details are invalid.
//  */
// export function makeGroup(
//     id: string,
//     name: string,
//     diners: Diner[],
// ): Result<Group, string> {
//     if (id.trim() === "") {
//         return err("Group ID cannot be empty.");
//     }
// 
//     if (name.trim() === "") {
//         return err("Group name cannot be empty.");
//     }
// 
//     if (new Set(diners.map((diner) => diner.id)).size !== diners.length) {
//         return err("Group cannot have duplicate diners.");
//     }
// 
//     return ok({
//         id,
//         name,
//         diners: [...diners],
//     });
// }
// 
// /**
//  * Replaces one member's preferences while leaving the original group unchanged.
//  * 
//  * @param group Group containing the diner.
//  * @param dinerId ID of the diner whose preferences should be updated.
//  * @param preferredCuisines Cuisines preferred by the diner.
//  * @param maxPriceLevel Maximum acceptable price level, from 1 to 4.
//  * @param dietaryRestrictions Dietary requirements that restaurants must satisfy.
//  * @returns The updated group, or an error message if the diner is absent or the preferences are invalid.
//  */
// export function updateDinerPreferences(
//     group: Group,
//     dinerId: string,
//     preferredCuisines: string[],
//     maxPriceLevel: number,
//     dietaryRestrictions: string[],
// ): Result<Group, string> {
//     const dinerIndex = group.diners.findIndex((diner) => diner.id === dinerId);
// 
//     if (dinerIndex === -1) {
//         return err("Diner not found in the group.");
//     }
// 
//     const updatedDiner = makeDiner(
//         dinerId,
//         group.diners[dinerIndex].name,
//         preferredCuisines,
//         maxPriceLevel,
//         dietaryRestrictions,
//     );
// 
//     if (!updatedDiner.ok) {
//         return err(updatedDiner.error);
//     }
// 
//     const updatedDiners = [...group.diners];
//     updatedDiners[dinerIndex] = updatedDiner.value;
// 
//     return ok({
//         id: group.id,
//         name: group.name,
//         diners: updatedDiners,
//     });
// }