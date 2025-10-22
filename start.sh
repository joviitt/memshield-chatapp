#!/bin/bash

echo "🛡️ MemeShield Chat App - Quick Start"
echo "===================================="
echo

echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo
echo "🚀 Starting the server..."
echo "Open your browser and go to: http://localhost:3000"
echo
echo "Press Ctrl+C to stop the server"
echo

npm start
