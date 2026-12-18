import { useState, useEffect } from 'react';
import { AuthContext } from './useAuth';
import { request } from '../api';

function decodeToken(token) {
    const payload = token.split('.')[1]
        .replace(/-/g, '+')
        .replace(/_/g, '/');

    return JSON.parse(atob(payload));
}

function restoreSession() {
    try {
        const saved = JSON.parse(
            sessionStorage.getItem('auth')
        );

        if (!saved) return null;

        const payload = decodeToken(saved.token);

        if (!payload.exp || payload.exp * 1000 <= Date.now()) {
            sessionStorage.removeItem('auth');
            return null;
        }

        return saved;
    } catch {
        sessionStorage.removeItem('auth');
        return null;
    }
}

export default function AuthProvider({ children }) {
    const [session, setSession] = useState(restoreSession);

    const user = session?.user ?? null;
    const token = session?.token ?? null;

    function login(username, password) {
        return authenticate('/auth/login', { username, password });
    }

    function register(username, email, password) {
        return authenticate('/auth/register', { username, email, password });
    }

    async function authenticate(path, credentials) {
        const data = await request(path, {
            method: 'POST',
            body: JSON.stringify(credentials)
        });

        const payload = decodeToken(data.token);

        const newSession = {
            token: data.token,
            user: {
                username: data.username,
                roles: Array.isArray(payload.roles)
                    ? payload.roles
                    : []
            }
        };

        sessionStorage.setItem(
            'auth',
            JSON.stringify(newSession)
        );

        setSession(newSession);
    }

    function logout() {
        sessionStorage.removeItem('auth');
        setSession(null);
    }

    useEffect(() => {
        if (!token) return;

        const payload = decodeToken(token);
        const remainingTime = payload.exp * 1000 - Date.now();

        const timer = setTimeout(() => {
            sessionStorage.removeItem('auth');
            setSession(null);
        }, Math.max(0, remainingTime));

        return () => clearTimeout(timer);
    }, [token]);

    const isAuthenticated = user !== null;

    const isAdmin = user?.roles?.some(
        role => role.toUpperCase() === 'ADMIN'
    ) ?? false;

    return (
        <AuthContext.Provider value={{
            user,
            token,
            login,
            register,
            logout,
            isAuthenticated,
            isAdmin
        }}>
            {children}
        </AuthContext.Provider>
    );
}
