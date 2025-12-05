#!/bin/bash
# Bash script to set up MongoDB replica set on Linux/Mac
# Run this script with appropriate permissions

echo "🔧 MongoDB Replica Set Setup Script"
echo ""

# Check if MongoDB is running
echo "Checking if MongoDB is running..."
if pgrep -x "mongod" > /dev/null; then
    echo "⚠️  MongoDB is currently running. Please stop it first."
    echo "   You can stop it using: sudo systemctl stop mongod (Linux)"
    echo "   Or: brew services stop mongodb-community (Mac)"
    echo ""
    read -p "Continue anyway? (y/n) " continue
    if [ "$continue" != "y" ]; then
        exit
    fi
fi

# Get MongoDB data directory
default_data_path="/data/db"
read -p "Enter MongoDB data directory path (default: $default_data_path): " data_path
if [ -z "$data_path" ]; then
    data_path=$default_data_path
fi

# Create data directory if it doesn't exist
if [ ! -d "$data_path" ]; then
    echo "Creating data directory: $data_path"
    sudo mkdir -p "$data_path"
    sudo chown -R mongodb:mongodb "$data_path" 2>/dev/null || true
fi

# Get MongoDB port
read -p "Enter MongoDB port (default: 27017): " port
if [ -z "$port" ]; then
    port="27017"
fi

echo ""
echo "📋 Configuration:"
echo "   Data Path: $data_path"
echo "   Port: $port"
echo ""

# Start MongoDB with replica set
echo "Starting MongoDB with replica set configuration..."
echo "   Command: mongod --replSet rs0 --port $port --dbpath \"$data_path\""
echo ""
echo "⚠️  Please run this command in a separate terminal window:"
echo "   mongod --replSet rs0 --port $port --dbpath \"$data_path\""
echo ""
echo "Then, in another terminal, run:"
echo "   mongosh"
echo "   rs.initiate()"
echo "   rs.status()"
echo ""

# Alternative: Try to start MongoDB automatically
read -p "Would you like to start MongoDB automatically? (y/n) " start_auto
if [ "$start_auto" = "y" ]; then
    echo "Starting MongoDB..."
    mongod --replSet rs0 --port $port --dbpath "$data_path" &
    MONGO_PID=$!
    
    echo "Waiting 5 seconds for MongoDB to start..."
    sleep 5
    
    echo "Initializing replica set..."
    mongosh --quiet --eval "rs.initiate()"
    
    echo ""
    echo "✅ Replica set setup complete!"
    echo "   Verify with: mongosh --eval \"rs.status()\""
    echo "   MongoDB PID: $MONGO_PID"
else
    echo "✅ Please follow the manual steps above to complete the setup."
fi

echo ""
echo "📚 For more information, see: https://pris.ly/d/mongodb-replica-set"

