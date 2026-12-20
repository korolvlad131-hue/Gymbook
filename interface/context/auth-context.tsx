import {
    createContext,
    useContext,
    useState,
    useEffect,
    useRef
} from "react";

import type { ReactNode } from "react";
import * as SecureStore from "expo-secure-store";

import {
    signInWithGoogle,
    getCurrentUser,
    signOut as apiSignOut,
    ApiError
} from "../services/api";

import type { User } from "../services/api";

import {
    UserSignIn,
    UserSignOut
} from "../services/google-auth";

const TOKEN_KEY = "gymbook_session_token";

type AuthContextValue = {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;
    signIn: () => Promise<boolean>;
    signOut: () => Promise<void>;
    restoreSession: () => Promise<void>;
    sessionError: string | null;
};

const AuthContext = createContext<AuthContextValue | undefined>(
    undefined
);

export function AuthProvider({ children }: { children: ReactNode }) {

    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [sessionError, setSessionError] = useState<string | null>(null);

    const isBusy = useRef(false);

    const restoreSession = async (): Promise<void> => {

        if (isBusy.current) return;

        isBusy.current = true;
        setIsLoading(true);
        setSessionError(null);

        try {
            const savedToken = await SecureStore.getItemAsync(TOKEN_KEY);

            if (!savedToken) {
                setUser(null);
                setToken(null);
                return;
            }

            const currentUser = await getCurrentUser(savedToken);

            setToken(savedToken);
            setUser(currentUser);

        } catch (error) {

            console.warn(
                "Session restore error:",
                error instanceof Error ? error.message : "Unknown error"
            );

            setToken(null);
            setUser(null);

            if (error instanceof ApiError && error.statusCode === 401) {
                await SecureStore.deleteItemAsync(TOKEN_KEY);
            } else {
                setSessionError("Не вдалося відновити сесію");
            }
        } finally {
            isBusy.current = false;
            setIsLoading(false);
        }
    };

    useEffect(() => {
        restoreSession().catch(() => {
            setSessionError("Помилка відновлення сесії");
        });
    }, []);

    const signIn = async (): Promise<boolean> => {

        if (isBusy.current) return false;

        isBusy.current = true;
        setIsLoading(true);

        try {
            const idToken = await UserSignIn();

            if (!idToken) {
                return false;
            }

            const result = await signInWithGoogle(idToken);

            await SecureStore.setItemAsync(
                TOKEN_KEY,
                result.token
            );

            setToken(result.token);
            setUser(result.user);
            setSessionError(null);

            return true;

        } finally {
            isBusy.current = false;
            setIsLoading(false);
        }
    };

    const signOut = async (): Promise<void> => {

        if (isBusy.current) return;

        isBusy.current = true;
        setIsLoading(true);

        try {
            const savedToken =
                token ?? await SecureStore.getItemAsync(TOKEN_KEY);

            if (savedToken) {
                try {
                    await apiSignOut(savedToken);
                } catch (error) {
                    if (!(error instanceof ApiError && error.statusCode === 401)) {
                        throw error;
                    }
                }
            }

            await SecureStore.deleteItemAsync(TOKEN_KEY);

            setToken(null);
            setUser(null);
            setSessionError(null);

            await UserSignOut();

        } finally {
            isBusy.current = false;
            setIsLoading(false);
        }
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isLoading,
                isAuthenticated: user !== null && token !== null,
                signIn,
                signOut,
                restoreSession,
                sessionError
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth(): AuthContextValue {

    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
}