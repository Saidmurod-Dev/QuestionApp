export interface User {
    id: string;
    email: string;
    fullName: string;
    password: string; // In real app, this would be hashed
    createdAt: string;
}

export interface UserProfile {
    id: string;
    email: string;
    fullName: string;
    publicTestCount: number;
}
