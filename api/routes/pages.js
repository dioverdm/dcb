import express from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import {
  getPages,
  getPage,
  createPage,
  updatePage,
  deletePage
} from '../controllers/pagesController.js';

const router = express.Router();

// Public routes
router.get('/', getPages);
router.get('/:slug', getPage);

// Admin routes
router.post('/', authenticate, requireAdmin, createPage);
router.put('/:id', authenticate, requireAdmin, updatePage);
router.delete('/:id', authenticate, requireAdmin, deletePage);

export default router;
