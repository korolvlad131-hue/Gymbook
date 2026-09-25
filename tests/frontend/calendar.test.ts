import {
    getDaysInMonth,
    getMondayFirstOffset,
    createCalendarCells,
} from "../../interface/utils/calendar";

describe("Calendar", () => {
    test("returns correct number of days in September", () => {
        expect(getDaysInMonth(2026, 8)).toBe(30);
    });

    test("return correct number of days in February", () => {
        expect(getDaysInMonth(2026, 1)).toBe(28);
    });

    test("calculates Monday-first offset correctly", () => {
        expect(getMondayFirstOffset(2026, 8)).toBe(1);
    });

    test("creates calendar cells correctly", () => {
        const cells = createCalendarCells(2026, 8);

        expect(cells[0]).toBeNull();
        expect(cells[1]).toBe(1);
        expect(cells[cells.length - 1]).toBe(30);
    });

    test("coverts Sunday to Monday-first offset", () => {
        expect(getMondayFirstOffset(2026, 1)).toBe(6);
    });
});