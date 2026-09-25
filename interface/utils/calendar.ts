export const getDaysInMonth = (
    year: number,
    month: number
) => {
    return new Date(year, month + 1, 0).getDate();
};

export const getMondayFirstOffset = (
    year: number,
    month: number
) => {
    const firstDayOfMonth = new Date(
        year,
        month,
        1
    ).getDay();

    return firstDayOfMonth === 0
        ? 6
        : firstDayOfMonth - 1;
};

export const createCalendarCells = (
    year: number,
    month: number
) => {
    const daysInMonth = getDaysInMonth(year, month);
    const offset = getMondayFirstOffset(year, month);

    const calendarCells: (number | null)[] = [];

    for (let i = 0; i < offset; i++) {
        calendarCells.push(null);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        calendarCells.push(day);
    }

    return calendarCells;
};