#!/bin/bash

echo "============================================"
echo "  Sticky Notes App - Auto Setup Script"
echo "============================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "ERROR: Node.js is not installed!"
    echo "Please install Node.js from https://nodejs.org/"
    exit 1
fi

echo "[1/3] Checking Node.js version..."
node --version

echo ""
echo "[2/3] Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "ERROR: Failed to install dependencies!"
    exit 1
fi

echo ""
echo "[3/3] Building shared package..."
npm run build:shared

echo ""
echo "============================================"
echo "  Setup Complete!"
echo "============================================"
echo ""
echo "To run the desktop app:"
echo "  npm run dev:desktop"
echo ""
echo "To build the Chrome extension:"
echo "  npm run build:extension"
echo ""
