'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Question } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  timeRemaining: number;
  onAnswerSelect: (optionIndex: number, timeToAnswer: number) => void;
  disabled?: boolean;
}

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  timeRemaining,
  onAnswerSelect,
  disabled = false,
}: QuestionCardProps) {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [answerTime, setAnswerTime] = useState(0);
  const startTimeRef = React.useRef<number>(Date.now());

  const handleSelectOption = (index: number) => {
    if (disabled || selectedOption !== null) return;

    const timeToAnswer = Date.now() - startTimeRef.current;
    setSelectedOption(index);
    setAnswerTime(timeToAnswer);
    setShowFeedback(true);

    setTimeout(() => {
      onAnswerSelect(index, timeToAnswer);
    }, 1000);
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'bg-green-500/20 text-green-300 border-green-500/30';
      case 'medium':
        return 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30';
      case 'hard':
        return 'bg-red-500/20 text-red-300 border-red-500/30';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const isAnswerCorrect = selectedOption === question.correctOption;

  return (
    <div className="w-full">
      {/* Question Header */}
      <motion.div
        className="mb-6"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-muted-foreground">
              Question {questionNumber} of {totalQuestions}
            </p>
            <div className="w-64 h-2 bg-background/50 rounded-full overflow-hidden mt-2">
              <motion.div
                className="h-full bg-gradient-to-r from-primary to-secondary"
                initial={{ width: '0%' }}
                animate={{ width: `${((questionNumber - 1) / totalQuestions) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
          <div className="text-right">
            <motion.div
              className={`text-3xl font-bold font-mono ${
                timeRemaining > 10
                  ? 'text-primary'
                  : timeRemaining > 5
                  ? 'text-yellow-400'
                  : 'text-red-400'
              }`}
              key={timeRemaining}
              initial={{ scale: 1.2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.2 }}
            >
              {timeRemaining}s
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Question Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        <Card className="bg-card/80 border-primary/20 backdrop-blur-sm mb-8">
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <CardTitle className="text-2xl text-balance flex-1">
                {question.text}
              </CardTitle>
              <motion.div
                className={`px-3 py-1 rounded-full border text-xs font-semibold whitespace-nowrap ${getDifficultyColor(
                  question.difficulty
                )}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                {question.difficulty.toUpperCase()}
              </motion.div>
            </div>
            <CardDescription>
              Correct answer: <span className="font-semibold text-primary">{question.points} points</span>
            </CardDescription>
          </CardHeader>
        </Card>
      </motion.div>

      {/* Options */}
      <motion.div
        className="grid grid-cols-1 gap-3 mb-6"
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.1,
            },
          },
        }}
        initial="hidden"
        animate="visible"
      >
        <AnimatePresence>
          {question.options.map((option, index) => {
            const isSelected = selectedOption === index;
            const isCorrectOption = index === question.correctOption;
            let buttonState = 'default';

            if (showFeedback) {
              if (isSelected) {
                buttonState = isCorrectOption ? 'correct' : 'incorrect';
              } else if (isCorrectOption) {
                buttonState = 'show-correct';
              }
            }

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                exit={{ opacity: 0 }}
              >
                <Button
                  onClick={() => handleSelectOption(index)}
                  disabled={disabled || showFeedback}
                  className={`w-full justify-start p-6 h-auto text-base font-medium transition-all ${
                    buttonState === 'default'
                      ? 'bg-card/60 border-2 border-border/50 hover:border-primary/50 text-foreground hover:bg-primary/10'
                      : buttonState === 'correct'
                      ? 'bg-green-500/20 border-2 border-green-500 text-green-200 hover:bg-green-500/30'
                      : buttonState === 'incorrect'
                      ? 'bg-red-500/20 border-2 border-red-500 text-red-200 hover:bg-red-500/30'
                      : 'bg-green-500/10 border-2 border-green-500/50 text-green-200'
                  }`}
                  variant={isSelected ? 'default' : 'outline'}
                >
                  <div className="flex items-center gap-3 w-full">
                    <span>{String.fromCharCode(65 + index)}.</span>
                    <span className="flex-1 text-left">{option}</span>
                    {showFeedback && isSelected && (
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 200 }}
                      >
                        {isCorrectOption ? (
                          <Check className="w-5 h-5 text-green-400" />
                        ) : (
                          <X className="w-5 h-5 text-red-400" />
                        )}
                      </motion.div>
                    )}
                    {showFeedback && !isSelected && isCorrectOption && (
                      <motion.div
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        transition={{ type: 'spring', stiffness: 200 }}
                      >
                        <Check className="w-5 h-5 text-green-400" />
                      </motion.div>
                    )}
                  </div>
                </Button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>

      {/* Feedback Message */}
      <AnimatePresence>
        {showFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-lg text-center font-semibold ${
              isAnswerCorrect
                ? 'bg-green-500/20 text-green-200 border border-green-500/50'
                : 'bg-red-500/20 text-red-200 border border-red-500/50'
            }`}
          >
            {isAnswerCorrect ? (
              <div>
                <Check className="w-5 h-5 inline mr-2" />
                Correct! +{question.points} points
              </div>
            ) : (
              <div>
                <X className="w-5 h-5 inline mr-2" />
                Incorrect. Better luck next time!
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
