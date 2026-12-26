import { checkGoal, goalIdeas } from './goals';
import { small } from './kit/small';

/** Two questions for the AI. Nothing anyone types is kept. */
export default small('smart-goals', { 'analyze-goal': checkGoal, 'generate-goals': goalIdeas });
