#!/bin/bash

# UIDAI Intelligence - Start Both Servers

echo "╔════════════════════════════════════════════════════════════╗"
echo "║  UIDAI Intelligence - Full Stack Startup                   ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install Node.js first."
    exit 1
fi

# Check if backend dependencies are installed
if [ ! -d "server/node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    cd server
    npm install
    cd ..
fi

# Check if frontend dependencies are installed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing frontend dependencies..."
    npm install
fi

echo ""
echo "✅ Starting servers..."
echo ""

# Start backend in background
cd server
echo "🚀 Starting Backend Server (Port 5000)..."
npm run dev &
BACKEND_PID=$!
cd ..

sleep 2

# Start frontend
echo "🚀 Starting Frontend Server (Port 5173)..."
npm run dev

# Kill backend when frontend exits
kill $BACKEND_PID 2>/dev/null

