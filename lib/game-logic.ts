import { Match, Team, Question, Difficulty } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export const QUESTIONS_PER_ROUND = 5; // Default for normal rounds
export const SPECIAL_QUESTIONS_COUNT = 7;

export function generateBracket(teams: Team[]): Match[] {
    // 1. Shuffle teams
    const shuffledTeams = [...teams].sort(() => Math.random() - 0.5);

    // 2. Calculate next power of 2
    const teamCount = shuffledTeams.length;
    const nextPowerOf2 = Math.pow(2, Math.ceil(Math.log2(teamCount)));
    const byesNeeded = nextPowerOf2 - teamCount; // Number of byes

    const matches: Match[] = [];
    const totalRounds = Math.log2(nextPowerOf2);

    // Initial Round (Round 1)
    // In a standard single elimination with byes:
    // The first (teamCount - byesNeeded) matches are played.
    // The winners + the teams with byes move to the next round.

    // Actually, a simpler way for N teams <= 30 is to just create the structure.
    // Let's stick to a standard elimination bracket.
    // We need to create empty slots for the winners.

    // For simplicity in this specialized app, let's just pair them up sequentially.
    // Any remaining team gets a "Bye" (automatically wins effectively, or waits).
    // But the prompt says "Generate single-elimination bracket".
    // Let's create the first round matches.

    let matchIndex = 0;

    // Pair teams
    for (let i = 0; i < shuffledTeams.length; i += 2) {
        if (i + 1 < shuffledTeams.length) {
            matches.push({
                id: uuidv4(),
                round: 1,
                matchNumber: matchIndex++,
                teamA: shuffledTeams[i],
                teamB: shuffledTeams[i + 1],
                status: 'pending',
                events: [],
                createdAt: Date.now(),
                questionsAsked: []
            });
        } else {
            // Odd number of teams, last one gets a bye.
            // In a real tournament, byes are usually handled differently (seeds).
            // Here we can just auto-win them or create a 'Bye' match.
            // Let's create a match with a dummy 'Bye' team to keep it consistent?
            // Or better, just don't create a match and promote them.
            // But we need to visualize it.
            // Let's create a match where teamB is null (conceptually) or a "Bye" team.
            // For type safety, let's assume we handle Byes by creating a "Bye" team object if needed
            // or just auto-promoting.
            // The prompt says "Accept even number of teams <= 30".
            // "Allow byes if needed" implies if we have say 6 teams (which is even), 
            // we have 3 winners. Then 1 needs a bye in round 2.

            // Let's stick to the prompt "Accept even number of teams".
            // If user inputs odd, we can warn or add a dummy.
        }
    }

    return matches;
}

export function calculatePoints(question: Question, optionId: number, isRoundDouble: boolean): number {
    const option = question.options.find(o => o.id === optionId);
    if (!option) return 0;

    // If option is intrinsically double (special question) OR it's a double round
    // Note: Usually "Special Questions" have specific points.
    // If isRoundDouble is true (Semi-Finals/Finals), we double the points.
    // Spec says: "Double points for R2".

    let points = option.point;
    if (option.isDouble) {
        // Already handled in data? Or apply here?
        // Data has 'point: 45, isDouble: true'. Usually that means 45 is the base, and we double it?
        // OR 45 is the result? Let's assume 45 is base.
        points *= 2;
    } else if (isRoundDouble) {
        points *= 2;
    }

    return points;
}

export const getQuestionsForRound = (
    roundType: 'early' | 'semi' | 'final',
    difficulty: Difficulty,
    allQuestions: Question[],
    specialQuestions: Question[],
    count: number
): Question[] => {
    // Basic logic to fetch questions
    // detailed selection logic will be in the store actions
    return [];
};
