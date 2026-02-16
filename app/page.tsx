'use client';

import { useTournamentStore } from '@/store/tournament-store';
import { SetupPanel } from '@/components/SetupPanel';
import { TournamentBracket } from '@/components/TournamentBracket';
import { AdminPanel } from '@/components/AdminPanel';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function Home() {
  const { status, resetTournament } = useTournamentStore();

  return (
    <main className="min-h-screen bg-background p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-extrabold tracking-tight">College Quiz Duel</h1>
        {status !== 'setup' && (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                <RotateCcw className="mr-2 h-4 w-4" /> Reset Tournament
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the current tournament and all match history.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={resetTournament}>Continue</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>

      {status === 'setup' ? (
        <SetupPanel />
      ) : (
        <div className="space-y-8">
          <h2 className="text-2xl font-bold text-center">Tournament Bracket</h2>
          <TournamentBracket />
        </div>
      )}
      <AdminPanel />
    </main>
  );
}
