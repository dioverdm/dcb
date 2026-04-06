import express from 'express';
import {
  getStats,
  getOnlineUsers,
  getTopCredits,
  getTopDiamonds,
  getTopAchievements,
  getStaff,
  getRanks,
  getHotelSettings
} from '../controllers/publicController.js';

const router = express.Router();

router.get('/stats', getStats);
router.get('/online', getOnlineUsers);
router.get('/rankings/credits', getTopCredits);
router.get('/rankings/diamonds', getTopDiamonds);
router.get('/rankings/achievements', getTopAchievements);
router.get('/staff', getStaff);
router.get('/ranks', getRanks);
router.get('/settings', getHotelSettings);

export default router;
