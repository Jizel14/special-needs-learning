// Migration script to fix enum values in MongoDB
// Run with: node scripts/migrate-enums.js

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function migrateEnums() {
  try {
    console.log('Starting enum migration...');

    // Get MongoDB client directly
    const mongoClient = prisma.$getInternalClient();
    
    // Update users collection
    const usersResult = await mongoClient.db('educational-platform').collection('users').updateMany(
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
    console.log(`Updated ${usersResult.modifiedCount} users`);

    // Update children collection
    const childrenResult = await mongoClient.db('educational-platform').collection('children').updateMany(
      { conditions: { $exists: true } },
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
    console.log(`Updated ${childrenResult.modifiedCount} children`);

    // Update exams collection
    const examsResult = await mongoClient.db('educational-platform').collection('exams').updateMany(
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
    console.log(`Updated ${examsResult.modifiedCount} exams`);

    console.log('✅ Enum migration completed!');
  } catch (error) {
    console.error('❌ Migration error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

migrateEnums();

