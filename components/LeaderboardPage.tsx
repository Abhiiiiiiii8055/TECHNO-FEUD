'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { motion } from 'framer-motion';
import { ArrowUp, Crown, Home, Medal, Sparkles, TrendingUp } from 'lucide-react';

// Mock leaderboard data
const mockLeaderboardData = [
  { id: '1', name: 'Alex Chen', wins: 45, losses: 8, winRate: 0.85, totalGames: 53 },
  { id: '2', name: 'Jordan Smith', wins: 38, losses: 12, winRate: 0.76, totalGames: 50 },
  { id: '3', name: 'Casey Rivera', wins: 34, losses: 15, winRate: 0.69, totalGames: 49 },
  { id: '4', name: 'Morgan Lee', wins: 31, losses: 18, winRate: 0.63, totalGames: 49 },
  { id: '5', name: 'Taylor Kim', wins: 29, losses: 20, winRate: 0.59, totalGames: 49 },
  { id: '6', name: 'Devon Martinez', wins: 26, losses: 23, winRate: 0.53, totalGames: 49 },
  { id: '7', name: 'Riley Garcia', wins: 23, losses: 25, winRate: 0.48, totalGames: 48 },
  { id: '8', name: 'Quinn Johnson', wins: 21, losses: 27, winRate: 0.44, totalGames: 48 },
  { id: '9', name: 'Skyler Brown', wins: 19, losses: 28, winRate: 0.40, totalGames: 47 },
  { id: '10', name: 'Jamie Wilson', wins: 17, losses: 30, winRate: 0.36, totalGames: 47 },
];

export function LeaderboardPage() {
  const router = useRouter();
  const [sortBy, setSortBy] = useState<'wins' | 'winRate'>('wins');

  const sortedData = [...mockLeaderboardData].sort((a, b) => {
    if (sortBy === 'wins') {
      return b.wins - a.wins;
    } else {
      return b.winRate - a.winRate;
    }
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5 },
    },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/10 p-4">
      <motion.div
        className="max-w-4xl mx-auto"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {/* Header */}
        <motion.div className="text-center mb-8" variants={itemVariants}>
          <motion.div
            className="inline-flex items-center justify-center gap-2 mb-4"
            animate={{
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
            }}
          >
            <Crown className="w-8 h-8 text-yellow-400" fill="currentColor" />
            <h1 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-primary via-secondary to-primary bg-clip-text text-transparent">
              Leaderboard
            </h1>
            <Sparkles className="w-8 h-8 text-secondary" />
          </motion.div>
          <p className="text-muted-foreground text-lg md:text-xl mt-4">
            See where you stand among the quiz champions
          </p>
        </motion.div>

        {/* Stats Overview */}
        <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8" variants={itemVariants}>
          <Card className="bg-card/50 border-border/50 backdrop-blur hover:border-primary/50 transition-colors">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-primary mb-2">#1</div>
              <div className="text-sm text-muted-foreground">{sortedData[0].name}</div>
              <div className="text-xs text-muted-foreground mt-1">{sortedData[0].wins} wins</div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50 backdrop-blur hover:border-secondary/50 transition-colors">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-secondary mb-2">2,450+</div>
              <div className="text-sm text-muted-foreground">Questions Answered</div>
            </CardContent>
          </Card>
          <Card className="bg-card/50 border-border/50 backdrop-blur hover:border-accent/50 transition-colors">
            <CardContent className="pt-6">
              <div className="text-3xl font-bold text-accent mb-2">500+</div>
              <div className="text-sm text-muted-foreground">Active Players</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Leaderboard */}
        <motion.div variants={itemVariants}>
          <Card className="bg-card/80 border-primary/20 backdrop-blur-sm shadow-2xl">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2 text-2xl mb-2">
                    <Medal className="w-6 h-6" />
                    Top Players
                  </CardTitle>
                  <CardDescription>The best quiz battle champions</CardDescription>
                </div>
                <Tabs value={sortBy} onValueChange={(val) => setSortBy(val as 'wins' | 'winRate')}>
                  <TabsList className="bg-background/50">
                    <TabsTrigger value="wins">Wins</TabsTrigger>
                    <TabsTrigger value="winRate">Win Rate</TabsTrigger>
                  </TabsList>
                </Tabs>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {sortedData.map((player, index) => (
                  <motion.div
                    key={player.id}
                    className={`flex items-center gap-4 p-4 rounded-lg transition-colors ${
                      index < 3
                        ? index === 0
                          ? 'bg-gradient-to-r from-yellow-500/20 to-yellow-600/10 border border-yellow-500/30'
                          : index === 1
                          ? 'bg-gradient-to-r from-slate-400/20 to-slate-500/10 border border-slate-400/30'
                          : 'bg-gradient-to-r from-orange-600/20 to-orange-700/10 border border-orange-600/30'
                        : 'hover:bg-primary/5 border border-transparent hover:border-border/50'
                    }`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: (index + 1) * 0.05 }}
                    whileHover={{ x: 4 }}
                  >
                    {/* Rank */}
                    <div className="flex-shrink-0">
                      {index === 0 && (
                        <motion.div
                          className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center font-bold text-foreground"
                          animate={{ rotate: 360, scale: [1, 1.1, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          👑
                        </motion.div>
                      )}
                      {index === 1 && (
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-slate-300 to-slate-500 flex items-center justify-center font-bold text-foreground">
                          🥈
                        </div>
                      )}
                      {index === 2 && (
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center font-bold text-foreground">
                          🥉
                        </div>
                      )}
                      {index > 2 && (
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/60 to-secondary/60 flex items-center justify-center font-bold text-foreground text-sm">
                          #{index + 1}
                        </div>
                      )}
                    </div>

                    {/* Player Info */}
                    <div className="flex-1">
                      <p className="font-semibold text-foreground">{player.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {player.totalGames} games played
                      </p>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-6 text-right">
                      {sortBy === 'wins' ? (
                        <>
                          <div>
                            <p className="text-sm text-muted-foreground">Wins</p>
                            <p className="text-xl font-bold text-primary">{player.wins}</p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Win Rate</p>
                            <p className="text-xl font-bold text-secondary">
                              {Math.round(player.winRate * 100)}%
                            </p>
                          </div>
                        </>
                      ) : (
                        <>
                          <div>
                            <p className="text-sm text-muted-foreground">Win Rate</p>
                            <p className="text-xl font-bold text-secondary">
                              {Math.round(player.winRate * 100)}%
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Wins</p>
                            <p className="text-xl font-bold text-primary">{player.wins}</p>
                          </div>
                        </>
                      )}
                      {index < 3 && (
                        <motion.div
                          animate={{ y: [0, -3, 0] }}
                          transition={{ duration: 2, repeat: Infinity, delay: index * 0.2 }}
                        >
                          <TrendingUp className="w-5 h-5 text-green-400" />
                        </motion.div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Navigation */}
        <motion.div className="flex justify-center mt-8" variants={itemVariants}>
          <Button
            onClick={() => router.push('/')}
            className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary hover:to-primary/70 text-primary-foreground font-semibold py-6 px-8"
          >
            <Home className="w-5 h-5 mr-2" />
            Back to Home
          </Button>
        </motion.div>
      </motion.div>
    </div>
  );
}
