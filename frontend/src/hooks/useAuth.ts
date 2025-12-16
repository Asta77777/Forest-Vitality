// Auth Hook - Mock Implementation
// TODO: F2 should replace with real auth implementation

import { useState, useCallback } from 'react';
import type { User, LoginCredentials, AuthState } from '../types/user';

const MOCK_USER: User = {
    id: 'user-123',
    email: 'demo@vitalityforest.de',
    name: 'Demo User',
    role: 'USER' as const,
    createdAt: '2024-01-01T00:00:00Z',
    lastLoginAt: new Date().toISOString(),
};

const AUTH_STORAGE_KEY = 'vitality_auth';

interface UseAuthReturn {
    user: User | null;
    isAuthenticated: boolean;
    isLoading: boolean;
    error: string | null;
    login: (credentials: LoginCredentials) => Promise<void>;
    logout: () => void;
    checkAuth: () => void;
}

export const useAuth = (): UseAuthReturn => {
    const [state, setState] = useState<AuthState>(() => {
        // Check localStorage for existing session
        const stored = localStorage.getItem(AUTH_STORAGE_KEY);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                return {
                    user: parsed.user,
                    isAuthenticated: true,
                    isLoading: false,
                    error: null,
                };
            } catch {
                localStorage.removeItem(AUTH_STORAGE_KEY);
            }
        }
        return {
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
        };
    });

    const login = useCallback(async (credentials: LoginCredentials) => {
        setState((prev) => ({ ...prev, isLoading: true, error: null }));

        // Simulate API call delay
        await new Promise((resolve) => setTimeout(resolve, 800));

        // Mock validation
        if (credentials.email && credentials.password.length >= 4) {
            const user = { ...MOCK_USER, email: credentials.email };
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user }));
            setState({
                user,
                isAuthenticated: true,
                isLoading: false,
                error: null,
            });
        } else {
            setState({
                user: null,
                isAuthenticated: false,
                isLoading: false,
                error: 'Invalid email or password',
            });
        }
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem(AUTH_STORAGE_KEY);
        setState({
            user: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
        });
    }, []);

    const checkAuth = useCallback(() => {
        const stored = localStorage.getItem(AUTH_STORAGE_KEY);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                setState({
                    user: parsed.user,
                    isAuthenticated: true,
                    isLoading: false,
                    error: null,
                });
            } catch {
                localStorage.removeItem(AUTH_STORAGE_KEY);
                setState({
                    user: null,
                    isAuthenticated: false,
                    isLoading: false,
                    error: null,
                });
            }
        }
    }, []);

    return {
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        isLoading: state.isLoading,
        error: state.error,
        login,
        logout,
        checkAuth,
    };
};
