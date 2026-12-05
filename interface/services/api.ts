import type { Lesson, Booking, Result } from "../types";
import Constants from "expo-constants";

const host = Constants.expoConfig?.hostUri;
const ip = host?.split(":")[0];

if (!ip) {
    throw new Error("Не вдалося визначити IP сервера");
}

const API_URL = `http://${ip}:5000/api`;

const request = async <T>(
    endpoint: string,
    options?: RequestInit
): Promise<T> => {
    const controller = new AbortController();

    const timeout = setTimeout(() => {
        controller.abort();
    }, 5000);

    try {
        const headers = new Headers(options?.headers);

        headers.set("Content-Type", "application/json");

        const response = await fetch(`${API_URL}${endpoint}`, {
            ...options,
            headers,
            signal: controller.signal,
        });

        const contentType = response.headers.get("content-type");

        if (!contentType?.includes("application/json")) {
            throw new Error(
                `Некоректна відповідь сервера: HTTP ${response.status}`
            );
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data?.message || `Помилка сервера: HTTP ${response.status}`
            ); 
        }

        return data;
    } catch (error) {
        if (controller.signal.aborted) {
            throw new Error(
                "Сервер не відповідає. Спробуйте пізніше."
            );
        }

        if (error instanceof TypeError) {
            throw new Error(
                "Не вдалося з'єднатися із сервером."
            );
        }
        
        throw error;
    } finally {
        clearTimeout(timeout);
    }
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