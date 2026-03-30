import { Router, Response } from 'express';
import { signup, login } from '../controllers/authController';
import User from '../models/User';
import { auth, AuthRequest } from '../middleware/authMiddleware';

const router = Router();

router.post('/signup', signup);
router.post('/register', signup); // alias for frontend compatibility
router.post('/login', login);

// Returns full user profile from token (used by frontend on app load)
router.get('/me', auth, async (req: AuthRequest, res: Response) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

import bcrypt from 'bcryptjs';

// Update profile details
router.put('/profile', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { username, persona, income, password } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (username) user.username = username;
    if (persona) user.persona = persona;
    if (income !== undefined) user.budget.income = income;
    
    if (password) {
      const salt = await bcrypt.genSalt(10);
      user.password = await bcrypt.hash(password, salt);
    }
    
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error updating profile' });
  }
});

// Complete Level 1
router.post('/level1/complete', auth, async (req: AuthRequest, res: Response) => {
  try {
    const { score, status, decisions } = req.body;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.level1Result = { score, status, decisions };
    if (user.level === 1) {
      user.level = 2; // Unlock dashboard
    }
    
    await user.save();
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: 'Server error completing level 1' });
  }
});

export default router;
