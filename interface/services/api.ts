import type { Lesson, Booking, Result } from "../types";

const API_URL = (
    process.env.EXPO_PUBLIC_AUTH_API_URL ?? ""
).replace(/\/+$/, "");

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
    }, 90000);

    try {
        const headers = new Headers(options?.headers);

        headers.set("Content-Type", "application/json");

        const isPersonalEndpoint = 
            endpoint === "/bookings" ||
            endpoint === "/results" ||
            endpoint.startsWith("/results/");

        if (isPersonalEndpoint && !headers.has("Authorization")) {
            throw new ApiError("Необхідна авторизація", 401);
        }

        if (!API_URL.startsWith("https://")) {
            throw new Error(
                "Не налаштовано захищену HTTPS-адресу API"
            );
        }

        const response = await fetch(`${API_URL}${endpoint}`, {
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

export const getBookings = async (token: string): Promise<Booking[]> => {
    return request<Booking[]>("/bookings", {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const createBooking = async (
    lessonId: number,
    token: string
): Promise<Booking> => {
    return request<Booking>("/bookings", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            lessonId,
        }),
    });
};

export const getResults = async (token: string): Promise<Result[]> => {
    return request<Result[]>("/results", {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    });
};

export const createResult = async (
    exercise: string,
    value: number,
    unit: string,
    date: string,
    token: string
): Promise<Result> => {
    return request<Result>("/results", {
        method: "POST",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            exercise,
            value,
            unit,
            date,
        }),
    });
};

export const updateResult = async (
    id: number,
    exercise: string,
    value: number,
    unit: string,
    date: string,
    token: string
): Promise<Result> => {
    return request<Result>(`/results/${id}`, {
        method: "PATCH",
        headers: {
            Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
            exercise,
            value,
            unit,
            date,
        }),
    });
};

export const deleteResult = async (
    id: number,
    token: string
): Promise<Result> => {
    return request<Result>(`/results/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`,
        },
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