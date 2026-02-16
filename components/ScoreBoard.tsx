'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Player } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Crown, TrendingUp } from 'lucide-react';

interface ScoreBoardProps {
  players: Player[];
  currentPlayerId: string;
}

export function ScoreBoard({ players, currentPlayerId }: ScoreBoardProps) {
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score);
  const leader = sortedPlayers[0];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
      <AnimatePresence>
        {sortedPlayers.map((player, index) => {
          const isLeader = player.id === leader.id;
          const isCurrentPlayer = player.id === currentPlayerId;
          const scoreChange = player.answers.length > 0 
            ? player.answers[player.answers.length - 1].isCorrect 
              ? player.answers[player.answers.length - 1].questionId 
              : 0 
            : 0;

          return (
            <motion.div
              key={player.id}
              layout
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
            >
              <Card
                className={`relative overflow-hidden ${
                  isLeader
                    ? 'bg-gradient-to-br from-primary/20 to-secondary/20 border-primary/50 shadow-lg shadow-primary/25'
                    : isCurrentPlayer
                    ? 'bg-card/80 border-primary/30 backdrop-blur-sm'
                    : 'bg-card/60 border-border/50 backdrop-blur-sm'
                }`}
              >
                {isLeader && (
                  <motion.div
                    className="absolute inset-0 opacity-10"
                    animate={{
                      backgroundPosition: ['0% 0%', '100% 100%'],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      repeatType: 'reverse',
                    }}
                    style={{
                      backgroundImage:
                        'linear-gradient(45deg, transparent 25%, rgba(255,255,255,.05) 25%, rgba(255,255,255,.05) 50%, transparent 50%, transparent 75%, rgba(255,255,255,.05) 75%, rgba(255,255,255,.05))',
                      backgroundSize: '40px 40px',
                    }}
                  />
                )}

                <CardContent className="pt-6 relative z-10">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div
                        className={`relative flex-shrink-0 ${
                          isLeader ? 'animate-bounce' : ''
                        }`}
                      >
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-foreground ${
                            isLeader
                              ? 'bg-gradient-to-br from-primary to-secondary'
                              : 'bg-gradient-to-br from-primary/60 to-secondary/60'
                          }`}
                        >
                          {player.name[0].toUpperCase()}
                        </div>
                        {isLeader && (
                          <motion.div
                            className="absolute -top-1 -right-1"
                            animate={{ rotate: 360 }}
                            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                          >
                            <Crown className="w-5 h-5 text-yellow-400" fill="currentColor" />
                          </motion.div>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground flex items-center gap-2">
                          {player.name}
                          {isCurrentPlayer && (
                            <span className="text-xs bg-primary/30 text-primary px-2 py-1 rounded-full">
                              You
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-muted-foreground">
                          {player.answers.length} answered
                        </p>
                      </div>
                    </div>
                    {isLeader && (
                      <motion.div
                        className="text-xs font-semibold text-yellow-400 bg-yellow-500/20 px-2 py-1 rounded"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 1, repeat: Infinity, delay: 0.5 }}
                      >
                        LEADING
                      </motion.div>
                    )}
                  </div>

                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Score</p>
                      <motion.div
                        className="text-3xl font-bold"
                        key={player.score}
                        initial={{ y: -10, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.3 }}
                      >
                        <span className="text-primary">{player.score}</span>
                      </motion.div>
                    </div>
                    {player.answers.length > 0 && (
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground mb-1">Accuracy</p>
                        <div className="text-sm font-semibold text-secondary flex items-center gap-1">
                          {Math.round(
                            (player.answers.filter((a) => a.isCorrect).length /
                              player.answers.length) *
                              100
                          )}
                          %
                          <TrendingUp className="w-4 h-4" />
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
