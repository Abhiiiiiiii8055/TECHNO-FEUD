'use client';

import { use, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTournamentStore } from '@/store/tournament-store';
import { useGameStore } from '@/store/game-store';
import { MatchView } from '@/components/game/MatchView';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';

export default function MatchPage({ params }: { params: Promise<{ matchId: string }> }) {
    // Unwrap params using React.use() or await
    const { matchId } = use(params);
    const router = useRouter();
    const { matches } = useTournamentStore();
    const { resetGame } = useGameStore();

    const match = matches.find(m => m.id === matchId);

    useEffect(() => {
        if (!match) {
            // redirect if not found
            router.push('/');
        } else {
            // Always reset the game state when entering a match page to clear previous persisted state (like winnerAnimation)
            resetGame();
        }
    }, [match, resetGame, router]);

    if (!match) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen">
                <h1 className="text-2xl font-bold mb-4">Match Not Found</h1>
                <Button onClick={() => router.push('/')}>
                    <ArrowLeft className="mr-2" /> Back to Dashboard
                </Button>
            </div>
        );
    }

    return (
        <MatchView match={match} />
    );
}
