'use client';

import { useTournamentStore } from '@/store/tournament-store';
import { MatchCard } from './MatchCard';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';
import { useGameStore } from '@/store/game-store';

export function TournamentBracket() {
    const { matches, currentMatchId, softDeleteMatch, restoreMatch } = useTournamentStore();
    const { resetGame } = useGameStore();
    const router = useRouter();

    // Group matches by round
    const rounds = matches.reduce((acc, match) => {
        if (match.deletedAt) return acc;
        if (!acc[match.round]) acc[match.round] = [];
        acc[match.round].push(match);
        return acc;
    }, {} as Record<number, typeof matches>);

    const handleMatchClick = (matchId: string) => {
        // In a real app, clicking might show details or allow edit if admin
        // For now, let's just log or maybe navigate if it's the active one
        console.log("Clicked match:", matchId);
    };

    const handleStartMatch = (matchId: string) => {
        // Set current match in store?
        // Actually tournament store already tracks matches.
        // We need to initialize the game store with this match's data.
        // But we'll do that in the /match/[id] page or logic.
        // For now, let's just route to the match page.
        router.push(`/match/${matchId}`);
    };

    return (
        <div className="p-6 overflow-x-auto">
            <div className="flex gap-12 min-w-max">
                {Object.entries(rounds).map(([round, roundMatches]) => (
                    <div key={round} className="space-y-4 flex flex-col justify-center">
                        <h3 className="text-xl font-bold text-center mb-4">Round {round}</h3>
                        {roundMatches.map((match) => (
                            <div key={match.id} className="relative group">
                                <MatchCard
                                    match={match}
                                    onClick={() => handleMatchClick(match.id)}
                                />

                                {match.status !== 'completed' && match.status !== 'active' && (
                                    <Button
                                        size="sm"
                                        className="absolute -right-4 top-1/2 transform -translate-y-1/2 translate-x-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleStartMatch(match.id);
                                        }}
                                    >
                                        Start
                                    </Button>
                                )}

                                {match.status === 'active' && (
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        className="absolute -right-4 top-1/2 transform -translate-y-1/2 translate-x-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleStartMatch(match.id);
                                        }}
                                    >
                                        Resume
                                    </Button>
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}
