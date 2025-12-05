import express from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

// Get games by condition
router.get('/:condition', authenticate, async (req: AuthRequest, res) => {
  try {
    const { condition } = req.params;
    // This would typically fetch from a database
    // For now, return mock data
    const games = {
      tsa: [
        { id: '1', name: 'Emotion Recognition', type: 'visual', difficulty: 'easy', component: 'emotion' },
        { id: '2', name: 'Social Understanding', type: 'interactive', difficulty: 'medium', component: 'tsa' }
      ],
      dyslexia: [
        { id: '3', name: 'Syllable Match', type: 'reading', difficulty: 'easy', component: 'reading' },
        { id: '4', name: 'Phoneme Practice', type: 'reading', difficulty: 'medium', component: 'phoneme' }
      ],
      dyscalculia: [
        { id: '5', name: 'Number Recognition', type: 'math', difficulty: 'easy', component: 'math' },
        { id: '6', name: 'Quantity Match', type: 'math', difficulty: 'medium', component: 'quantity' }
      ],
      hearing: [
        { id: '7', name: 'Listen & Match', type: 'visual', difficulty: 'easy', component: 'hearing' },
        { id: '8', name: 'Visual Story', type: 'interactive', difficulty: 'medium', component: 'visual-story' }
      ],
      motor: [
        { id: '9', name: 'Color Match', type: 'motor', difficulty: 'easy', component: 'motor' },
        { id: '10', name: 'Simple Tap', type: 'motor', difficulty: 'medium', component: 'simple-tap' }
      ]
    };

    res.json(games[condition as keyof typeof games] || []);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

