import {
    isValidDate,
    isValidExercise,
    isValidResultValue,
} from "../../interface/utils/validation";

describe("Frontend validation", () => {
    test("accepts a valid exercise name", () => {
        expect(isValidExercise("Bench press")).toBe(true);
    });

    test("rejects an invalid exercise name", () => {
        expect(isValidExercise("1")).toBe(false)
    });

    test("accepts a valid result value", () => {
        expect(isValidResultValue("80")).toBe(true);
    });

    test("rejects a negative result value", () => {
        expect(isValidResultValue("-10")).toBe(false);
    });

    test("accepts a valid date", () => {
        expect(isValidDate("2026-09-24")).toBe(true);
    });

    test("rejects an invalid date", () => {
        expect(isValidDate("2026-02-30")).toBe(false);
    });

    test("rejects an invalid date format", () => {
        expect(isValidDate("24-09-2026")).toBe(false);
    });
});