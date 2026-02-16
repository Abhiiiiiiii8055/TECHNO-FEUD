'use client';

import React, { useState } from 'react';
import { useSettingsStore } from '@/store/settings-store';
import { useTournamentStore } from '@/store/tournament-store';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Download, Settings } from 'lucide-react';
import { Question } from '@/types';

export function AdminPanel() {
    const { isSpecialMode, toggleSpecialMode, setUploadedQuestions, uploadedQuestions } = useSettingsStore();
    const { matches } = useTournamentStore();
    const [isOpen, setIsOpen] = useState(false);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const json = JSON.parse(event.target?.result as string);
                // Validate generic structure if needed
                if (Array.isArray(json)) {
                    const mappedQuestions: Question[] = json.map((q: any, index: number) => ({
                        id: `custom-${index}`,
                        question: q.question || q.text || 'Untitled Question',
                        options: q.options || [],
                        difficulty: 'special'
                    }));
                    setUploadedQuestions(mappedQuestions);
                    alert(`Successfully loaded ${json.length} questions.`);
                } else {
                    alert("Invalid JSON format. Expected an array of questions.");
                }
            } catch (err) {
                alert("Error parsing JSON file.");
            }
        };
        reader.readAsText(file);
    };

    const exportData = (format: 'json' | 'csv') => {
        const data = matches.map(m => ({
            matchId: m.id,
            teamA: m.teamA.name,
            teamB: m.teamB.name,
            scoreA: m.finalScoreA ?? m.teamA.score,
            scoreB: m.finalScoreB ?? m.teamB.score,
            winner: m.winner ? (m.winner === m.teamA.id ? m.teamA.name : m.teamB.name) : 'Pending',
            createdAt: new Date(m.createdAt).toISOString()
        }));

        if (format === 'json') {
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `tournament-export-${Date.now()}.json`;
            a.click();
        } else {
            const headers = ['matchId', 'teamA', 'teamB', 'scoreA', 'scoreB', 'winner', 'createdAt'];
            const csvContent = [
                headers.join(','),
                ...data.map(row => Object.values(row).join(','))
            ].join('\n');

            const blob = new Blob([csvContent], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `tournament-export-${Date.now()}.csv`;
            a.click();
        }
    };

    if (!isOpen) {
        return (
            <Button variant="outline" size="icon" className="fixed bottom-4 right-4 z-50 rounded-full h-12 w-12 shadow-lg" onClick={() => setIsOpen(true)}>
                <Settings className="h-6 w-6" />
            </Button>
        );
    }

    return (
        <Card className="fixed bottom-4 right-4 w-96 z-50 shadow-2xl border-2 border-primary animate-in slide-in-from-bottom duration-300">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg">Admin Controls</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>Close</Button>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="flex items-center justify-between space-x-2">
                    <Label htmlFor="special-mode" className="font-bold">Special Round Mode</Label>
                    <Switch id="special-mode" checked={isSpecialMode} onCheckedChange={toggleSpecialMode} />
                </div>

                {isSpecialMode && (
                    <div className="space-y-2">
                        <Label>Upload Special JSON</Label>
                        <div className="flex gap-2">
                            <Input type="file" accept=".json" onChange={handleFileUpload} />
                        </div>
                        {uploadedQuestions.length > 0 && <p className="text-xs text-muted-foreground">{uploadedQuestions.length} questions loaded</p>}
                    </div>
                )}

                <div className="space-y-2">
                    <Label>Export Tournament Data</Label>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => exportData('json')} className="flex-1">
                            <Download className="mr-2 h-4 w-4" /> JSON
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => exportData('csv')} className="flex-1">
                            <Download className="mr-2 h-4 w-4" /> CSV
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
