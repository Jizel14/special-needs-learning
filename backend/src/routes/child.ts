import express from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import { getDatabase, ObjectId } from '../lib/mongodb';
import { Condition } from '@prisma/client';

const router = express.Router();

// Get all children for current user
router.get('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const children = await prisma.child.findMany({
      where: { userId: req.user!.id }
    });
    res.json(children);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Get child by ID
router.get('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const child = await prisma.child.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id
      }
    });
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }
    res.json(child);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Create child
router.post('/', authenticate, async (req: AuthRequest, res) => {
  try {
    const { firstName, lastName, age, conditions, avatar, preferences } = req.body;
    
    // Validate required fields
    if (!firstName || !lastName || !age) {
      return res.status(400).json({ 
        message: 'Missing required fields: firstName, lastName, and age are required' 
      });
    }

    // Validate age
    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 4 || ageNum > 18) {
      return res.status(400).json({ 
        message: 'Age must be a number between 4 and 18' 
      });
    }

    // Normalize and validate conditions
    const validConditions = ['TSA', 'DYSLEXIA', 'DYSCALCULIA', 'HEARING', 'MOTOR'];
    const normalizedConditions = (conditions || []).map((c: string) => {
      const upper = c.toUpperCase();
      if (!validConditions.includes(upper)) {
        throw new Error(`Invalid condition: ${c}. Valid conditions are: ${validConditions.join(', ')}`);
      }
      return upper as Condition;
    });

    // Create child with error handling for replica set issues
    let child;
    try {
      child = await prisma.child.create({
        data: {
          userId: req.user!.id,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
          age: ageNum,
          conditions: normalizedConditions,
          avatar: avatar || null,
          preferences: preferences || {
            fontSize: 'medium',
            colorScheme: 'default',
            pace: 'normal',
            dyslexicFont: false
          },
          progress: {
            reading: 0,
            math: 0,
            visualRecognition: 0,
            overall: 0
          }
        }
      });
    } catch (prismaError: any) {
      // Check if it's a replica set error - use native MongoDB driver as fallback
      if (prismaError.message && (
        prismaError.message.includes('replica set') || 
        prismaError.message.includes('transaction') ||
        prismaError.code === 'P2034'
      )) {
        console.warn('⚠️  Prisma replica set error detected. Using native MongoDB driver as fallback...');
        
        try {
          // Fallback to native MongoDB driver (doesn't require replica set)
          const db = await getDatabase();
          const childDoc = {
            _id: new ObjectId(),
            userId: new ObjectId(req.user!.id),
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            age: ageNum,
            conditions: normalizedConditions,
            avatar: avatar || null,
            preferences: preferences || {
              fontSize: 'medium',
              colorScheme: 'default',
              pace: 'normal',
              dyslexicFont: false
            },
            progress: {
              reading: 0,
              math: 0,
              visualRecognition: 0,
              overall: 0
            },
            achievements: [],
            createdAt: new Date(),
            updatedAt: new Date()
          };

          await db.collection('children').insertOne(childDoc);
          
          // Fetch the created child using Prisma (read operations work without replica set)
          child = await prisma.child.findUnique({
            where: { id: childDoc._id.toString() }
          });

          if (!child) {
            // If Prisma can't read it, return the document we created
            const { _id, userId, ...rest } = childDoc;
            return res.status(201).json({
              id: _id.toString(),
              _id: _id.toString(),
              ...rest,
              userId: userId.toString()
            });
          }
        } catch (mongoError: any) {
          console.error('Native MongoDB fallback also failed:', mongoError);
          return res.status(500).json({ 
            message: 'Failed to create child. Please configure MongoDB as a replica set for full Prisma support.',
            error: 'REPLICA_SET_REQUIRED',
            details: 'Prisma requires MongoDB to run as a replica set. See: https://pris.ly/d/mongodb-replica-set',
            fallbackError: mongoError.message
          });
        }
      } else {
        throw prismaError; // Re-throw if it's a different error
      }
    }
    
    res.status(201).json(child);
  } catch (error: any) {
    console.error('Error creating child:', error);
    res.status(500).json({ 
      message: error.message || 'Failed to create child',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Update child
router.put('/:id', authenticate, async (req: AuthRequest, res) => {
  try {
    const { conditions, ...updateData } = req.body;
    
    const updatePayload: any = { ...updateData };
    if (conditions) {
      updatePayload.conditions = conditions.map((c: string) => c.toUpperCase() as Condition);
    }
    
    const child = await prisma.child.updateMany({
      where: {
        id: req.params.id,
        userId: req.user!.id
      },
      data: updatePayload
    });
    
    if (child.count === 0) {
      return res.status(404).json({ message: 'Child not found' });
    }
    
    const updatedChild = await prisma.child.findUnique({
      where: { id: req.params.id }
    });
    
    res.json(updatedChild);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

// Update progress
router.patch('/:id/progress', authenticate, async (req: AuthRequest, res) => {
  try {
    const { reading, math, visualRecognition } = req.body;
    
    const child = await prisma.child.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.id
      }
    });
    
    if (!child) {
      return res.status(404).json({ message: 'Child not found' });
    }

    const currentProgress = child.progress as any;
    const updatedProgress = {
      reading: reading !== undefined ? reading : currentProgress.reading,
      math: math !== undefined ? math : currentProgress.math,
      visualRecognition: visualRecognition !== undefined ? visualRecognition : currentProgress.visualRecognition,
      overall: 0
    };
    
    // Calculate overall progress
    updatedProgress.overall = (
      updatedProgress.reading + 
      updatedProgress.math + 
      updatedProgress.visualRecognition
    ) / 3;

    const updatedChild = await prisma.child.update({
      where: { id: req.params.id },
      data: { progress: updatedProgress }
    });
    
    res.json(updatedChild);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;

