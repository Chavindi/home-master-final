#!/bin/bash

# Enhanced Home Master Chatbot Installation Script
# This script sets up the enhanced chatbot with all dependencies

echo "🤖 Enhanced Home Master Chatbot Installation"
echo "============================================="

# Check if Python is installed
if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 is not installed. Please install Python 3.8+ first."
    exit 1
fi

echo "✅ Python 3 found: $(python3 --version)"

# Check if pip is installed
if ! command -v pip3 &> /dev/null; then
    echo "❌ pip3 is not installed. Please install pip first."
    exit 1
fi

echo "✅ pip3 found: $(pip3 --version)"

# Create virtual environment
echo "📦 Creating virtual environment..."
python3 -m venv venv

# Activate virtual environment
echo "🔧 Activating virtual environment..."
source venv/bin/activate

# Upgrade pip
echo "⬆️ Upgrading pip..."
pip install --upgrade pip

# Install dependencies
echo "📚 Installing Python dependencies..."
pip install -r requirements.txt

# Check if Laravel is running
echo "🔍 Checking Laravel connection..."
if curl -s http://localhost:8000 > /dev/null; then
    echo "✅ Laravel server is running"
else
    echo "⚠️ Laravel server is not running on localhost:8000"
    echo "   Please start your Laravel server with: php artisan serve"
fi

# Test the chatbot
echo "🧪 Testing chatbot installation..."
python test_enhanced_chatbot.py

echo ""
echo "🎉 Installation completed!"
echo ""
echo "📋 Next steps:"
echo "1. Start your Laravel server: php artisan serve"
echo "2. Test the chatbot: python enhanced_chatbot_infer.py --interactive"
echo "3. Check the README.md for more information"
echo ""
echo "🔧 To activate the virtual environment in the future:"
echo "   source venv/bin/activate"
echo ""
echo "📖 For help, see: README.md"
