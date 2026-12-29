import { Router } from 'express';
import {
  handleClearProjects,
  handleCreateProject,
  handleDeleteProject,
  handleGetProject,
  handleListProjects,
  handleUpdateProject,
} from '../controllers/projectController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.use(requireAuth);

router.get('/', handleListProjects);
router.post('/', handleCreateProject);
router.delete('/', handleClearProjects);
router.get('/:id', handleGetProject);
router.put('/:id', handleUpdateProject);
router.delete('/:id', handleDeleteProject);

export default router;
