import { Question } from '@/types';
import { easyQuestionsData } from './questions/easy';
import { mediumQuestionsData } from './questions/medium';
import { hardQuestionsData } from './questions/hard';

// Helper to add IDs and difficulty
const mapToQuestion = (data: any[], difficulty: 'easy' | 'medium' | 'hard' | 'special', prefix: string): Question[] => {
    return data.map((q, index) => ({
        id: `${prefix}${index + 1}`,
        question: q.question, // data has 'question'
        options: q.options,
        difficulty: difficulty,
    }));
};

export const easyQuestions: Question[] = mapToQuestion(easyQuestionsData, 'easy', 'e');
export const mediumQuestions: Question[] = mapToQuestion(mediumQuestionsData, 'medium', 'm');
export const hardQuestions: Question[] = mapToQuestion(hardQuestionsData, 'hard', 'h');

// Special questions can stay or be moved to a file too. For now I will mock them similarly.
export const specialQuestions: Question[] = [
    {
        id: 's1',
        question: 'Name a superhero who wears a cape.',
        options: [
            { id: 1, optionAnswer: 'Superman', point: 45, isDouble: true },
            { id: 2, optionAnswer: 'Batman', point: 35, isDouble: true },
            { id: 3, optionAnswer: 'Thor', point: 10, isDouble: true },
            { id: 4, optionAnswer: 'Dr. Strange', point: 5, isDouble: true },
        ],
        difficulty: 'special',
    },
    {
        id: 's2',
        question: 'Name a popular board game.',
        options: [
            { id: 1, optionAnswer: 'Monopoly', point: 50, isDouble: true },
            { id: 2, optionAnswer: 'Scrabble', point: 25, isDouble: true },
            { id: 3, optionAnswer: 'Chess', point: 15, isDouble: true },
            { id: 4, optionAnswer: 'Clue', point: 10, isDouble: true },
        ],
        difficulty: 'special',
    },
    {
        id: 's3',
        question: 'Name something you bring to the beach.',
        options: [
            { id: 1, optionAnswer: 'Towel', point: 40, isDouble: true },
            { id: 2, optionAnswer: 'Sunscreen', point: 30, isDouble: true },
            { id: 3, optionAnswer: 'Umbrella', point: 20, isDouble: true },
            { id: 4, optionAnswer: 'Cooler', point: 10, isDouble: true },
        ],
        difficulty: 'special',
    },
    {
        id: 's4',
        question: 'Name the 6 most populated continents (excluding Antarctica).',
        options: [
            { id: 1, optionAnswer: 'Asia', point: 40, isDouble: true },
            { id: 2, optionAnswer: 'Africa', point: 30, isDouble: true },
            { id: 3, optionAnswer: 'Europe', point: 20, isDouble: true },
            { id: 4, optionAnswer: 'North America', point: 15, isDouble: true },
            { id: 5, optionAnswer: 'South America', point: 10, isDouble: true },
            { id: 6, optionAnswer: 'Australia/Oceania', point: 5, isDouble: true },
        ],
        difficulty: 'special',
    },
];
