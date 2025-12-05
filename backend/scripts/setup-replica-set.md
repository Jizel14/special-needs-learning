# MongoDB Replica Set Setup for Prisma

Prisma requires MongoDB to run as a replica set for transactions. Here's how to set it up:

## Option 1: Single-Node Replica Set (Local Development)

1. Stop your current MongoDB instance

2. Start MongoDB with replica set:
```bash
mongod --replSet rs0 --port 27017 --dbpath "C:\data\db"
```

3. In a new terminal, initialize the replica set:
```bash
mongosh
rs.initiate()
```

4. Verify it's working:
```bash
rs.status()
```

## Option 2: Use MongoDB Atlas (Cloud)

MongoDB Atlas automatically provides replica sets. Just update your `DATABASE_URL` in `.env`:
```
DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/educational-platform
```

## Option 3: Quick Fix (Temporary)

If you just need to test, you can modify the Prisma schema to remove relations temporarily, but this is not recommended for production.

