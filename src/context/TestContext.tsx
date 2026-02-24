"use client"
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Test, TestResult } from '../types/test';

interface TestContextType {
    tests: Test[];
    results: TestResult[];
    addTest: (test: Test) => void;
    updateTest: (id: string, test: Test) => void;
    deleteTest: (id: string) => void;
    getTest: (id: string) => Test | undefined;
    addResult: (result: TestResult) => void;
    getTestResults: (testId: string) => TestResult[];
    getUserTests: (userId: string) => Test[];
    getPublicTests: (excludeUserId?: string) => Test[];
    getResultsByUser: (userId: string) => TestResult[];
}

const TestContext = createContext<TestContextType | undefined>(undefined);

export function TestProvider({ children }: { children: React.ReactNode }) {
    const [tests, setTests] = useState<Test[]>(() => {
        const saved = localStorage.getItem('tests');
        return saved ? JSON.parse(saved) : [];
    });

    const [results, setResults] = useState<TestResult[]>(() => {
        const saved = localStorage.getItem('test-results');
        return saved ? JSON.parse(saved) : [];
    });

    useEffect(() => {
        localStorage.setItem('tests', JSON.stringify(tests));
    }, [tests]);

    useEffect(() => {
        localStorage.setItem('test-results', JSON.stringify(results));
    }, [results]);

    const addTest = (test: Test) => {
        setTests((prev) => [...prev, test]);
    };

    const updateTest = (id: string, test: Test) => {
        setTests((prev) => prev.map((t) => (t.id === id ? test : t)));
    };

    const deleteTest = (id: string) => {
        setTests((prev) => prev.filter((t) => t.id !== id));
    };

    const getTest = (id: string) => {
        return tests.find((t) => t.id === id);
    };

    const addResult = (result: TestResult) => {
        setResults((prev) => [...prev, result]);
    };

    const getTestResults = (testId: string) => {
        return results.filter((r) => r.testId === testId);
    };

    const getUserTests = (userId: string) => {
        return tests.filter((t) => t.ownerId === userId);
    };

    const getPublicTests = (excludeUserId?: string) => {
        return tests.filter(
            (t) => t.settings.visibility === 'public' && t.ownerId !== excludeUserId
        );
    };

    const getResultsByUser = (userId: string) => {
        return results.filter((r) => r.userId === userId);
    };

    return (
        <TestContext.Provider
            value={{
                tests,
                results,
                addTest,
                updateTest,
                deleteTest,
                getTest,
                addResult,
                getTestResults,
                getUserTests,
                getPublicTests,
                getResultsByUser,
            }}
        >
            {children}
        </TestContext.Provider>
    );
}

export function useTests() {
    const context = useContext(TestContext);
    if (!context) {
        throw new Error('useTests must be used within TestProvider');
    }
    return context;
}