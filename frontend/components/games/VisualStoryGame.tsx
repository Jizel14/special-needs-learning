'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Eye, CheckCircle2, ArrowRight } from 'lucide-react';

const stories = [
  {
    id: 1,
    title: 'A Day at the Park',
    panels: [
      { id: 1, image: '🏠', text: 'Leaving home', order: 1 },
      { id: 2, image: '🚶', text: 'Walking to park', order: 2 },
      { id: 3, image: '🌳', text: 'Arriving at park', order: 3 },
      { id: 4, image: '🎈', text: 'Playing at park', order: 4 },
      { id: 5, image: '🏠', text: 'Going back home', order: 5 }
    ]
  },
  {
    id: 2,
    title: 'Making Breakfast',
    panels: [
      { id: 1, image: '🌅', text: 'Waking up', order: 1 },
      { id: 2, image: '🍳', text: 'Cooking eggs', order: 2 },
      { id: 3, image: '🍞', text: 'Toasting bread', order: 3 },
      { id: 4, image: '🍽️', text: 'Setting table', order: 4 },
      { id: 5, image: '😊', text: 'Eating breakfast', order: 5 }
    ]
  },
  {
    id: 3,
    title: 'Planting a Seed',
    panels: [
      { id: 1, image: '🌱', text: 'Getting a seed', order: 1 },
      { id: 2, image: '🪴', text: 'Putting in pot', order: 2 },
      { id: 3, image: '💧', text: 'Watering it', order: 3 },
      { id: 4, image: '☀️', text: 'Placing in sun', order: 4 },
      { id: 5, image: '🌿', text: 'Watching it grow', order: 5 }
    ]
  },
  {
    id: 4,
    title: 'Building a Sandcastle',
    panels: [
      { id: 1, image: '🏖️', text: 'Going to beach', order: 1 },
      { id: 2, image: '🪣', text: 'Getting bucket', order: 2 },
      { id: 3, image: '🏰', text: 'Building castle', order: 3 },
      { id: 4, image: '🎨', text: 'Decorating it', order: 4 },
      { id: 5, image: '📸', text: 'Taking photo', order: 5 }
    ]
  },
  {
    id: 5,
    title: 'A Rainy Day',
    panels: [
      { id: 1, image: '☁️', text: 'Clouds appearing', order: 1 },
      { id: 2, image: '🌧️', text: 'Starting to rain', order: 2 },
      { id: 3, image: '☂️', text: 'Opening umbrella', order: 3 },
      { id: 4, image: '🌈', text: 'Rainbow appears', order: 4 },
      { id: 5, image: '☀️', text: 'Sun comes out', order: 5 }
    ]
  }
];

export function VisualStoryGame() {
  const [currentStoryIndex, setCurrentStoryIndex] = useState(0);
  const [selectedPanels, setSelectedPanels] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(1);
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const currentStory = stories[currentStoryIndex];
  const shuffledPanels = [...currentStory.panels].sort(() => Math.random() - 0.5);

  const handlePanelClick = (panelId: number) => {
    if (checked) return;
    if (selectedPanels.includes(panelId)) {
      setSelectedPanels(selectedPanels.filter(id => id !== panelId));
    } else {
      setSelectedPanels([...selectedPanels, panelId]);
    }
  };

  const handleCheck = () => {
    if (selectedPanels.length !== currentStory.panels.length) return;
    
    const correctOrder = currentStory.panels.map(p => p.id);
    const isOrderCorrect = JSON.stringify(selectedPanels) === JSON.stringify(correctOrder);
    
    setChecked(true);
    setIsCorrect(isOrderCorrect);
    
    if (isOrderCorrect) {
      setScore(score + 1);
      setTimeout(() => {
        if (round < 5) {
          setRound(round + 1);
          setCurrentStoryIndex((currentStoryIndex + 1) % stories.length);
          setSelectedPanels([]);
          setChecked(false);
          setIsCorrect(null);
        }
      }, 3000);
    } else {
      setTimeout(() => {
        setSelectedPanels([]);
        setChecked(false);
        setIsCorrect(null);
      }, 3000);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <div className="text-center mb-6">
        <h2 className="text-4xl font-bold mb-2 flex items-center justify-center gap-2">
          <Eye className="w-8 h-8 text-yellow-500" />
          Visual Story
        </h2>
        <div className="flex justify-center gap-4">
          <Badge className="text-lg px-4 py-2">Score: {score}/5</Badge>
          <Badge className="text-lg px-4 py-2">Round: {round}/5</Badge>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-center text-2xl">{currentStory.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-center text-lg text-gray-600 dark:text-gray-400 mb-4">
            Arrange the story panels in the correct order
          </p>
        </CardContent>
      </Card>

      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-4 text-center">Your Story Order:</h3>
        <div className="flex gap-3 justify-center flex-wrap min-h-[120px] p-4 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl">
          {selectedPanels.length === 0 ? (
            <p className="text-gray-400 text-center w-full">Click panels below to add them to your story</p>
          ) : (
            selectedPanels.map((panelId, index) => {
              const panel = currentStory.panels.find(p => p.id === panelId);
              if (!panel) return null;
              return (
                <motion.div
                  key={panelId}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="flex flex-col items-center gap-2"
                >
                  <div className="text-5xl">{panel.image}</div>
                  <Badge className="text-sm">{index + 1}</Badge>
                </motion.div>
              );
            })
          )}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-4 text-center">Available Panels:</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {shuffledPanels.map((panel, index) => {
            const isSelected = selectedPanels.includes(panel.id);
            return (
              <motion.div
                key={panel.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: isSelected ? 1 : 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Button
                  variant={isSelected ? 'default' : 'outline'}
                  className={`w-full h-32 flex flex-col items-center justify-center gap-2 ${
                    isSelected
                      ? 'bg-yellow-500 hover:bg-yellow-600 text-white'
                      : 'hover:bg-yellow-50 dark:hover:bg-yellow-900/20'
                  }`}
                  onClick={() => handlePanelClick(panel.id)}
                  disabled={checked}
                >
                  <span className="text-5xl">{panel.image}</span>
                  <span className="text-xs font-semibold">{panel.text}</span>
                </Button>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="text-center">
        <Button
          size="lg"
          onClick={handleCheck}
          disabled={selectedPanels.length !== currentStory.panels.length || checked}
          className="text-lg px-8 py-6 bg-gradient-to-r from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700"
        >
          Check Story Order
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </div>

      {checked && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 text-center"
        >
          {isCorrect ? (
            <div className="p-4 bg-green-50 dark:bg-green-900/20 border-2 border-green-500 rounded-lg">
              <p className="text-green-600 text-2xl font-bold flex items-center justify-center gap-2">
                <CheckCircle2 className="w-6 h-6" />
                Perfect! Great storytelling! 🎉
              </p>
            </div>
          ) : (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border-2 border-red-500 rounded-lg">
              <p className="text-red-600 text-xl font-bold">Not quite right. Try again!</p>
            </div>
          )}
        </motion.div>
      )}

      {round > 5 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-6 text-center"
        >
          <Card className="bg-gradient-to-r from-yellow-400 to-orange-400">
            <CardContent className="pt-6">
              <h3 className="text-3xl font-bold mb-2 text-white">Story Complete! 🎉</h3>
              <p className="text-xl text-white">Your score: {score}/5</p>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

