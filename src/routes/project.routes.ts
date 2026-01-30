import { Router } from 'express';
import { createProject, getProjects, addMember, getProjectMembers } from '../controllers/project.controller';
import { createTask, getTasks } from '../controllers/task.controller';
import { authenticateToken } from '../middleware/auth.middleware';

const router = Router();

router.use(authenticateToken); // All routes protected

router.post('/', createProject);
router.get('/', getProjects);
// Member management
router.post('/:projectId/members', addMember);
router.get('/:projectId/members', getProjectMembers);

// Task routes nested under projects
router.post('/:projectId/tasks', createTask);
router.get('/:projectId/tasks', getTasks);

export default router;
