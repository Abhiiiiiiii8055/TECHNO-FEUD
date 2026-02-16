'use client';

import { Match } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Trophy } from 'lucide-react';

interface MatchCardProps {
    match: Match;
    onClick: () => void;
}

export function MatchCard({ match, onClick }: MatchCardProps) {
    const isCompleted = match.status === 'completed';
    const isActive = match.status === 'active';

    return (
        <Card
            className={cn(
                "w-64 cursor-pointer transition-all hover:scale-105",
                isActive ? "border-primary ring-2 ring-primary ring-offset-2" : "",
                isCompleted ? "bg-muted/50" : ""
            )}
            onClick={onClick}
        >
            <CardContent className="p-4 space-y-2">
                <div className="text-xs text-muted-foreground flex justify-between">
                    <span>Match #{match.matchNumber + 1}</span>
                    <span>{match.status.toUpperCase()}</span>
                </div>

                {[match.teamA, match.teamB, match.teamC, match.teamD].filter(Boolean).map((team) => (
                    <div key={team!.id} className={cn("flex justify-between items-center p-2 rounded",
                        match.winner === team!.id ? "bg-green-100 dark:bg-green-900/20 font-bold" : ""
                    )}>
                        <span className="truncate">{team!.name || "TBD"}</span>
                        {isCompleted && <span>{
                            team!.id === match.teamA.id ? match.finalScoreA
                                : team!.id === match.teamB.id ? match.finalScoreB
                                    : team!.id === match.teamC?.id ? match.finalScoreC
                                        : match.finalScoreD
                        }</span>}
                    </div>
                ))}

                {match.winner && (
                    <div className="flex justify-center text-yellow-500 mt-2">
                        <Trophy className="h-4 w-4" />
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
