'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calculator } from 'lucide-react';

export function MathGame() {
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [correct, setCorrect] = useState<boolean | null>(null);

  const generateQuestion = () => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const answer = num1 + num2;
    const wrongAnswers = [
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2
    ].filter(a => a > 0 && a !== answer);
    
    const options = [answer, ...wrongAnswers.slice(0, 3)].sort(() => Math.random() - 0.5);
    return { num1, num2, answer, options };
  };

  const [question, setQuestion] = useState(generateQuestion());

  const handleAnswer = (answer: number) => {
    setSelectedAnswer(answer);
    const isCorrect = answer === question.answer;
    setCorrect(isCorrect);
    
    if (isCorrect) {
      setScore(score + 1);
      setTimeout(() => {
        setRound(round + 1);
        setQuestion(generateQuestion());
        setSelectedAnswer(null);
        setCorrect(null);
      }, 1500);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-4xl font-bold mb-2 flex items-center justify-center gap-2">
          <Calculator className="w-8 h-8 text-purple-500" />
          Number Recognition
        </h2>
        <div className="flex justify-center gap-4">
          <Badge className="text-lg px-4 py-2">Score: {score}</Badge>
          <Badge className="text-lg px-4 py-2">Round: {round}</Badge>
        </div>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="text-center">
            <motion.div
              key={question.num1 + question.num2}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="text-8xl font-bold mb-8 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent"
            >
              {question.num1} + {question.num2} = ?
            </motion.div>
            <p className="text-xl font-semibold mb-4">
              What is the answer?
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-4">
        {question.options.map((option, index) => (
          <motion.div
            key={index}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant={selectedAnswer === option ? (correct ? 'default' : 'destructive') : 'outline'}
              className={`w-full h-20 text-2xl font-bold ${
                selectedAnswer === option && correct
                  ? 'bg-green-500 hover:bg-green-600'
                  : selectedAnswer === option && !correct
                  ? 'bg-red-500 hover:bg-red-600'
                  : ''
              }`}
              onClick={() => handleAnswer(option)}
              disabled={selectedAnswer !== null}
            >
              {option}
            </Button>
          </motion.div>
        ))}
      </div>

      {selectedAnswer && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-center"
        >
          {correct ? (
            <p className="text-green-600 text-2xl font-bold">Correct! 🎉</p>
          ) : (
            <p className="text-red-600 text-2xl font-bold">
              Try again! The correct answer is {question.answer}
            </p>
          )}
        </motion.div>
      )}
    </div>
  );
}

