import { useEffect, useState, type ReactNode } from "react";
import { apiClient } from "../../services/api/apiClient";
import { clearToken, setToken } from "../../services/api/tokenStorage";
import { logout as logoutRequest } from "./authApi";
import { AuthContext, type AuthStatus } from "./AuthContext";

export default function AuthProvider({ children }: { children: ReactNode }) {
    const [status, setStatus] = useState<AuthStatus>("checking");

    useEffect(() => {
        apiClient.onSessionExpired(() => setStatus("guest"));
        apiClient.refreshSession()
            .then((isRefreshed) => setStatus(isRefreshed ? "authenticated" : "guest"))
            .catch(() => setStatus("guest"));
    }, []);

    const login = (token: string) => {
        setToken(token);
        setStatus("authenticated");
    };

    const logout = async () => {
        await logoutRequest();
        clearToken();
        setStatus("guest");
    };

    return (
        <AuthContext.Provider value={{ status, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}
