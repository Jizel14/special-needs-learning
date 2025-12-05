// Migration script to fix enum values in MongoDB
// Run with: node scripts/fix-enums.mjs

import { MongoClient } from 'mongodb';

const MONGODB_URI = process.env.DATABASE_URL || 'mongodb://localhost:27017/educational-platform';

async function fixEnums() {
  const client = new MongoClient(MONGODB_URI);
  
  try {
    await client.connect();
    console.log('Connected to MongoDB');
    
    const db = client.db('educational-platform');
    
    // Fix users collection
    const usersResult = await db.collection('users').updateMany(
      { role: { $in: ['parent', 'teacher', 'admin'] } },
      [
        {
          $set: {
            role: {
              $switch: {
                branches: [
                  { case: { $eq: ['$role', 'parent'] }, then: 'PARENT' },
                  { case: { $eq: ['$role', 'teacher'] }, then: 'TEACHER' },
                  { case: { $eq: ['$role', 'admin'] }, then: 'ADMIN' }
                ],
                default: '$role'
              }
            },
            language: {
              $switch: {
                branches: [
                  { case: { $eq: ['$language', 'ar'] }, then: 'AR' },
                  { case: { $eq: ['$language', 'en'] }, then: 'EN' }
                ],
                default: '$language'
              }
            }
          }
        }
      ]
    );
    console.log(`✅ Updated ${usersResult.modifiedCount} users`);
    
    // Fix children collection
    const childrenResult = await db.collection('children').updateMany(
      {},
      [
        {
          $set: {
            conditions: {
              $map: {
                input: '$conditions',
                as: 'condition',
                in: {
                  $switch: {
                    branches: [
                      { case: { $eq: ['$$condition', 'tsa'] }, then: 'TSA' },
                      { case: { $eq: ['$$condition', 'dyslexia'] }, then: 'DYSLEXIA' },
                      { case: { $eq: ['$$condition', 'dyscalculia'] }, then: 'DYSCALCULIA' },
                      { case: { $eq: ['$$condition', 'hearing'] }, then: 'HEARING' },
                      { case: { $eq: ['$$condition', 'motor'] }, then: 'MOTOR' }
                    ],
                    default: '$$condition'
                  }
                }
              }
            }
          }
        }
      ]
    );
    console.log(`✅ Updated ${childrenResult.modifiedCount} children`);
    
    // Fix exams collection
    const examsResult = await db.collection('exams').updateMany(
      { status: { $in: ['draft', 'active', 'completed'] } },
      [
        {
          $set: {
            status: {
              $switch: {
                branches: [
                  { case: { $eq: ['$status', 'draft'] }, then: 'DRAFT' },
                  { case: { $eq: ['$status', 'active'] }, then: 'ACTIVE' },
                  { case: { $eq: ['$status', 'completed'] }, then: 'COMPLETED' }
                ],
                default: '$status'
              }
            }
          }
        }
      ]
    );
    console.log(`✅ Updated ${examsResult.modifiedCount} exams`);
    
    console.log('✅ Enum migration completed!');
  } catch (error) {
    console.error('❌ Migration error:', error);
  } finally {
    await client.close();
  }
}

fixEnums();

