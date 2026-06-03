import { Router } from 'express';
import { solveLP } from '../controllers/solver.controller.js';

const router = Router();

router.post('/solve', solveLP);

export default router;
