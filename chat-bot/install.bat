@echo off
REM Enhanced Home Master Chatbot Installation Script for Windows
REM This script sets up the enhanced chatbot with all dependencies

echo 🤖 Enhanced Home Master Chatbot Installation
echo =============================================

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed. Please install Python 3.8+ first.
    pause
    exit /b 1
)

echo ✅ Python found:
python --version

REM Check if pip is installed
pip --version >nul 2>&1
if errorlevel 1 (
    echo ❌ pip is not installed. Please install pip first.
    pause
    exit /b 1
)

echo ✅ pip found:
pip --version

REM Create virtual environment
echo 📦 Creating virtual environment...
python -m venv venv

REM Activate virtual environment
echo 🔧 Activating virtual environment...
call venv\Scripts\activate.bat

REM Upgrade pip
echo ⬆️ Upgrading pip...
python -m pip install --upgrade pip

REM Install dependencies
echo 📚 Installing Python dependencies...
pip install -r requirements.txt

REM Check if Laravel is running
echo 🔍 Checking Laravel connection...
curl -s http://localhost:8000 >nul 2>&1
if errorlevel 1 (
    echo ⚠️ Laravel server is not running on localhost:8000
    echo    Please start your Laravel server with: php artisan serve
) else (
    echo ✅ Laravel server is running
)

REM Test the chatbot
echo 🧪 Testing chatbot installation...
python test_enhanced_chatbot.py

echo.
echo 🎉 Installation completed!
echo.
echo 📋 Next steps:
echo 1. Start your Laravel server: php artisan serve
echo 2. Test the chatbot: python enhanced_chatbot_infer.py --interactive
echo 3. Check the README.md for more information
echo.
echo 🔧 To activate the virtual environment in the future:
echo    venv\Scripts\activate.bat
echo.
echo 📖 For help, see: README.md
pause
