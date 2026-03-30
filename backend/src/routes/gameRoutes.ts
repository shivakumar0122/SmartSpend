import { Router } from 'express';
import {
  getPersona,
  setBudget,
  getScenario,
  processDecision,
  getProgress,
  getMonthSummary,
  startNewMonth,
  updateScoreManually,
  getAdvisorAnalysis,
  handleChat,
  completeGame
} from '../controllers/gameController';
import { auth } from '../middleware/authMiddleware';

const router = Router();

router.get('/persona', auth, getPersona);
router.post('/budget', auth, setBudget);
router.post('/setup', auth, setBudget);          // Frontend backward compat
router.get('/scenario', auth, getScenario);
router.post('/decision', auth, processDecision);
router.post('/event', auth, processDecision);    // Frontend backward compat
router.get('/progress', auth, getProgress);
router.get('/summary', auth, getMonthSummary);
router.post('/newmonth', auth, startNewMonth);
router.post('/score', auth, updateScoreManually);
router.get('/advisor', auth, getAdvisorAnalysis);
router.post('/chat', auth, handleChat);
router.post('/complete', auth, completeGame);

export default router;
