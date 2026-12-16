import type { Lesson, Booking, Result } from "../types";
import Constants from "expo-constants";

const host = Constants.expoConfig?.hostUri;
const ip = host?.split(":")[0];

if (!ip) {
    throw new Error("Не вдалося визначити IP сервера");
}

const API_URL = `http://${ip}:5000/api`;
const AUTH_API_URL = process.env.EXPO_PUBLIC_AUTH_API_URL ?? "";


export class ApiError extends Error {
    constructor(
        message: string,
        public statusCode: number
    ) {
        super(message);
        this.name = "ApiError";
    }
}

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

        const requiresHttps =
            endpoint.startsWith("/auth/") ||
            headers.has("Authorization");

        const baseUrl = requiresHttps
            ? AUTH_API_URL
            : API_URL;

        if (requiresHttps && !baseUrl.startsWith("https://")) {
            throw new Error(
                "Для автентифікації потрібне захищене HTTPS-з'єднання"
            );
        }

        const response = await fetch(`${baseUrl}${endpoint}`, {
            ...options,
            headers,
            signal: controller.signal,
        });

        if (response.status === 204) {
            return undefined as T;
        }

        const contentType = response.headers.get("content-type");

        if (!contentType?.includes("application/json")) {
            throw new Error(
                `Некоректна відповідь сервера: HTTP ${response.status}`
            );
        }

        const data = await response.json();

        if (!response.ok) {
            throw new ApiError(
                data?.message || `Помилка сервера: HTTP ${response.status}`,
                response.status
            );
        }

        return data;
    } catch (error) {
        if (controller.signal.aborted) {
            throw new Error(
                "Сервер не відповідає. Спробуйте пізніше.",
                { cause: error }
            );
        }

        if (error instanceof TypeError) {
            throw new Error(
                "Не вдалося з'єднатися із сервером.",
                { cause: error }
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

export type User = {
    id: number;
    name: string;
    email: string | null;
}

export type AuthResponse = {
    token: string;
    user: User;
};

export const signInWithGoogle = (idToken: string): Promise<AuthResponse> => {
    return request<AuthResponse>("/auth/google", {
        method: "POST",

        body: JSON.stringify({idToken})
    });
};

export const getCurrentUser = (
    token: string
): Promise<User> => {
    return request<User>("/auth/me", {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
};

export const signOut = (
    token: string
): Promise<void> => {
    return request<void>("/auth/session", {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });
};