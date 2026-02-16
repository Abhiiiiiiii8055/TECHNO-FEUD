import { create } from 'zustand';
import { GameState, Question, Team, MatchStatus } from '@/types';
import { persist } from 'zustand/middleware';

interface GameStore extends GameState {
    // Actions
    setQuestion: (question: Question) => void;
    revealOption: (optionId: number) => void;
    hideOptions: () => void;
    addStrike: (teamId: string) => void;
    resetStrikes: () => void;
    setTurn: (teamId: string) => void;
    toggleTurn: (activeTeamId: string, teamIds: string[]) => void;
    setWinnerAnimation: (active: boolean) => void;
    triggerDeathMatch: (active: boolean) => void;
    resetGame: () => void;
}

const initialState: GameState = {
    currentQuestion: null,
    revealedOptions: [],
    activeTeamId: null,
    strikes: {},
    isDeathMatch: false,
    winnerAnimation: false,
};

export const useGameStore = create<GameStore>()(
    persist(
        (set, get) => ({
            ...initialState,

            setQuestion: (question) => set({ currentQuestion: question, revealedOptions: [], strikes: {} }),

            revealOption: (optionId) => set((state) => ({
                revealedOptions: [...state.revealedOptions, optionId]
            })),

            hideOptions: () => set({ revealedOptions: [] }),

            addStrike: (teamId) => set((state) => {
                const currentStrikes = state.strikes[teamId] || 0;
                return {
                    strikes: { ...state.strikes, [teamId]: currentStrikes + 1 }
                };
            }),

            resetStrikes: () => set({ strikes: {} }),

            setTurn: (teamId) => set({ activeTeamId: teamId }),

            toggleTurn: (activeTeamId, teamIds) => {
                const currentIndex = teamIds.indexOf(activeTeamId);
                const nextIndex = (currentIndex + 1) % teamIds.length;
                set({ activeTeamId: teamIds[nextIndex] });
            },

            setWinnerAnimation: (active) => set({ winnerAnimation: active }),

            triggerDeathMatch: (active) => set({ isDeathMatch: active }),

            resetGame: () => set({ ...initialState }),
        }),
        {
            name: 'game-storage',
        }
    )
);
