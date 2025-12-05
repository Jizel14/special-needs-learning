import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../lib/prisma';
import { getDatabase, ObjectId } from '../lib/mongodb';
import { Role, Language } from '@prisma/client';

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { email, password, role, firstName, lastName, phone, language } = req.body;

    // Validate required fields
    if (!email || !password || !firstName || !lastName) {
      return res.status(400).json({ 
        message: 'Missing required fields: email, password, firstName, lastName' 
      });
    }

    // Check if user exists
    let existingUser;
    try {
      existingUser = await prisma.user.findUnique({ 
        where: { email: email.toLowerCase().trim() } 
      });
    } catch (dbError: any) {
      console.error('Database error in findUnique:', dbError);
      return res.status(500).json({ 
        message: 'Database connection error', 
        error: dbError.message 
      });
    }
    
    if (existingUser) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Normalize role and language
    const normalizedRole = role ? role.toUpperCase() : 'PARENT';
    const normalizedLanguage = language ? language.toUpperCase() : 'AR';
    
    // Validate enum values
    const validRoles = ['PARENT', 'TEACHER', 'ADMIN'];
    const validLanguages = ['AR', 'EN'];
    
    if (!validRoles.includes(normalizedRole)) {
      return res.status(400).json({ message: `Invalid role. Must be one of: ${validRoles.join(', ')}` });
    }
    
    if (!validLanguages.includes(normalizedLanguage)) {
      return res.status(400).json({ message: `Invalid language. Must be one of: ${validLanguages.join(', ')}` });
    }

    // Create user with error handling for replica set issues
    let user;
    try {
      user = await prisma.user.create({
        data: {
          email: email.toLowerCase().trim(),
          password: hashedPassword,
          role: normalizedRole as Role,
          firstName,
          lastName,
          phone: phone || null,
          language: normalizedLanguage as Language
        }
      });
    } catch (prismaError: any) {
      // Check if it's a replica set error - use native MongoDB driver as fallback
      if (prismaError.message && (
        prismaError.message.includes('replica set') || 
        prismaError.message.includes('transaction') ||
        prismaError.code === 'P2034' ||
        prismaError.code === 'P2031'
      )) {
        console.warn('⚠️  Prisma replica set error detected. Using native MongoDB driver as fallback...');
        
        try {
          // Fallback to native MongoDB driver (doesn't require replica set)
          const db = await getDatabase();
          const userDoc = {
            _id: new ObjectId(),
            email: email.toLowerCase().trim(),
            password: hashedPassword,
            role: normalizedRole,
            firstName,
            lastName,
            phone: phone || null,
            language: normalizedLanguage,
            createdAt: new Date(),
            updatedAt: new Date()
          };

          await db.collection('users').insertOne(userDoc);
          
          // Fetch the created user using Prisma (read operations work without replica set)
          user = await prisma.user.findUnique({
            where: { id: userDoc._id.toString() }
          });

          if (!user) {
            // If Prisma can't read it, return the document we created
            const { _id, password, ...userWithoutPassword } = userDoc;
            return res.status(201).json({
              token: jwt.sign(
                { userId: _id.toString() },
                process.env.JWT_SECRET || 'secret',
                { expiresIn: '7d' }
              ),
              user: {
                id: _id.toString(),
                email: userDoc.email,
                role: userDoc.role.toLowerCase(),
                firstName: userDoc.firstName,
                lastName: userDoc.lastName,
                language: userDoc.language.toLowerCase()
              }
            });
          }
        } catch (mongoError: any) {
          console.error('Native MongoDB fallback also failed:', mongoError);
          return res.status(500).json({ 
            message: 'Failed to create user. Please configure MongoDB as a replica set for full Prisma support.',
            error: 'REPLICA_SET_REQUIRED',
            details: 'Prisma requires MongoDB to run as a replica set. See: https://pris.ly/d/mongodb-replica-set',
            fallbackError: mongoError.message
          });
        }
      } else {
        throw prismaError; // Re-throw if it's a different error
      }
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role.toLowerCase(),
        firstName: user.firstName,
        lastName: user.lastName,
        language: user.language.toLowerCase()
      }
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    res.status(500).json({ 
      message: error.message || 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // Find user
    let user;
    try {
      user = await prisma.user.findUnique({ 
        where: { email: email.toLowerCase().trim() } 
      });
    } catch (dbError: any) {
      console.error('Database error in login:', dbError);
      return res.status(500).json({ 
        message: 'Database error', 
        error: dbError.message 
      });
    }
    
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET || 'secret',
      { expiresIn: '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role.toLowerCase(),
        firstName: user.firstName,
        lastName: user.lastName,
        language: user.language.toLowerCase()
      }
    });
  } catch (error: any) {
    console.error('Login error:', error);
    res.status(500).json({ 
      message: error.message || 'Internal server error',
      error: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
});

export default router;

