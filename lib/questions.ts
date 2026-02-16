import { Question } from './types';

export const QUESTIONS: Question[] = [
  {
    id: '1',
    text: 'What is the capital of France?',
    options: ['London', 'Paris', 'Berlin', 'Madrid'],
    correctOption: 1,
    difficulty: 'easy',
    points: 10,
    timeLimit: 30,
    category: 'Geography',
  },
  {
    id: '2',
    text: 'Which planet is known as the Red Planet?',
    options: ['Venus', 'Mars', 'Jupiter', 'Saturn'],
    correctOption: 1,
    difficulty: 'easy',
    points: 10,
    timeLimit: 30,
    category: 'Science',
  },
  {
    id: '3',
    text: 'What is the largest ocean on Earth?',
    options: ['Atlantic Ocean', 'Indian Ocean', 'Pacific Ocean', 'Arctic Ocean'],
    correctOption: 2,
    difficulty: 'easy',
    points: 10,
    timeLimit: 30,
    category: 'Geography',
  },
  {
    id: '4',
    text: 'Who wrote Romeo and Juliet?',
    options: ['Jane Austen', 'William Shakespeare', 'Charles Dickens', 'Mark Twain'],
    correctOption: 1,
    difficulty: 'easy',
    points: 10,
    timeLimit: 30,
    category: 'Literature',
  },
  {
    id: '5',
    text: 'What is the chemical symbol for gold?',
    options: ['Go', 'Gd', 'Au', 'Ag'],
    correctOption: 2,
    difficulty: 'medium',
    points: 15,
    timeLimit: 30,
    category: 'Chemistry',
  },
  {
    id: '6',
    text: 'Which country has the most population?',
    options: ['India', 'China', 'United States', 'Indonesia'],
    correctOption: 0,
    difficulty: 'medium',
    points: 15,
    timeLimit: 30,
    category: 'Geography',
  },
  {
    id: '7',
    text: 'What is the smallest unit of life?',
    options: ['Atom', 'Cell', 'Molecule', 'Organ'],
    correctOption: 1,
    difficulty: 'easy',
    points: 10,
    timeLimit: 30,
    category: 'Biology',
  },
  {
    id: '8',
    text: 'Who invented the telephone?',
    options: ['Nikola Tesla', 'Alexander Graham Bell', 'Thomas Edison', 'Benjamin Franklin'],
    correctOption: 1,
    difficulty: 'easy',
    points: 10,
    timeLimit: 30,
    category: 'History',
  },
  {
    id: '9',
    text: 'What is the speed of light?',
    options: ['300,000 km/s', '150,000 km/s', '450,000 km/s', '600,000 km/s'],
    correctOption: 0,
    difficulty: 'medium',
    points: 15,
    timeLimit: 30,
    category: 'Physics',
  },
  {
    id: '10',
    text: 'Which is the longest river in the world?',
    options: ['Amazon River', 'Nile River', 'Yangtze River', 'Mississippi River'],
    correctOption: 1,
    difficulty: 'medium',
    points: 15,
    timeLimit: 30,
    category: 'Geography',
  },
];

export function getRandomQuestions(count: number): Question[] {
  const shuffled = [...QUESTIONS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function getQuestionById(id: string): Question | undefined {
  return QUESTIONS.find((q) => q.id === id);
}
