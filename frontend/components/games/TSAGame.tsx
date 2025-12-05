'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, CheckCircle2, XCircle } from 'lucide-react';

const socialScenarios = [
  {
    id: 1,
    situation: "Someone is smiling at you",
    question: "How do you think they feel?",
    correct: "happy",
    options: [
      { emotion: "happy", emoji: "😊", label: "Happy" },
      { emotion: "sad", emoji: "😢", label: "Sad" },
      { emotion: "angry", emoji: "😠", label: "Angry" },
      { emotion: "surprised", emoji: "😲", label: "Surprised" }
    ]
  },
  {
    id: 2,
    situation: "Someone is crying",
    question: "How do you think they feel?",
    correct: "sad",
    options: [
      { emotion: "happy", emoji: "😊", label: "Happy" },
      { emotion: "sad", emoji: "😢", label: "Sad" },
      { emotion: "angry", emoji: "😠", label: "Angry" },
      { emotion: "calm", emoji: "😌", label: "Calm" }
    ]
  },
  {
    id: 3,
    situation: "Someone is frowning and crossing their arms",
    question: "How do you think they feel?",
    correct: "angry",
    options: [
      { emotion: "happy", emoji: "😊", label: "Happy" },
      { emotion: "sad", emoji: "😢", label: "Sad" },
      { emotion: "angry", emoji: "😠", label: "Angry" },
      { emotion: "surprised", emoji: "😲", label: "Surprised" }
    ]
  },
  {
    id: 4,
    situation: "Someone's eyes are wide open and mouth is open",
    question: "How do you think they feel?",
    correct: "surprised",
    options: [
      { emotion: "surprised", emoji: "😲", label: "Surprised" },
      { emotion: "sad", emoji: "😢", label: "Sad" },
      { emotion: "calm", emoji: "😌", label: "Calm" },
      { emotion: "happy", emoji: "😊", label: "Happy" }
    ]
  },
  {
    id: 5,
    situation: "Someone is taking deep breaths and looks relaxed",
    question: "How do you think they feel?",
    correct: "calm",
    options: [
      { emotion: "angry", emoji: "😠", label: "Angry" },
      { emotion: "sad", emoji: "😢", label: "Sad" },
      { emotion: "calm", emoji: "😌", label: "Calm" },
      { emotion: "surprised", emoji: "😲", label: "Surprised" }
    ]
  }
];

export function TSAGame() {
  const [currentScenarioIndex, setCurrentScenarioIndex] = useState(0);
  const [selectedEmotion, setSelectedEmotion] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);

  const currentScenario = socialScenarios[currentScenarioIndex];

  const handleEmotionSelect = (emotion: string) => {
    if (selectedEmotion) return;
    
    setSelectedEmotion(emotion);
    const isCorrect = emotion === currentScenario.correct;
    
    if (isCorrect) {
      setScore(score + 1);
      setTimeout(() => {
        if (round < 5) {
          setRound(round + 1);
          setCurrentScenarioIndex((currentScenarioIndex + 1) % socialScenarios.length);
          setSelectedEmotion(null);
        }
      }, 2000);
    } else {
      setTimeout(() => {
        setSelectedEmotion(null);
      }, 2000);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-4xl font-bold mb-2 flex items-center justify-center gap-2">
          <Heart className="w-8 h-8 text-blue-500" />
          Social Understanding
        </h2>
        <div className="flex justify-center gap-4">
          <Badge className="text-lg px-4 py-2">Score: {score}/5</Badge>
          <Badge className="text-lg px-4 py-2">Round: {round}/5</Badge>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-center text-2xl">Read the situation</CardTitle>
        </CardHeader>
        <CardContent>
          <motion.div
            key={currentScenario.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center space-y-4"
          >
            <p className="text-3xl font-bold text-blue-600">{currentScenario.situation}</p>
            <p className="text-xl text-gray-600">{currentScenario.question}</p>
          </motion.div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {currentScenario.options.map((option, index) => {
          const isSelected = selectedEmotion === option.emotion;
          const isCorrect = option.emotion === currentScenario.correct;
          const showResult = selectedEmotion !== null;

          return (
            <motion.div
              key={option.emotion}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                variant="outline"
                className={`w-full h-32 flex flex-col items-center justify-center gap-2 text-lg ${
                  showResult && isSelected
                    ? isCorrect
                      ? 'bg-green-500 hover:bg-green-600 text-white border-green-600'
                      : 'bg-red-500 hover:bg-red-600 text-white border-red-600'
                    : showResult && isCorrect
                    ? 'bg-green-100 border-green-500'
                    : 'hover:bg-gray-100'
                }`}
                onClick={() => handleEmotionSelect(option.emotion)}
                disabled={selectedEmotion !== null}
              >
                <span className="text-5xl">{option.emoji}</span>
                <span className="text-sm font-semibold">{option.label}</span>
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

      {selectedEmotion && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-center"
        >
          {selectedEmotion === currentScenario.correct ? (
            <p className="text-green-600 text-2xl font-bold">Great job! 🎉</p>
          ) : (
            <p className="text-red-600 text-2xl font-bold">
              Try again! The correct answer is {currentScenario.options.find(o => o.emotion === currentScenario.correct)?.label}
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
          <Card className="bg-gradient-to-r from-blue-400 to-cyan-400">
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

