'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { apiClient } from '@/lib/api/client';
import { Plus, X, Sparkles, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface AddChildModalProps {
  onSuccess?: () => void;
}

export function AddChildModal({ onSuccess }: AddChildModalProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    age: '',
    conditions: [] as string[]
  });

  const router = useRouter();

  const conditions = [
    { value: 'tsa', label: 'TSA (Autism Spectrum)', emoji: '🧩', color: 'from-blue-500 to-cyan-500' },
    { value: 'dyslexia', label: 'Dyslexia', emoji: '📚', color: 'from-green-500 to-emerald-500' },
    { value: 'dyscalculia', label: 'Dyscalculia', emoji: '🔢', color: 'from-purple-500 to-pink-500' },
    { value: 'hearing', label: 'Hearing Impairment', emoji: '👂', color: 'from-yellow-500 to-orange-500' },
    { value: 'motor', label: 'Motor Impairment', emoji: '🎮', color: 'from-red-500 to-rose-500' }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await apiClient.post('/children', {
        ...formData,
        age: parseInt(formData.age)
      });
      setOpen(false);
      setFormData({ firstName: '', lastName: '', age: '', conditions: [] });
      if (onSuccess) onSuccess();
      router.refresh();
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || error.message || 'Failed to create child';
      console.error('Error creating child:', error);
      
      // Show user-friendly error message
      if (errorMessage.includes('replica set') || errorMessage.includes('transaction')) {
        alert('Database configuration error. Please contact support or check MongoDB replica set configuration.\n\nError: ' + errorMessage);
      } else {
        alert('Error creating child: ' + errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const toggleCondition = (condition: string) => {
    setFormData(prev => ({
      ...prev,
      conditions: prev.conditions.includes(condition)
        ? prev.conditions.filter(c => c !== condition)
        : [...prev.conditions, condition]
    }));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Button className="gap-2 text-lg px-6 py-6 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600">
            <Plus className="w-5 h-5" />
            Add Child
          </Button>
        </motion.div>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-900 border-gray-300 dark:border-gray-700">
        <DialogHeader>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
            className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center shadow-lg"
          >
            <Heart className="w-8 h-8 text-white" />
          </motion.div>
          <DialogTitle className="text-3xl font-bold text-center text-gray-900 dark:text-white">Add New Child</DialogTitle>
          <DialogDescription className="text-lg text-center text-gray-600 dark:text-gray-300">
            Create a profile for your child to start tracking their progress
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6 mt-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 gap-4"
          >
            <div className="space-y-2">
              <Label htmlFor="firstName" className="text-base font-semibold text-gray-900 dark:text-white">First Name</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                required
                className="text-lg h-12 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder:text-gray-400"
                placeholder="Enter first name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName" className="text-base font-semibold text-gray-900 dark:text-white">Last Name</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                required
                className="text-lg h-12 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder:text-gray-400"
                placeholder="Enter last name"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-2"
          >
            <Label htmlFor="age" className="text-base font-semibold text-gray-900 dark:text-white">Age</Label>
            <Input
              id="age"
              type="number"
              min="4"
              max="18"
              value={formData.age}
              onChange={(e) => setFormData({ ...formData, age: e.target.value })}
              required
              className="text-lg h-12 bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder:text-gray-400"
              placeholder="Enter age (4-18)"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-3"
          >
            <Label className="text-base font-semibold text-gray-900 dark:text-white">Conditions</Label>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">Select all that apply</p>
            <div className="grid grid-cols-2 gap-3">
              {conditions.map((condition, index) => (
                <motion.button
                  key={condition.value}
                  type="button"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => toggleCondition(condition.value)}
                  className={`p-4 rounded-xl text-left transition-all duration-300 border-2 ${
                    formData.conditions.includes(condition.value)
                      ? `bg-gradient-to-br ${condition.color} text-white border-transparent shadow-lg`
                      : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{condition.emoji}</span>
                    <span className="font-semibold text-base">{condition.label}</span>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex justify-end gap-3 pt-6 border-t"
          >
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              className="text-lg px-6 py-6"
            >
              Cancel
            </Button>
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button
                type="submit"
                disabled={loading || !formData.firstName || !formData.lastName || !formData.age}
                className="text-lg px-8 py-6 bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600"
              >
                {loading ? (
                  <>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full mr-2"
                    />
                    Creating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Create Profile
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
