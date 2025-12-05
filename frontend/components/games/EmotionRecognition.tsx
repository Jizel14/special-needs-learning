'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

const emotions = [
  { id: 'happy', label: 'Happy', emoji: '😊', color: 'bg-yellow-400' },
  { id: 'sad', label: 'Sad', emoji: '😢', color: 'bg-blue-400' },
  { id: 'angry', label: 'Angry', emoji: '😠', color: 'bg-red-400' },
  { id: 'surprised', label: 'Surprised', emoji: '😲', color: 'bg-purple-400' },
  { id: 'scared', label: 'Scared', emoji: '😨', color: 'bg-orange-400' },
  { id: 'calm', label: 'Calm', emoji: '😌', color: 'bg-green-400' }
];

export function EmotionRecognitionGame() {
  const [currentEmotion, setCurrentEmotion] = useState(emotions[0]);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);

  const handleSelect = (emotionId: string) => {
    setSelected(emotionId);
    if (emotionId === currentEmotion.id) {
      setScore(score + 1);
      setTimeout(() => {
        nextRound();
      }, 1000);
    }
  };

  const nextRound = () => {
    const nextIndex = Math.floor(Math.random() * emotions.length);
    setCurrentEmotion(emotions[nextIndex]);
    setSelected(null);
    setRound(round + 1);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold mb-2">Emotion Recognition</h2>
        <div className="flex justify-center gap-4">
          <Badge>Score: {score}</Badge>
          <Badge>Round: {round}</Badge>
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="text-center">
            <motion.div
              key={currentEmotion.id}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className={`w-32 h-32 mx-auto rounded-full ${currentEmotion.color} flex items-center justify-center text-6xl mb-4`}
            >
              {currentEmotion.emoji}
            </motion.div>
            <p className="text-xl font-semibold mb-4">
              What emotion is this?
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {emotions.map((emotion) => (
          <motion.div
            key={emotion.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant={selected === emotion.id ? 'default' : 'outline'}
              className={`w-full h-20 text-lg ${
                selected === emotion.id && emotion.id === currentEmotion.id
                  ? 'bg-green-500'
                  : selected === emotion.id && emotion.id !== currentEmotion.id
                  ? 'bg-red-500'
                  : ''
              }`}
              onClick={() => handleSelect(emotion.id)}
              disabled={!!selected}
            >
              {emotion.label}
            </Button>
          </motion.div>
        ))}
      </div>

      {selected && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-center"
        >
          {selected === currentEmotion.id ? (
            <p className="text-green-600 text-xl font-bold">Correct! 🎉</p>
          ) : (
            <p className="text-red-600 text-xl font-bold">
              Try again! The correct answer is {currentEmotion.label}
            </p>
          )}
        </motion.div>
      )}
    </div>
  );
}

