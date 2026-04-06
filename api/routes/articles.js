import express from 'express';
import { authenticate, requireAdmin } from '../middleware/auth.js';
import {
  getArticles,
  getArticle,
  createArticle,
  updateArticle,
  deleteArticle,
  likeArticle
} from '../controllers/articlesController.js';

const router = express.Router();

// Public routes
router.get('/', getArticles);
router.get('/:slug', getArticle);
router.post('/:id/like', likeArticle);

// Admin routes
router.post('/', authenticate, requireAdmin, createArticle);
router.put('/:id', authenticate, requireAdmin, updateArticle);
router.delete('/:id', authenticate, requireAdmin, deleteArticle);

export default router;
