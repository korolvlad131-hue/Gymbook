export interface Lesson {
    id: number;
    trainer: string;
    lesson: string;
    date: string;
    time: string;
}

export interface Booking {
    id: number;
    lessonId: number;
    userId: number;
}

export interface Result {
    id: number;
    exercise: string;
    value: number;
    unit: string;
    date: string;
    userId: number;
}

export type RootStackParamList = {
    Menu: undefined;
    Calendar: undefined;
    Tracker: undefined;
}