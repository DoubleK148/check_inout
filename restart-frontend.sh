#!/bin/bash
echo "Stopping any running frontend processes..."
pkill -f "npm run dev" 2>/dev/null || true
pkill -f "vite" 2>/dev/null || true
sleep 2

echo "Clearing node_modules cache..."
cd frontend
rm -rf node_modules
rm -f package-lock.json

echo "Installing dependencies..."
npm install

echo "Starting frontend server..."
npm run dev
