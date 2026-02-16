import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Team, Match, Tournament } from '@/types';
import { v4 as uuidv4 } from 'uuid';

interface TournamentState extends Tournament {
    setTeams: (teams: Team[]) => void;
    generateBracket: () => void;
    updateMatch: (matchId: string, updates: Partial<Match>) => void;
    completeMatch: (matchId: string, winnerId: string, scoreA: number, scoreB: number, scoreC?: number, scoreD?: number) => void;
    softDeleteMatch: (matchId: string) => void;
    restoreMatch: (matchId: string) => void;
    resetTournament: () => void;
    addTeam: (name: string) => void;
    removeTeam: (id: string) => void;
    advanceRound: () => void; // Logic to move winners to next round
}

export const useTournamentStore = create<TournamentState>()(
    persist(
        (set, get) => ({
            id: uuidv4(),
            teams: [],
            matches: [],
            currentMatchId: null,
            status: 'setup',

            setTeams: (teams) => set({ teams }),

            addTeam: (name) => set((state) => ({
                teams: [...state.teams, { id: uuidv4(), name, score: 0, strikes: 0, isParticipating: true }]
            })),

            removeTeam: (id) => set((state) => ({
                teams: state.teams.filter(t => t.id !== id)
            })),

            generateBracket: () => {
                const { teams } = get();
                if (teams.length < 2) return;

                const matches: Match[] = [];

                // Special case for 4-team single match request
                if (teams.length === 4) {
                    matches.push({
                        id: uuidv4(),
                        round: 1,
                        matchNumber: 0,
                        teamA: { ...teams[0], score: 0, strikes: 0 },
                        teamB: { ...teams[1], score: 0, strikes: 0 },
                        teamC: { ...teams[2], score: 0, strikes: 0 },
                        teamD: { ...teams[3], score: 0, strikes: 0 },
                        status: 'pending',
                        events: [],
                        createdAt: Date.now(),
                        questionsAsked: []
                    });
                } else {
                    // Simple shuffle and pair for round 1 (2 teams per match)
                    const shuffled = [...teams].sort(() => Math.random() - 0.5);
                    let matchIndex = 0;
                    for (let i = 0; i < shuffled.length; i += 2) {
                        if (i + 1 < shuffled.length) {
                            matches.push({
                                id: uuidv4(),
                                round: 1,
                                matchNumber: matchIndex++,
                                teamA: { ...shuffled[i], score: 0, strikes: 0 },
                                teamB: { ...shuffled[i + 1], score: 0, strikes: 0 },
                                status: 'pending',
                                events: [],
                                createdAt: Date.now(),
                                questionsAsked: []
                            });
                        }
                    }
                }

                set({ matches, status: 'in_progress', currentMatchId: matches[0]?.id || null });
            },

            updateMatch: (matchId, updates) => set((state) => ({
                matches: state.matches.map(m => m.id === matchId ? { ...m, ...updates } : m)
            })),

            completeMatch: (matchId, winnerId, scoreA, scoreB, scoreC, scoreD) => {
                set((state) => {
                    const updatedMatches = state.matches.map(m => {
                        if (m.id === matchId) {
                            return {
                                ...m,
                                status: 'completed' as const, // Explicitly cast to literal type
                                winner: winnerId,
                                finalScoreA: scoreA,
                                finalScoreB: scoreB,
                                finalScoreC: scoreC,
                                finalScoreD: scoreD
                            };
                        }
                        return m;
                    });

                    // Logic to advance winner would go here or be triggered manually
                    // For now just update the match

                    return { matches: updatedMatches };
                });
            },

            softDeleteMatch: (matchId) => set((state) => ({
                matches: state.matches.map(m => m.id === matchId ? { ...m, deletedAt: Date.now() } : m)
            })),

            restoreMatch: (matchId) => set((state) => ({
                matches: state.matches.map(m => m.id === matchId ? { ...m, deletedAt: null } : m)
            })),

            resetTournament: () => set({
                id: uuidv4(),
                teams: [
                    { id: uuidv4(), name: 'Gryffindor', score: 0, strikes: 0, isParticipating: true },
                    { id: uuidv4(), name: 'Slytherin', score: 0, strikes: 0, isParticipating: true },
                    { id: uuidv4(), name: 'Hufflepuff', score: 0, strikes: 0, isParticipating: true },
                    { id: uuidv4(), name: 'Ravenclaw', score: 0, strikes: 0, isParticipating: true }
                ],
                matches: [],
                currentMatchId: null,
                status: 'setup'
            }),

            advanceRound: () => {
                // Placeholder for complex bracket logic
            }
        }),
        {
            name: 'tournament-storage',
        }
    )
);
