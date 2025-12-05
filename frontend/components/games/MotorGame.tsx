'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Target, CheckCircle2 } from 'lucide-react';

const targets = [
  { id: 1, color: 'bg-red-500', emoji: '🔴' },
  { id: 2, color: 'bg-blue-500', emoji: '🔵' },
  { id: 3, color: 'bg-green-500', emoji: '🟢' },
  { id: 4, color: 'bg-yellow-500', emoji: '🟡' },
  { id: 5, color: 'bg-purple-500', emoji: '🟣' },
  { id: 6, color: 'bg-orange-500', emoji: '🟠' }
];

export function MotorGame() {
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [targetColor, setTargetColor] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [correct, setCorrect] = useState<boolean | null>(null);

  const startRound = () => {
    const randomTarget = targets[Math.floor(Math.random() * targets.length)];
    setTargetColor(randomTarget.color);
    setSelectedColor(null);
    setCorrect(null);
  };

  const handleColorSelect = (color: string) => {
    if (selectedColor) return;
    
    setSelectedColor(color);
    const isCorrect = color === targetColor;
    setCorrect(isCorrect);
    
    if (isCorrect) {
      setScore(score + 1);
      setTimeout(() => {
        if (round < 5) {
          setRound(round + 1);
          startRound();
        }
      }, 1500);
    } else {
      setTimeout(() => {
        setSelectedColor(null);
        setCorrect(null);
      }, 1500);
    }
  };

  if (!targetColor) {
    startRound();
  }

  const target = targets.find(t => t.color === targetColor);

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-4xl font-bold mb-2 flex items-center justify-center gap-2">
          <Target className="w-8 h-8 text-red-500" />
          Color Match
        </h2>
        <div className="flex justify-center gap-4">
          <Badge className="text-lg px-4 py-2">Score: {score}</Badge>
          <Badge className="text-lg px-4 py-2">Round: {round}/5</Badge>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Match the target color</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <motion.div
              key={targetColor}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="text-9xl mb-4"
            >
              {target?.emoji}
            </motion.div>
            <p className="text-xl font-semibold">Find this color!</p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
        {targets.map((item) => {
          const isSelected = selectedColor === item.color;
          const isTarget = item.color === targetColor;
          const showResult = selectedColor !== null;

          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <Button
                className={`w-full h-32 text-6xl ${item.color} hover:opacity-90 ${
                  showResult && isSelected
                    ? correct
                      ? 'ring-4 ring-green-500'
                      : 'ring-4 ring-red-500'
                    : ''
                }`}
                onClick={() => handleColorSelect(item.color)}
                disabled={selectedColor !== null}
              >
                {item.emoji}
                {showResult && isSelected && correct && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute"
                  >
                    <CheckCircle2 className="w-8 h-8 text-white" />
                  </motion.div>
                )}
              </Button>
            </motion.div>
          );
        })}
      </div>

      {selectedColor && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-center"
        >
          {correct ? (
            <p className="text-green-600 text-2xl font-bold">Correct! 🎉</p>
          ) : (
            <p className="text-red-600 text-2xl font-bold">Try again!</p>
          )}
        </motion.div>
      )}

      {round > 5 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 text-center"
        >
          <Card className="bg-gradient-to-r from-red-400 to-red-600">
            <CardContent className="pt-6">
              <h3 className="text-3xl font-bold mb-2 text-white">Game Complete! 🎉</h3>
              <p className="text-xl text-white">Your score: {score}/5</p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

