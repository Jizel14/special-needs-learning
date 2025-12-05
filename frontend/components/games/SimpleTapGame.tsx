'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Gamepad2, Target, Trophy } from 'lucide-react';

const targets = [
  { id: 1, emoji: '🎯', color: 'bg-red-500' },
  { id: 2, emoji: '⭐', color: 'bg-yellow-500' },
  { id: 3, emoji: '🎈', color: 'bg-blue-500' },
  { id: 4, emoji: '🎁', color: 'bg-green-500' },
  { id: 5, emoji: '❤️', color: 'bg-pink-500' },
  { id: 6, emoji: '🌟', color: 'bg-purple-500' }
];

export function SimpleTapGame() {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [currentTarget, setCurrentTarget] = useState(targets[0]);
  const [gameActive, setGameActive] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [taps, setTaps] = useState(0);

  useEffect(() => {
    if (gameActive && timeLeft > 0) {
      const timer = setTimeout(() => {
        setTimeLeft(timeLeft - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && gameActive) {
      setGameActive(false);
      setGameOver(true);
    }
  }, [gameActive, timeLeft]);

  const startGame = () => {
    setGameActive(true);
    setTimeLeft(30);
    setScore(0);
    setTaps(0);
    setGameOver(false);
    generateNewTarget();
  };

  const generateNewTarget = () => {
    const randomTarget = targets[Math.floor(Math.random() * targets.length)];
    setCurrentTarget(randomTarget);
  };

  const handleTap = () => {
    if (!gameActive || gameOver) return;
    
    setScore(score + 1);
    setTaps(taps + 1);
    generateNewTarget();
  };

  const getScoreMessage = () => {
    if (score >= 25) return { text: 'Amazing! 🌟', color: 'text-purple-600' };
    if (score >= 15) return { text: 'Great job! 🎉', color: 'text-green-600' };
    if (score >= 10) return { text: 'Good work! 👍', color: 'text-blue-600' };
    return { text: 'Keep trying! 💪', color: 'text-orange-600' };
  };

  const scoreMessage = getScoreMessage();

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-4xl font-bold mb-2 flex items-center justify-center gap-2">
          <Gamepad2 className="w-8 h-8 text-red-500" />
          Simple Tap
        </h2>
        <div className="flex justify-center gap-4">
          <Badge className="text-lg px-4 py-2">Score: {score}</Badge>
          <Badge className="text-lg px-4 py-2">Time: {timeLeft}s</Badge>
        </div>
      </div>

      {!gameActive && !gameOver && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-center text-2xl">Ready to Play?</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-lg text-gray-600 dark:text-gray-400">
              Tap the target as many times as you can in 30 seconds!
            </p>
            <Button
              size="lg"
              onClick={startGame}
              className="text-xl px-12 py-8 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600"
            >
              <Target className="w-6 h-6 mr-2" />
              Start Game
            </Button>
          </CardContent>
        </Card>
      )}

      {gameActive && (
        <>
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-center text-2xl">Tap the Target!</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <motion.div
                  key={currentTarget.id}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 200 }}
                  className="mb-6"
                >
                  <Button
                    onClick={handleTap}
                    className={`${currentTarget.color} hover:opacity-90 text-white w-48 h-48 rounded-full text-8xl shadow-2xl`}
                  >
                    {currentTarget.emoji}
                  </Button>
                </motion.div>
                <p className="text-xl font-semibold text-gray-700 dark:text-gray-300">
                  Tap as fast as you can!
                </p>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {targets.map((target) => (
              <motion.div
                key={target.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  onClick={handleTap}
                  className={`${target.color} hover:opacity-90 text-white w-full h-32 text-5xl`}
                >
                  {target.emoji}
                </Button>
              </motion.div>
            ))}
          </div>
        </>
      )}

      {gameOver && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <Card className="bg-gradient-to-r from-red-400 to-red-600 mb-6">
            <CardContent className="pt-6">
              <Trophy className="w-16 h-16 mx-auto mb-4 text-white" />
              <h3 className="text-3xl font-bold mb-2 text-white">Game Over! 🎉</h3>
              <p className="text-2xl text-white mb-2">Final Score: {score}</p>
              <p className={`text-xl font-bold ${scoreMessage.color}`}>
                {scoreMessage.text}
              </p>
            </CardContent>
          </Card>
          <Button
            size="lg"
            onClick={startGame}
            className="text-xl px-12 py-8 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600"
          >
            Play Again
          </Button>
        </motion.div>
      )}
    </div>
  );
}

