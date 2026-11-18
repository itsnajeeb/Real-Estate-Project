
import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import API_URL from "../config";
import { useNavigate } from "react-router-dom";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const navigate = useNavigate();

    const [user, setUser] = useState(null);

    const [token, setToken] = useState(
        localStorage.getItem("token") ||
        sessionStorage.getItem("token") ||
        null
    );

    const [loading, setLoading] = useState(true);

    // Axios instance
    const api = axios.create({
        baseURL: API_URL,
        headers: {
            "Content-Type": "application/json",
        },
    });

    // Attach token to every request
    api.interceptors.request.use((config) => {
        const authToken =
            localStorage.getItem("token") ||
            sessionStorage.getItem("token");

        if (authToken) {
            config.headers.Authorization = `Bearer ${authToken}`;
        }

        return config;
    });

    // Save authentication data
    const saveAuthData = (userData, authToken, rememberMe = true) => {
        if (rememberMe) {
            localStorage.setItem("token", authToken);
            localStorage.setItem("user", JSON.stringify(userData));

            sessionStorage.removeItem("token");
            sessionStorage.removeItem("user");
        } else {
            sessionStorage.setItem("token", authToken);
            sessionStorage.setItem("user", JSON.stringify(userData));

            localStorage.removeItem("token");
            localStorage.removeItem("user");
        }

        setToken(authToken);
        setUser(userData);
    };

    // Get logged-in user
    const getCurrentUser = async () => {
        try {
            const response = await api.get("/api/auth/me");

            if (response.data.success) {
                setUser(response.data.user);
            }
        } catch (error) {
            console.error(
                "Get current user error:",
                error.response?.data || error.message
            );

            logout();
        } finally {
            setLoading(false);
        }
    };

    // Login
    const login = async (credentials, rememberMe = true) => {
        try {
            const response = await api.post("/api/auth/login", credentials);

            if (response.data.success) {
                const { user, token } = response.data;

                saveAuthData(user, token, rememberMe);

                navigate("/");
                return { success: true, data: response.data };
            }

            return {
                success: false,
                message: response.data.message,
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Login failed",
            };
        }
    };

    // Register
    const register = async (userData) => {
        try {
            const response = await api.post("/api/auth/register", userData);

            if (response.data.success) {
                const { user, token } = response.data;

                if (token && user) {
                    saveAuthData(user, token);
                    navigate("/");
                }

                return { success: true, data: response.data };
            }

            return {
                success: false,
                message: response.data.message,
            };
        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || "Registration failed",
            };
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");

        sessionStorage.removeItem("token");
        sessionStorage.removeItem("user");

        setUser(null);
        setToken(null);
        setLoading(false);

        navigate("/login");
    };

    // Restore authentication on page refresh
    useEffect(() => {
        const storedToken =
            localStorage.getItem("token") ||
            sessionStorage.getItem("token");

        const storedUser =
            localStorage.getItem("user") ||
            sessionStorage.getItem("user");

        if (storedToken) {
            setToken(storedToken);

            if (storedUser) {
                try {
                    setUser(JSON.parse(storedUser));
                } catch {
                    setUser(null);
                }
            }

            getCurrentUser();
        } else {
            setLoading(false);
        }
    }, []);

    const contextValue = {
        user,
        setUser,
        token,
        loading,
        isAuthenticated: !!token && !!user,
        login,
        register,
        logout,
        getCurrentUser,
    };

    return (
        <AuthContext.Provider value={contextValue}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    return context;
};
