import express from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getProfile,
  updateProfile,
  changePassword,
  getSettings,
  updateSettings,
  getCurrency
} from '../controllers/userController.js';

const router = express.Router();

// Public routes
router.get('/profile/:username', getProfile);

// Protected routes
router.put('/profile', authenticate, updateProfile);
router.post('/change-password', authenticate, changePassword);
router.get('/settings', authenticate, getSettings);
router.put('/settings', authenticate, updateSettings);
router.get('/currency', authenticate, getCurrency);

export default router;
