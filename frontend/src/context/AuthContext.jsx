/* eslint-disable react-refresh/only-export-components */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { getCurrentUser, loginUser, logoutUser } from "../services/authApi";

// Session state lives in an HttpOnly cookie; this context only mirrors the user object.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState("");

    // Asks the API who the cookie belongs to. State is only set after the request settles.
    const applySession = useCallback((user, error) => {
        const status = error?.response?.status;
        setCurrentUser(user ?? null);
        setAuthError(!error || status === 401 || status === 403 ? "" : "Unable to verify your session. Check your connection and try again.");
        setLoading(false);
        return user ?? null;
    }, []);

    const checkSession = useCallback(
        () => getCurrentUser().then((data) => applySession(data.user), (error) => applySession(null, error)),
        [applySession]
    );

    const refreshUser = useCallback(async () => {
        setLoading(true);
        setAuthError("");
        return checkSession();
    }, [checkSession]);

    useEffect(() => {
        const handleSessionExpired = () => {
            setCurrentUser(null);
            setAuthError("");
        };

        window.addEventListener("vcode:session-expired", handleSessionExpired);
        checkSession();

        return () => window.removeEventListener("vcode:session-expired", handleSessionExpired);
    }, [checkSession]);

    const login = useCallback(async (credentials) => {
        setAuthError("");
        const data = await loginUser(credentials);
        setCurrentUser(data.user);
        return data;
    }, []);

    const logout = useCallback(async () => {
        setAuthError("");
        await logoutUser();
        setCurrentUser(null);
    }, []);

    const value = useMemo(
        () => ({ currentUser, isAdmin: currentUser?.role === "ADMIN", loading, authError, login, logout, refreshUser }),
        [currentUser, loading, authError, login, logout, refreshUser]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) throw new Error("useAuth must be used inside AuthProvider");
    return context;
}
