export const isValidDate = (dateValue: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateValue)) {
        return false;
    }

    const [year, month, day] = dateValue
        .split("-")
        .map(Number);

    const createDate = new Date(
        year,
        month - 1,
        day
    );

    return (
        createDate.getFullYear() === year &&
        createDate.getMonth() === month - 1 &&
        createDate.getDate() === day
    );
};

export const isValidExercise = (exercise: string) => {
    const cleanExercise = exercise.trim();

    return (
        cleanExercise.length >= 2 &&
        /^[A-Za-zА-Яа-яІіЇїЄєҐґ' -]+$/.test(cleanExercise)
    );
};

export const isValidResultValue = (value: string) => {
    const numericValue = Number(value);

    return (
        value.trim() !== "" &&
        Number.isInteger(numericValue) &&
        numericValue > 0 &&
        numericValue <= 999999
    );
};