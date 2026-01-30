import { Router } from 'express';
import { updateTask } from '../controllers/task.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken);

router.patch('/:taskId', updateTask);

export default router;
