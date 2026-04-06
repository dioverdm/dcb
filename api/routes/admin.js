import express from 'express';
import { authenticate, requireAdmin, requireModerator } from '../middleware/auth.js';
import {
  getSettings,
  updateSetting,
  getUsers,
  getUser,
  updateUser,
  deleteUser,
  banUser,
  unbanUser,
  getBans,
  getStats,
  getLogs
} from '../controllers/adminController.js';

const router = express.Router();

// All admin routes require authentication
router.use(authenticate);

// Settings (Admin only)
router.get('/settings', requireAdmin, getSettings);
router.put('/settings', requireAdmin, updateSetting);

// User management (Admin only)
router.get('/users', requireAdmin, getUsers);
router.get('/users/:id', requireAdmin, getUser);
router.put('/users/:id', requireAdmin, updateUser);
router.delete('/users/:id', requireAdmin, deleteUser);

// Ban management (Moderator+)
router.post('/bans', requireModerator, banUser);
router.delete('/bans/:userId', requireModerator, unbanUser);
router.get('/bans', requireModerator, getBans);

// Statistics (Admin only)
router.get('/stats', requireAdmin, getStats);

// Logs (Admin only)
router.get('/logs', requireAdmin, getLogs);

export default router;
