import type { Lesson, Booking, Result } from "../types";

const API_URL = "http://YOUR_SERVER_IP:5000/api";

const request = async <T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> => {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: {
            "Content-Type": "application/json",
        },
        ...options,
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Помилка сервера");
    }

    return data;
};

export const getClasses = async (): Promise<Lesson[]> => {
    return request<Lesson[]>("/classes");
};

export const getBookings = async (): Promise<Booking[]> => {
    return request<Booking[]>("/bookings");
};

export const createBooking = async (
    lessonId: number,
    userId: number
): Promise<Booking> => {
    return request<Booking>("/bookings", {
        method: "POST",
        body: JSON.stringify({
            lessonId,
            userId,
        }),
    });
};

export const getResults = async (): Promise<Result[]> => {
    return request<Result[]>("/results");
};

export const createResult = async (
    exercise: string,
    value: number,
    unit: string,
    date: string,
    userId: number
): Promise<Result> => {
    return request<Result>("/results", {
        method: "POST",
        body: JSON.stringify({
            exercise,
            value,
            unit,
            date,
            userId,
        }),
    });
};

export const updateResult = async (
    id: number,
    exercise: string,
    value: number,
    unit: string,
    date: string
): Promise<Result> => {
    return request<Result>(`/results/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
            exercise,
            value,
            unit,
            date,
        }),
    });
};

export const deleteResult = async (
    id: number
): Promise<Result> => {
    return request<Result>(`/results/${id}`, {
        method: "DELETE",
    });
};