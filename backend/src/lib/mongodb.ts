import { MongoClient, ObjectId } from 'mongodb';

const DATABASE_URL = process.env.DATABASE_URL || 'mongodb://localhost:27017/educational-platform';

let client: MongoClient | null = null;
let clientPromise: Promise<MongoClient> | null = null;

export function getMongoClient(): Promise<MongoClient> {
  if (clientPromise) {
    return clientPromise;
  }

  clientPromise = MongoClient.connect(DATABASE_URL);
  return clientPromise;
}

export async function getDatabase() {
  const client = await getMongoClient();
  try {
    const url = new URL(DATABASE_URL);
    const dbName = url.pathname.slice(1) || 'educational-platform';
    return client.db(dbName);
  } catch {
    // If URL parsing fails, try to extract from connection string
    const match = DATABASE_URL.match(/\/([^?]+)/);
    const dbName = match ? match[1] : 'educational-platform';
    return client.db(dbName);
  }
}

export { ObjectId };

