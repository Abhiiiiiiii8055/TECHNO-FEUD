import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Difficulty, Question } from '@/types';

interface SettingsState {
    isSpecialMode: boolean;
    toggleSpecialMode: (active: boolean) => void;

    // Pointers to track index of questions used for each difficulty
    questionPointers: Record<Difficulty, number>;
    incrementPointer: (difficulty: Difficulty) => void;
    resetPointers: () => void;

    // Custom uploaded questions
    uploadedQuestions: Question[];
    setUploadedQuestions: (questions: Question[]) => void;
}

export const useSettingsStore = create<SettingsState>()(
    persist(
        (set) => ({
            isSpecialMode: false,
            toggleSpecialMode: (active) => set({ isSpecialMode: active }),

            questionPointers: {
                easy: 0,
                medium: 0,
                hard: 0,
                special: 0
            },

            incrementPointer: (difficulty) => set((state) => ({
                questionPointers: {
                    ...state.questionPointers,
                    [difficulty]: state.questionPointers[difficulty] + 1
                }
            })),

            resetPointers: () => set({
                questionPointers: {
                    easy: 0,
                    medium: 0,
                    hard: 0,
                    special: 0
                }
            }),

            uploadedQuestions: [],
            setUploadedQuestions: (questions) => set({ uploadedQuestions: questions })
        }),
        {
            name: 'settings-storage'
        }
    )
);
