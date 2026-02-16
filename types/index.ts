export type Team = {
    id: string;
    name: string;
    score: number;
    strikes: number;
    isParticipating: boolean; // For initial setup
};

export type Option = {
    id: number;
    optionAnswer: string;
    point: number;
    isDouble?: boolean;
};

export type Difficulty = 'easy' | 'medium' | 'hard' | 'special';

export type Question = {
    id: string;
    question: string; // Renamed from text
    options: Option[];
    difficulty: Difficulty;
};

export type MatchStatus = 'pending' | 'active' | 'completed' | 'deleted';

export type MatchEvent = {
    timestamp: number;
    type: 'score' | 'strike' | 'next_question' | 'manual_adjust' | 'undo' | 'game_start' | 'game_end';
    details: string; // Human readable description
    teamId?: string;
    pointsDelta?: number;
};

export type Match = {
    id: string;
    round: number; // 0 = final, 1 = semi, etc. (or use bracket level)
    matchNumber: number; // unique index in the bracket
    teamA: Team;
    teamB: Team;
    teamC?: Team;
    teamD?: Team;
    finalScoreA?: number;
    finalScoreB?: number;
    finalScoreC?: number;
    finalScoreD?: number;
    winner?: string; // Team ID
    status: MatchStatus;
    events: MatchEvent[];
    createdAt: number;
    deletedAt?: number | null;
    questionsAsked: string[]; // IDs of questions asked
};

export type Tournament = {
    id: string;
    teams: Team[];
    matches: Match[];
    currentMatchId: string | null;
    status: 'setup' | 'in_progress' | 'completed';
};

export type GameState = {
    currentQuestion: Question | null;
    revealedOptions: number[]; // IDs of revealed options
    activeTeamId: string | null; // ID of the team strictly whose turn it is
    strikes: { [teamId: string]: number };
    isDeathMatch: boolean;
    winnerAnimation: boolean;
};
