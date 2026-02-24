export type AnswerType = 'single' | 'multiple';
export type ResultRule = 'after-each' | 'after-all';
export type Visibility = 'private' | 'public';

export interface Answer {
    id: string;
    text: string;
    isCorrect: boolean;
}

export interface Question {
    id: string;
    text: string;
    points: number;
    answerType: AnswerType;
    answers: Answer[];
}

export interface TestSettings {
    visibility: Visibility;
    testModeEnabled: boolean;
    maxPoints: number;
    resultRule: ResultRule;
    timerEnabled: boolean;
    intervalPerQuestion: number; // in seconds
}

export interface Test {
    id: string;
    title: string;
    description: string;
    questions: Question[];
    settings: TestSettings;
    createdAt: string;
    updatedAt: string;
    ownerId: string; // User who created the test
    ownerName: string; // Owner's full name for display
}

export interface TestAttempt {
    testId: string;
    answers: Record<string, string[]>; // questionId -> selectedAnswerIds
    startTime: number;
    questionTimes: Record<string, number>; // questionId -> time spent in seconds
    currentQuestionIndex: number;
}

export interface TestResult {
    id: string;
    testId: string;
    testTitle: string;
    userId: string; // User who took the test
    userName: string; // Name of user who took the test
    userEmail: string; // Email of user who took the test
    totalPoints: number;
    earnedPoints: number;
    passed: boolean | null; // null if test mode disabled
    answers: Record<string, { selected: string[]; correct: string[]; isCorrect: boolean; points: number }>;
    completedAt: string;
    totalTime: number;
}