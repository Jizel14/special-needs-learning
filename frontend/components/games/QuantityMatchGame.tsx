'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calculator, CheckCircle2, XCircle } from 'lucide-react';

const quantities = [
  { count: 3, items: ['🍎', '🍎', '🍎'] },
  { count: 5, items: ['⭐', '⭐', '⭐', '⭐', '⭐'] },
  { count: 4, items: ['🔵', '🔵', '🔵', '🔵'] },
  { count: 6, items: ['❤️', '❤️', '❤️', '❤️', '❤️', '❤️'] },
  { count: 2, items: ['🐱', '🐱'] },
  { count: 7, items: ['🌟', '🌟', '🌟', '🌟', '🌟', '🌟', '🌟'] },
  { count: 8, items: ['🎈', '🎈', '🎈', '🎈', '🎈', '🎈', '🎈', '🎈'] },
  { count: 1, items: ['🎁'] },
  { count: 9, items: ['🔴', '🔴', '🔴', '🔴', '🔴', '🔴', '🔴', '🔴', '🔴'] },
  { count: 10, items: ['⭐', '⭐', '⭐', '⭐', '⭐', '⭐', '⭐', '⭐', '⭐', '⭐'] }
];

export function QuantityMatchGame() {
  const [currentQuantityIndex, setCurrentQuantityIndex] = useState(0);
  const [selectedNumber, setSelectedNumber] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [correct, setCorrect] = useState<boolean | null>(null);

  const currentQuantity = quantities[currentQuantityIndex];
  const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const options = [currentQuantity.count, ...numbers.filter(n => n !== currentQuantity.count)]
    .sort(() => Math.random() - 0.5)
    .slice(0, 4);

  const handleNumberSelect = (number: number) => {
    if (selectedNumber !== null) return;
    
    setSelectedNumber(number);
    const isCorrect = number === currentQuantity.count;
    setCorrect(isCorrect);
    
    if (isCorrect) {
      setScore(score + 1);
      setTimeout(() => {
        if (round < 5) {
          setRound(round + 1);
          const nextIndex = (currentQuantityIndex + 1) % quantities.length;
          setCurrentQuantityIndex(nextIndex);
          setSelectedNumber(null);
          setCorrect(null);
        }
      }, 2000);
    } else {
      setTimeout(() => {
        setSelectedNumber(null);
        setCorrect(null);
      }, 2000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-4xl font-bold mb-2 flex items-center justify-center gap-2">
          <Calculator className="w-8 h-8 text-purple-500" />
          Quantity Match
        </h2>
        <div className="flex justify-center gap-4">
          <Badge className="text-lg px-4 py-2">Score: {score}/5</Badge>
          <Badge className="text-lg px-4 py-2">Round: {round}/5</Badge>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Count the items and select the number</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <motion.div
              key={currentQuantity.count}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="flex flex-wrap justify-center gap-4 p-8 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl mb-6 min-h-[200px] items-center"
            >
              {currentQuantity.items.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="text-6xl"
                >
                  {item}
                </motion.div>
              ))}
            </motion.div>
            <p className="text-xl font-semibold text-gray-700 dark:text-gray-300">
              How many items do you see?
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {options.map((number, index) => {
          const isSelected = selectedNumber === number;
          const isCorrect = number === currentQuantity.count;
          const showResult = selectedNumber !== null;

          return (
            <motion.div
              key={number}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                variant="outline"
                className={`w-full h-24 text-3xl font-bold ${
                  showResult && isSelected
                    ? isCorrect
                      ? 'bg-green-500 hover:bg-green-600 text-white border-green-600'
                      : 'bg-red-500 hover:bg-red-600 text-white border-red-600'
                    : showResult && isCorrect
                    ? 'bg-green-100 border-green-500'
                    : 'hover:bg-purple-50 dark:hover:bg-purple-900/20'
                }`}
                onClick={() => handleNumberSelect(number)}
                disabled={selectedNumber !== null}
              >
                {number}
                {showResult && isSelected && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-2 right-2"
                  >
                    {isCorrect ? (
                      <CheckCircle2 className="w-6 h-6 text-white" />
                    ) : (
                      <XCircle className="w-6 h-6 text-white" />
                    )}
                  </motion.div>
                )}
              </Button>
            </motion.div>
          );
        })}
      </div>

      {selectedNumber && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-center"
        >
          {correct ? (
            <p className="text-green-600 text-2xl font-bold">Excellent! 🎉</p>
          ) : (
            <p className="text-red-600 text-2xl font-bold">
              Try again! The correct answer is {currentQuantity.count}
            </p>
          )}
        </motion.div>
      )}

      {round > 5 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 text-center"
        >
          <Card className="bg-gradient-to-r from-purple-400 to-pink-400">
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

