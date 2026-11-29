import { createContext } from "react";

export type AuthStatus = "checking" | "authenticated" | "guest";

export interface AuthContextType {
    status: AuthStatus;
    login: (token: string) => void;
    logout: () => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | null>(null);
