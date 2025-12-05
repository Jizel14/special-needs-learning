# MongoDB Replica Set Setup Guide

Prisma requires MongoDB to run as a replica set for transactions. This guide will help you set it up.

## Quick Setup (Windows PowerShell)

1. **Stop your current MongoDB instance** (if running):
   ```powershell
   Stop-Service MongoDB
   # OR
   Get-Process mongod | Stop-Process
   ```

2. **Run the setup script**:
   ```powershell
   cd backend/scripts
   .\setup-replica-set.ps1
   ```

3. **Or manually start MongoDB with replica set**:
   ```powershell
   mongod --replSet rs0 --port 27017 --dbpath "C:\data\db"
   ```

4. **In a new terminal, initialize the replica set**:
   ```powershell
   mongosh
   rs.initiate()
   rs.status()  # Verify it's working
   ```

## Quick Setup (Linux/Mac)

1. **Stop your current MongoDB instance** (if running):
   ```bash
   sudo systemctl stop mongod  # Linux
   # OR
   brew services stop mongodb-community  # Mac
   ```

2. **Run the setup script**:
   ```bash
   cd backend/scripts
   chmod +x setup-replica-set.sh
   ./setup-replica-set.sh
   ```

3. **Or manually start MongoDB with replica set**:
   ```bash
   mongod --replSet rs0 --port 27017 --dbpath /data/db
   ```

4. **In a new terminal, initialize the replica set**:
   ```bash
   mongosh
   rs.initiate()
   rs.status()  # Verify it's working
   ```

## Verify Setup

After setup, verify the replica set is working:

```bash
mongosh --eval "rs.status()"
```

You should see output indicating the replica set is active.

## Temporary Workaround

If you can't set up a replica set immediately, the application now includes a **fallback mechanism** that uses MongoDB's native driver for child creation. This allows you to continue working, but you should set up the replica set for full Prisma functionality.

## Using MongoDB Atlas (Cloud)

MongoDB Atlas automatically provides replica sets. Just update your `DATABASE_URL` in `.env`:

```
DATABASE_URL=mongodb+srv://username:password@cluster.mongodb.net/educational-platform
```

## Troubleshooting

### Error: "replica set not initialized"
- Make sure you ran `rs.initiate()` in mongosh
- Check that MongoDB is running with `--replSet rs0` flag

### Error: "Cannot connect to MongoDB"
- Verify MongoDB is running: `mongosh`
- Check the port matches your `DATABASE_URL` in `.env`
- Ensure the data directory exists and has proper permissions

### Error: "Port already in use"
- Stop any existing MongoDB instances
- Use a different port: `mongod --replSet rs0 --port 27018`

## More Information

- [Prisma MongoDB Replica Set Documentation](https://pris.ly/d/mongodb-replica-set)
- [MongoDB Replica Set Tutorial](https://www.mongodb.com/docs/manual/tutorial/deploy-replica-set/)

