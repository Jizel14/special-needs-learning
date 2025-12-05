'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { apiClient } from '@/lib/api/client';
import { Plus, Trash2, FileText, Sparkles, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { EnhancedInput, EnhancedTextarea, EnhancedSelect } from '@/components/forms/EnhancedForm';

interface ExamCreatorProps {
  childId: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

interface Question {
  id: string;
  type: 'multiple-choice' | 'text' | 'image' | 'audio';
  question: string;
  options?: string[];
  correctAnswer?: string;
  points: number;
}

export function ExamCreator({ childId, open: controlledOpen, onOpenChange }: ExamCreatorProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const router = useRouter();
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = onOpenChange || setInternalOpen;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        id: Date.now().toString(),
        type: 'multiple-choice',
        question: '',
        options: ['', '', '', ''],
        correctAnswer: '',
        points: 1
      }
    ]);
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, ...updates } : q));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiClient.post('/exams', {
        childId,
        title,
        description,
        questions
      });
      setOpen(false);
      setTitle('');
      setDescription('');
      setQuestions([]);
      router.refresh();
    } catch (error: any) {
      alert('Error creating exam: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900 z-[9999]">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <DialogHeader>
            <div className="flex items-center gap-3 mb-4">
              <motion.div
                whileHover={{ rotate: 360 }}
                transition={{ duration: 0.5 }}
                className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center"
              >
                <FileText className="w-8 h-8 text-white" />
              </motion.div>
              <div>
                <DialogTitle className="text-3xl font-bold">Create New Exam</DialogTitle>
                <DialogDescription className="text-base mt-1">
                  Create a comprehensive exam to assess your child's progress
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <EnhancedInput
              label="Exam Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Reading Assessment - Week 1"
              required
              icon={<FileText className="w-4 h-4" />}
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <EnhancedTextarea
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief description of the exam"
              rows={3}
            />
          </motion.div>

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-xl font-bold flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-500" />
                Questions ({questions.length})
              </Label>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button type="button" onClick={addQuestion} className="gap-2 bg-gradient-to-r from-purple-600 to-pink-600">
                  <Plus className="w-4 h-4" />
                  Add Question
                </Button>
              </motion.div>
            </div>

            <AnimatePresence mode="popLayout">
              {questions.map((question, index) => (
                <motion.div
                  key={question.id}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  transition={{ delay: index * 0.05 }}
                  className="p-6 border-2 border-gray-200 dark:border-gray-700 rounded-xl space-y-4 bg-white dark:bg-gray-800"
                >
                  <div className="flex justify-between items-center">
                    <h4 className="font-bold text-lg flex items-center gap-2">
                      <span className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white flex items-center justify-center">
                        {index + 1}
                      </span>
                      Question {index + 1}
                    </h4>
                    <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeQuestion(question.id)}
                        className="text-red-500 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-5 h-5" />
                      </Button>
                    </motion.div>
                  </div>

                  <EnhancedSelect
                    label="Question Type"
                    value={question.type}
                    onValueChange={(value) =>
                      updateQuestion(question.id, { type: value as Question['type'] })
                    }
                    options={[
                      { value: 'multiple-choice', label: 'Multiple Choice' },
                      { value: 'text', label: 'Text Answer' },
                      { value: 'image', label: 'Image Question' },
                      { value: 'audio', label: 'Audio Question' }
                    ]}
                  />

                  <EnhancedTextarea
                    label="Question"
                    value={question.question}
                    onChange={(e) =>
                      updateQuestion(question.id, { question: e.target.value })
                    }
                    placeholder="Enter your question"
                    required
                    rows={3}
                  />

                  {question.type === 'multiple-choice' && (
                    <>
                      <div className="space-y-3">
                        <Label className="text-base font-semibold">Options</Label>
                        {question.options?.map((option, optIndex) => (
                          <motion.div
                            key={optIndex}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: optIndex * 0.05 }}
                          >
                            <EnhancedInput
                              label={`Option ${optIndex + 1}`}
                              value={option}
                              onChange={(e) => {
                                const newOptions = [...(question.options || [])];
                                newOptions[optIndex] = e.target.value;
                                updateQuestion(question.id, { options: newOptions });
                              }}
                              placeholder={`Enter option ${optIndex + 1}`}
                              icon={<span className="text-sm font-bold">{optIndex + 1}.</span>}
                            />
                          </motion.div>
                        ))}
                      </div>
                      <EnhancedInput
                        label="Correct Answer"
                        value={question.correctAnswer}
                        onChange={(e) =>
                          updateQuestion(question.id, { correctAnswer: e.target.value })
                        }
                        placeholder="Enter the correct answer"
                        required
                        icon={<CheckCircle2 className="w-4 h-4 text-green-500" />}
                      />
                    </>
                  )}

                  <EnhancedInput
                    label="Points"
                    type="number"
                    min="1"
                    value={question.points.toString()}
                    onChange={(e) =>
                      updateQuestion(question.id, { points: parseInt(e.target.value) || 1 })
                    }
                  />
                </motion.div>
              ))}
            </AnimatePresence>

            {questions.length === 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl"
              >
                <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-lg text-gray-500 mb-4">No questions yet. Add your first question!</p>
                <Button type="button" onClick={addQuestion} variant="outline" className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Question
                </Button>
              </motion.div>
            )}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex justify-end gap-3 pt-6 border-t"
          >
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="text-base px-6 py-3 h-auto"
            >
              Cancel
            </Button>
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Button
                type="submit"
                disabled={loading || !title || questions.length === 0}
                className="text-base px-8 py-3 h-auto bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-4 h-4 border-2 border-white border-t-transparent rounded-full"
                    />
                    Creating...
                  </span>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Create Exam
                  </>
                )}
              </Button>
            </motion.div>
          </motion.div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
