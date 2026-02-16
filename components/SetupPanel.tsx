'use client';

import { useState } from 'react';
import { useTournamentStore } from '@/store/tournament-store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Trash2, UserPlus, Play } from 'lucide-react';

export function SetupPanel() {
    const { teams, addTeam, removeTeam, generateBracket } = useTournamentStore();
    const [newTeamName, setNewTeamName] = useState('');

    const handleAddTeam = () => {
        if (newTeamName.trim()) {
            addTeam(newTeamName.trim());
            setNewTeamName('');
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleAddTeam();
        }
    };

    const handleStartTournament = () => {
        if (teams.length >= 2 && teams.length % 2 === 0) {
            generateBracket();
        } else {
            // ideally show toast
            alert("Please ensure there is an even number of teams (min 2).");
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="text-2xl font-bold text-center">Tournament Setup</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex gap-4">
                        <Input
                            placeholder="Enter Team Name"
                            value={newTeamName}
                            onChange={(e) => setNewTeamName(e.target.value)}
                            onKeyDown={handleKeyDown}
                            className="text-lg"
                        />
                        <Button onClick={handleAddTeam} size="lg">
                            <UserPlus className="mr-2 h-5 w-5" /> Add Team
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {teams.map((team) => (
                            <div
                                key={team.id}
                                className="flex items-center justify-between p-3 bg-secondary rounded-lg border"
                            >
                                <span className="font-medium truncate">{team.name}</span>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive hover:text-destructive/90"
                                    onClick={() => removeTeam(team.id)}
                                >
                                    <Trash2 className="h-5 w-5" />
                                </Button>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-center pt-6">
                        <Button
                            size="lg"
                            className="text-xl px-12 py-6"
                            onClick={handleStartTournament}
                            disabled={teams.length < 2 || teams.length % 2 !== 0}
                        >
                            <Play className="mr-2 h-6 w-6" /> Generate Bracket & Start
                        </Button>
                    </div>
                    <p className="text-center text-muted-foreground text-sm">
                        Current Teams: {teams.length} (Must be even number)
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
