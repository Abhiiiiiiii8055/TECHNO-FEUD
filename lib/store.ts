import { create } from 'zustand';
import { Room, Player, GameState, Question } from './types';
import { getRandomQuestions } from './questions';

interface GameStore extends GameState {
  setRoom: (room: Room | null) => void;
  setCurrentQuestion: (question: Question | null) => void;
  setCurrentPlayer: (player: Player | null) => void;
  setGameStarted: (started: boolean) => void;
  setTimeRemaining: (time: number) => void;
  initializeGame: (playerName: string) => void;
  createRoom: (playerName: string) => string;
  joinRoom: (code: string, playerName: string) => boolean;
  setPlayerReady: () => void;
  answerQuestion: (optionIndex: number, timeToAnswer: number) => void;
  startGame: () => void;
  nextQuestion: () => void;
  resetGame: () => void;
}

const generateRoomCode = (): string => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

const generatePlayerId = (): string => {
  return Math.random().toString(36).substring(2, 10);
};

export const useGameStore = create<GameStore>((set, get) => ({
  room: null,
  currentQuestion: null,
  currentPlayer: null,
  gameStarted: false,
  timeRemaining: 0,

  setRoom: (room) => set({ room }),
  setCurrentQuestion: (question) => set({ currentQuestion: question }),
  setCurrentPlayer: (player) => set({ currentPlayer: player }),
  setGameStarted: (started) => set({ gameStarted: started }),
  setTimeRemaining: (time) => set({ timeRemaining: time }),

  initializeGame: (playerName: string) => {
    const playerId = generatePlayerId();
    const player: Player = {
      id: playerId,
      name: playerName,
      score: 0,
      answers: [],
      status: 'waiting',
      joinedAt: Date.now(),
    };
    set({ currentPlayer: player });
  },

  createRoom: (playerName: string) => {
    const playerId = generatePlayerId();
    const roomCode = generateRoomCode();
    const player: Player = {
      id: playerId,
      name: playerName,
      score: 0,
      answers: [],
      status: 'ready',
      joinedAt: Date.now(),
    };

    const room: Room = {
      id: roomCode,
      code: roomCode,
      createdAt: Date.now(),
      players: [player],
      status: 'waiting',
      currentQuestion: 0,
      totalQuestions: 10,
    };

    set({
      room,
      currentPlayer: player,
    });

    return roomCode;
  },

  joinRoom: (code: string, playerName: string) => {
    const state = get();
    if (!state.room || state.room.code !== code) {
      return false;
    }

    const newPlayer: Player = {
      id: generatePlayerId(),
      name: playerName,
      score: 0,
      answers: [],
      status: 'waiting',
      joinedAt: Date.now(),
    };

    const updatedRoom: Room = {
      ...state.room,
      players: [...state.room.players, newPlayer],
    };

    set({
      room: updatedRoom,
      currentPlayer: newPlayer,
    });

    return true;
  },

  setPlayerReady: () => {
    const state = get();
    if (!state.currentPlayer || !state.room) return;

    const updatedPlayers = state.room.players.map((p) =>
      p.id === state.currentPlayer?.id ? { ...p, status: 'ready' as const } : p
    );

    const updatedRoom: Room = {
      ...state.room,
      players: updatedPlayers,
    };

    const updatedPlayer: Player = {
      ...state.currentPlayer,
      status: 'ready',
    };

    set({
      room: updatedRoom,
      currentPlayer: updatedPlayer,
    });
  },

  answerQuestion: (optionIndex: number, timeToAnswer: number) => {
    const state = get();
    if (!state.currentQuestion || !state.currentPlayer || !state.room) return;

    const isCorrect = optionIndex === state.currentQuestion.correctOption;
    const pointsEarned = isCorrect ? state.currentQuestion.points : 0;

    const answer = {
      questionId: state.currentQuestion.id,
      selectedOption: optionIndex,
      isCorrect,
      timeToAnswer,
    };

    const updatedPlayer: Player = {
      ...state.currentPlayer,
      score: state.currentPlayer.score + pointsEarned,
      answers: [...state.currentPlayer.answers, answer],
      status: 'answered',
    };

    const updatedPlayers = state.room.players.map((p) =>
      p.id === state.currentPlayer?.id ? updatedPlayer : p
    );

    const updatedRoom: Room = {
      ...state.room,
      players: updatedPlayers,
    };

    set({
      room: updatedRoom,
      currentPlayer: updatedPlayer,
    });
  },

  startGame: () => {
    const state = get();
    if (!state.room) return;

    const questions = getRandomQuestions(state.room.totalQuestions);

    const updatedRoom: Room = {
      ...state.room,
      status: 'in_progress',
    };

    set({
      room: updatedRoom,
      gameStarted: true,
      currentQuestion: questions[0],
      timeRemaining: questions[0].timeLimit,
    });
  },

  nextQuestion: () => {
    const state = get();
    if (!state.room || !state.gameStarted) return;

    const nextIndex = state.room.currentQuestion + 1;

    if (nextIndex >= state.room.totalQuestions) {
      const updatedRoom: Room = {
        ...state.room,
        status: 'completed',
      };
      set({
        room: updatedRoom,
        gameStarted: false,
      });
      return;
    }

    const questions = getRandomQuestions(state.room.totalQuestions);
    const nextQuestion = questions[nextIndex];

    const updatedRoom: Room = {
      ...state.room,
      currentQuestion: nextIndex,
    };

    const resetPlayers = state.room.players.map((p) => ({
      ...p,
      status: 'waiting' as const,
    }));

    set({
      room: { ...updatedRoom, players: resetPlayers },
      currentQuestion: nextQuestion,
      timeRemaining: nextQuestion.timeLimit,
    });
  },

  resetGame: () => {
    set({
      room: null,
      currentQuestion: null,
      currentPlayer: null,
      gameStarted: false,
      timeRemaining: 0,
    });
  },
}));
