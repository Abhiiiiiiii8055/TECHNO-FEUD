'use client';

import { useEffect, useCallback, useState } from 'react';
import { useGameStore } from '@/store/game-store';
import { useTournamentStore } from '@/store/tournament-store';
import { useSettingsStore } from '@/store/settings-store';
import { Match, Question, Team } from '@/types';
import { calculatePoints } from '@/lib/game-logic';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Trophy, X, RotateCcw, ArrowRight, AlertTriangle, Zap } from 'lucide-react';
import { easyQuestions, mediumQuestions, hardQuestions, specialQuestions } from '@/lib/mock-data';
import { motion, AnimatePresence } from 'framer-motion';

const getNextQuestion = (
    difficulty: 'easy' | 'medium' | 'hard' | 'special',
    pointer: number,
    uploaded: Question[]
): Question | null => {
    let pool: Question[] = [];
    if (difficulty === 'easy') pool = easyQuestions || [];
    else if (difficulty === 'medium') pool = mediumQuestions || [];
    else if (difficulty === 'hard') pool = hardQuestions || [];
    else if (difficulty === 'special') pool = uploaded.length > 0 ? uploaded : specialQuestions || [];

    if (pool.length === 0) {
        // Fallback for debugging
        return {
            id: 'fallback',
            question: `Error: No ${difficulty} questions found. Check data file.`,
            difficulty: difficulty,
            options: [{ id: 1, optionAnswer: 'Error', point: 0 }]
        };
    }

    const ptr = typeof pointer === 'number' ? pointer : 0;
    return pool[ptr % pool.length] || null;
};

interface MatchViewProps {
    match: Match;
}

export function MatchView({ match }: MatchViewProps) {
    const {
        currentQuestion, revealedOptions, activeTeamId, strikes, isDeathMatch, winnerAnimation,
        setQuestion, revealOption, hideOptions, addStrike, resetStrikes, setTurn, toggleTurn,
        setWinnerAnimation, triggerDeathMatch, resetGame
    } = useGameStore();

    const { updateMatch, completeMatch, teams } = useTournamentStore();
    const { questionPointers, incrementPointer, isSpecialMode, uploadedQuestions } = useSettingsStore();

    const [totalStrikes, setTotalStrikes] = useState<Record<string, number>>({});

    useEffect(() => {
        if (!activeTeamId && match.status !== 'completed') {
            setTurn(match.teamA.id);
        }
    }, [activeTeamId, match, setTurn]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (match.status === 'completed') return;

            // Options 1-6
            if (['1', '2', '3', '4', '5', '6'].includes(e.key)) {
                if (!currentQuestion || !activeTeamId) return;
                const optionId = parseInt(e.key);

                if (revealedOptions.includes(optionId)) return;

                // Reveal logic
                revealOption(optionId);

                const points = calculatePoints(currentQuestion, optionId, isSpecialMode || match.round === 0);

                const activeTeamKey = match.teamA.id === activeTeamId ? 'teamA'
                    : match.teamB.id === activeTeamId ? 'teamB'
                        : match.teamC?.id === activeTeamId ? 'teamC'
                            : match.teamD?.id === activeTeamId ? 'teamD' : null;

                if (activeTeamKey) {
                    const currentTeam = match[activeTeamKey] as unknown as Team; // Type casing due to optional

                    updateMatch(match.id, {
                        [activeTeamKey]: { ...currentTeam, score: currentTeam.score + points },
                        events: [...match.events, {
                            type: 'score',
                            teamId: activeTeamId,
                            pointsDelta: points,
                            timestamp: Date.now(),
                            details: `Team ${currentTeam.name} revealed option ${optionId} (+${points} pts)`
                        }]
                    });
                }
            }

            // Wrong Answer (Strike) - Key 0
            if (e.key === '0') {
                if (!currentQuestion || !activeTeamId) return;

                addStrike(activeTeamId);

                setTotalStrikes(prev => ({
                    ...prev,
                    [activeTeamId]: (prev[activeTeamId] || 0) + 1
                }));

                const currentTeamStrikes = (strikes[activeTeamId] || 0) + 1;

                updateMatch(match.id, {
                    events: [...match.events, {
                        type: 'strike',
                        teamId: activeTeamId,
                        timestamp: Date.now(),
                        details: `Strike for Team ${activeTeamId === match.teamA.id ? 'A' : 'B'}` // Simplify log
                    }]
                });

                if (currentTeamStrikes >= 3) {
                    const teamIds = [match.teamA.id, match.teamB.id, match.teamC?.id, match.teamD?.id].filter(Boolean) as string[];
                    toggleTurn(activeTeamId, teamIds);
                }
            }

            // Next Question - Space
            if (e.code === 'Space') {
                e.preventDefault();
                handleNextQuestion();
            }

            // Undo - U
            if (e.key.toLowerCase() === 'u') {
                handleUndo();
            }

            // Switch Team Manually - Q / W / E / R
            if (e.key.toLowerCase() === 'q') setTurn(match.teamA.id);
            if (e.key.toLowerCase() === 'w') setTurn(match.teamB.id);
            if (e.key.toLowerCase() === 'e' && match.teamC) setTurn(match.teamC.id);
            if (e.key.toLowerCase() === 'r' && match.teamD) setTurn(match.teamD.id);

            // End Game/Round - Escape
            if (e.key === 'Escape') {
                handleMatchEnd();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeTeamId, currentQuestion, match, revealedOptions, strikes, updateMatch, toggleTurn, addStrike, setTurn, calculatePoints, isSpecialMode, revealOption]);

    const handleNextQuestion = useCallback(() => {
        resetStrikes();
        hideOptions();

        let nextDiff: 'easy' | 'medium' | 'hard' | 'special' = 'medium';
        const qCount = match.questionsAsked?.length || 0;

        if (isSpecialMode) {
            nextDiff = 'special';
        } else {
            if (qCount < 2) nextDiff = 'easy';
            else if (qCount < 4) nextDiff = 'medium';
            else nextDiff = 'hard';
        }

        const q = getNextQuestion(nextDiff, questionPointers[nextDiff], uploadedQuestions);
        if (q) {
            setQuestion(q);
            incrementPointer(nextDiff);
            updateMatch(match.id, {
                questionsAsked: [...(match.questionsAsked || []), q.id]
            });
        } else {
            if (match.teamA.score === match.teamB.score) {
                triggerDeathMatch(true);
                const deathQ = getNextQuestion('hard', questionPointers['hard'] + 10, uploadedQuestions);
                if (deathQ) setQuestion(deathQ);
            } else {
                handleMatchEnd();
            }
        }
    }, [match, isSpecialMode, questionPointers, incrementPointer, setQuestion, updateMatch, triggerDeathMatch, resetStrikes, hideOptions, uploadedQuestions]);

    const handleUndo = () => {
        hideOptions();
        resetStrikes();
    };

    const handleMatchEnd = () => {
        const teams = [match.teamA, match.teamB, match.teamC, match.teamD].filter(Boolean) as Team[];
        // detailed safe winner logic
        const winner = teams.sort((a, b) => b.score - a.score)[0];

        completeMatch(
            match.id,
            winner.id,
            match.teamA.score,
            match.teamB.score,
            match.teamC?.score ?? 0,
            match.teamD?.score ?? 0
        );
        setWinnerAnimation(true);
    };

    const isTeamAActive = activeTeamId === match.teamA.id;
    const isTeamBActive = activeTeamId === match.teamB.id;

    if (match.status === 'completed' || winnerAnimation) {
        return (
            <div className="flex flex-col items-center justify-center h-full space-y-8 animate-in fade-in zoom-in duration-500 bg-background text-foreground">
                <motion.h1
                    initial={{ scale: 0 }} animate={{ scale: 1 }}
                    className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-orange-600 drop-shadow-2xl"
                >
                    WINNER
                </motion.h1>
                <div className="text-8xl font-bold text-white neon-text">
                    {/* Display Winner Name */}
                    {(() => {
                        const teams = [match.teamA, match.teamB, match.teamC, match.teamD].filter(Boolean) as Team[];
                        const winner = teams.find(t => t.id === match.winner) || teams.sort((a, b) => b.score - a.score)[0];
                        return winner?.name || "Unknown";
                    })()}
                </div>
                <div className="flex gap-12 text-4xl flex-wrap justify-center">
                    {[match.teamA, match.teamB, match.teamC, match.teamD].filter(Boolean).map(team => (
                        <div key={team!.id} className={cn("text-center p-6 glass-panel rounded-xl", match.winner === team!.id ? "border-2 border-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.5)]" : "")}>
                            <div className="text-muted-foreground text-xl mb-2">{team!.name}</div>
                            <div className="font-mono text-5xl">
                                {team!.id === match.teamA.id ? match.finalScoreA ?? match.teamA.score
                                    : team!.id === match.teamB.id ? match.finalScoreB ?? match.teamB.score
                                        : team!.id === match.teamC?.id ? match.finalScoreC ?? match.teamC?.score ?? 0
                                            : match.finalScoreD ?? match.teamD?.score ?? 0}
                            </div>
                        </div>
                    ))}
                </div>
                <Button size="lg" className="bg-gradient-to-r from-green-500 to-emerald-700 text-white border-0 text-xl px-8 py-6 rounded-full shadow-lg hover:scale-105 transition-transform" onClick={() => window.location.href = '/'}>
                    Proceed to Next Match
                </Button>
            </div>
        );
    }

    return (
        <div className={cn("min-h-screen flex flex-col p-6 overflow-hidden relative", isDeathMatch ? "bg-red-950" : "")}>
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-blue-600/20 rounded-full blur-[100px]" />
                <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-purple-600/20 rounded-full blur-[100px]" />
            </div>

            <div className="grid grid-cols-2 gap-8 mb-8 relative z-10 w-full max-w-[90rem] mx-auto">
                {[match.teamA, match.teamB, match.teamC, match.teamD].filter(Boolean).map((team) => {
                    const isActive = activeTeamId === team?.id;
                    const teamStrikes = strikes[team!.id] || 0;

                    return (
                        <Card key={team!.id} className={cn("p-6 transition-all duration-500 border-2 overflow-hidden relative glass-panel min-h-[160px]",
                            isActive ? "border-blue-500 shadow-[0_0_50px_rgba(59,130,246,0.3)] scale-105" : "border-white/5 opacity-60 grayscale")}
                        >
                            {isActive && <div className="absolute inset-0 bg-blue-500/10 animate-pulse" />}
                            <div className="flex justify-between items-center relative z-10">
                                <div className="flex-1">
                                    <h2 className="text-3xl font-black mb-4 tracking-tight uppercase italic truncate">{team!.name}</h2>
                                    <div className="flex gap-2 h-8">
                                        <AnimatePresence>
                                            {[...Array(teamStrikes)].map((_, i) => (
                                                <motion.div
                                                    key={i}
                                                    initial={{ scale: 2, opacity: 0 }}
                                                    animate={{ scale: 1, opacity: 1 }}
                                                    exit={{ scale: 0, opacity: 0 }}
                                                >
                                                    <X className="text-red-500 h-8 w-8 drop-shadow-[0_0_10px_rgba(239,68,68,0.8)]" strokeWidth={4} />
                                                </motion.div>
                                            ))}
                                        </AnimatePresence>
                                    </div>
                                </div>
                                <div className="text-6xl font-mono font-black text-white drop-shadow-md ml-4">
                                    {team!.score}
                                </div>
                            </div>
                        </Card>
                    );
                })}
            </div>

            <div className="flex-1 flex flex-col justify-center items-center space-y-12 relative z-10 w-full max-w-6xl mx-auto">
                <AnimatePresence mode="wait">
                    {!currentQuestion ? (
                        <motion.div
                            key="ready"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="text-center space-y-6"
                        >
                            <h3 className="text-4xl text-white/50 font-light">Ready for next round?</h3>
                            <Button size="lg" className="text-3xl px-16 py-10 rounded-2xl bg-white text-black hover:bg-white/90 hover:scale-105 transition-all" onClick={handleNextQuestion}>
                                REVEAL QUESTION <ArrowRight className="ml-4 h-8 w-8" />
                            </Button>
                        </motion.div>
                    ) : (
                        <motion.div
                            key={currentQuestion.id}
                            initial={{ opacity: 0, scale: 0.9, y: 50 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 1.1, filter: "blur(10px)" }}
                            transition={{ type: "spring", bounce: 0.3 }}
                            className="w-full flex flex-col items-center gap-12"
                        >
                            <Card className="w-full p-10 glass-panel border-white/20 bg-black/60">
                                <h3 className="text-5xl font-bold text-center leading-tight tracking-wide text-white drop-shadow-lg">
                                    {currentQuestion.question || (currentQuestion as any).text}
                                </h3>
                            </Card>

                            <div className="grid grid-cols-2 gap-6 w-full">
                                {currentQuestion.options.map((opt) => {
                                    const isRevealed = revealedOptions.includes(opt.id);

                                    return (
                                        <div key={opt.id} className="h-40 relative perspective-1000 cursor-pointer group"
                                            onClick={() => {
                                                const event = new KeyboardEvent('keydown', { key: opt.id.toString() });
                                                window.dispatchEvent(event);
                                            }}
                                        >
                                            <motion.div
                                                className="w-full h-full relative preserve-3d transition-transform duration-700"
                                                animate={{ rotateY: isRevealed ? 180 : 0 }}
                                                transition={{ type: "spring", stiffness: 60, damping: 12 }}
                                                style={{ transformStyle: 'preserve-3d' }}
                                            >
                                                {/* Back of Card (Hidden Answer - Initial State) */}
                                                <div
                                                    className="absolute inset-0 bg-gradient-to-br from-blue-900 to-slate-900 border-2 border-blue-500/30 rounded-xl flex items-center justify-center shadow-inner group-hover:border-blue-400/50 transition-colors"
                                                    style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}

                                                >
                                                    <span className="text-8xl font-black text-white/10 select-none group-hover:text-white/20 transition-colors">
                                                        {opt.id}
                                                    </span>
                                                    <div className="absolute inset-0 bg-grid-white/[0.05] [mask-image:linear-gradient(0deg,transparent,black)]" />
                                                </div>

                                                {/* Front of Card (Revealed Answer) */}
                                                <div
                                                    className="absolute inset-0 bg-gradient-to-br from-emerald-600 to-teal-800 border-2 border-emerald-400 rounded-xl flex items-center justify-between px-8 shadow-[0_0_30px_rgba(16,185,129,0.3)]"
                                                    style={{ transform: "rotateY(180deg)", backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                                                >
                                                    <span className="text-4xl font-bold text-white drop-shadow-md">
                                                        {opt.optionAnswer}
                                                    </span>
                                                    {opt.isDouble && <Trophy className="text-yellow-400 h-10 w-10 animate-bounce" />}
                                                    <span className="text-5xl font-mono font-black text-emerald-200">
                                                        {opt.isDouble ? opt.point * 2 : opt.point}
                                                    </span>
                                                </div>
                                            </motion.div>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="mt-8 flex justify-center gap-6 opacity-30 hover:opacity-100 transition-opacity text-sm font-mono text-white/50">
                <span>[1-6] REVEAL</span>
                <span>[0] STRIKE</span>
                <span>[SPACE] NEXT</span>
                <span>[Q/W/E/R] TEAM SWITCH</span>
                <span>[U] RESET</span>
            </div>

            {isDeathMatch && (
                <div className="fixed inset-0 pointer-events-none z-0">
                    <div className="absolute inset-0 bg-red-900/20 mix-blend-overlay animate-pulse" />
                    <div className="absolute bottom-10 left-10 text-red-600 font-black text-2xl uppercase tracking-[1em] animate-pulse">
                        Sudden Death
                    </div>
                </div>
            )}
        </div>
    );
}
