"use client"
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, UserProfile } from '../types/user';

interface AuthContextType {
    currentUser: User | null;
    users: User[];
    login: (email: string, password: string) => boolean;
    logout: () => void;
    register: (email: string, password: string, fullName: string) => boolean;
    updateProfile: (fullName: string, email: string) => void;
    getUserProfile: (userId: string) => UserProfile | null;
    getAllUserProfiles: () => UserProfile[];
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [currentUser, setCurrentUser] = useState<User | null>(() => {
        const saved = localStorage.getItem('currentUser');
        return saved ? JSON.parse(saved) : null;
    });

    const [users, setUsers] = useState<User[]>(() => {
        const saved = localStorage.getItem('users');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('users', JSON.stringify(users));
    }, [users]);

    useEffect(() => {
        if (currentUser) {
            localStorage.setItem('currentUser', JSON.stringify(currentUser));
        } else {
            localStorage.removeItem('currentUser');
        }
    }, [currentUser]);

    const login = (email: string, password: string): boolean => {
        const user = users.find((u) => u.email === email && u.password === password);
        if (user) {
            setCurrentUser(user);
            return true;
        }
        return false;
    };

    const logout = () => {
        setCurrentUser(null);
    };

    const register = (email: string, password: string, fullName: string): boolean => {
        if (users.some((u) => u.email === email)) {
            return false; // Email already exists
        }

        const newUser: User = {
            id: crypto.randomUUID(),
            email,
            password,
            fullName,
            createdAt: new Date().toISOString(),
        };

        setUsers((prev) => [...prev, newUser]);
        setCurrentUser(newUser);
        return true;
    };

    const updateProfile = (fullName: string, email: string) => {
        if (!currentUser) return;

        const updatedUser = { ...currentUser, fullName, email };
        setCurrentUser(updatedUser);
        setUsers((prev) => prev.map((u) => (u.id === currentUser.id ? updatedUser : u)));
    };

    const getUserProfile = (userId: string): UserProfile | null => {
        const user = users.find((u) => u.id === userId);
        if (!user) return null;

        // Get public test count from localStorage
        const tests = JSON.parse(localStorage.getItem('tests') || '[]');
        const publicTestCount = tests.filter(
            (t: any) => t.ownerId === userId && t.settings.visibility === 'public'
        ).length;

        return {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            publicTestCount,
        };
    };

    const getAllUserProfiles = (): UserProfile[] => {
        const tests = JSON.parse(localStorage.getItem('tests') || '[]');

        return users
            .filter((u) => u.id !== currentUser?.id) // Exclude current user
            .map((user) => {
                const publicTestCount = tests.filter(
                    (t: any) => t.ownerId === user.id && t.settings.visibility === 'public'
                ).length;

                return {
                    id: user.id,
                    email: user.email,
                    fullName: user.fullName,
                    publicTestCount,
                };
            });
    };

    return (
        <AuthContext.Provider
            value={{
                currentUser,
                users,
                login,
                logout,
                register,
                updateProfile,
                getUserProfile,
                getAllUserProfiles,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
}
