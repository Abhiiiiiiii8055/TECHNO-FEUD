export interface Question {
  id: string;
  text: string;
  options: string[];
  correctOption: number;
  difficulty: 'easy' | 'medium' | 'hard';
  points: number;
  timeLimit: number;
  category: string;
}

export interface Player {
  id: string;
  name: string;
  score: number;
  answers: Answer[];
  status: 'waiting' | 'ready' | 'answered';
  joinedAt: number;
}

export interface Answer {
  questionId: string;
  selectedOption: number;
  isCorrect: boolean;
  timeToAnswer: number;
}

export interface Room {
  id: string;
  code: string;
  createdAt: number;
  players: Player[];
  status: 'waiting' | 'in_progress' | 'completed';
  currentQuestion: number;
  totalQuestions: number;
}

export interface GameState {
  room: Room | null;
  currentQuestion: Question | null;
  currentPlayer: Player | null;
  gameStarted: boolean;
  timeRemaining: number;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  wins: number;
  losses: number;
  totalGames: number;
  winRate: number;
}
