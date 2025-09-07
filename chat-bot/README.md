# Enhanced Home Master Chatbot

A sophisticated LLM-powered chatbot for the Home Master platform that provides 24/7 automated assistance for user registration, laborer search, job search, and general support.

## Features

### 🤖 Core Capabilities
- **LLM-Powered Responses**: Uses advanced language models for natural conversations
- **Intent Classification**: Automatically detects user intentions
- **Entity Extraction**: Extracts locations, skills, budgets, and other relevant information
- **Context Management**: Maintains conversation context across sessions
- **Fallback System**: Graceful degradation when LLM is unavailable

### 📝 User Registration
- **Customer Registration**: Complete registration flow for service seekers
- **Laborer Registration**: Registration with skills, experience, and rates
- **Data Validation**: Comprehensive validation and error handling
- **Automatic Account Creation**: Direct integration with Laravel backend

### 🔍 Search Functionality
- **Laborer Search**: Find laborers by location, skills, and budget
- **Job Search**: Find jobs matching laborer criteria
- **Location-Based Search**: Geographic filtering
- **Skill Matching**: Intelligent skill-based matching
- **Rating Integration**: Consider user ratings and reviews

### 💬 Conversation Management
- **Session Persistence**: Maintain conversation state
- **Multi-turn Dialogues**: Handle complex registration flows
- **Context Awareness**: Remember previous interactions
- **Error Recovery**: Graceful handling of errors and misunderstandings

## Architecture

### Python Components
- `enhanced_chatbot.py`: Main chatbot class with LLM integration
- `enhanced_chatbot_infer.py`: Command-line interface and API integration
- `test_enhanced_chatbot.py`: Testing and validation scripts

### Laravel Integration
- `ChatbotApiController`: API endpoints for chatbot operations
- `ChatbotController`: Web interface integration
- Database models for session management

## Installation

### 1. Python Dependencies
```bash
cd chat-bot
pip install -r requirements.txt
```

### 2. Model Setup
The chatbot can use either:
- **Local Model**: Place your trained model in the `chat-bot/` directory
- **Hugging Face Model**: Automatically downloads `microsoft/DialoGPT-medium`

### 3. Laravel Configuration
Ensure your Laravel application is running and the database is properly configured.

## Usage

### Command Line Interface

#### Single Message Processing
```bash
python enhanced_chatbot_infer.py "Hello, I need a plumber"
```

#### Interactive Mode
```bash
python enhanced_chatbot_infer.py --interactive
```

#### With Session Management
```bash
python enhanced_chatbot_infer.py "I want to register" --session-id "user_123"
```

### API Integration

#### Process Message
```bash
curl -X POST http://localhost:8000/api/chatbot/process-message \
  -H "Content-Type: application/json" \
  -d '{"message": "I need a plumber", "session_id": "user_123"}'
```

#### Register User
```bash
curl -X POST http://localhost:8000/api/chatbot/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "+1234567890",
    "address": "123 Main St, Colombo",
    "password": "password123",
    "role": "customer"
  }'
```

#### Search Laborers
```bash
curl "http://localhost:8000/api/chatbot/search-laborers?location=Colombo&skills=plumbing&budget=50"
```

#### Search Jobs
```bash
curl "http://localhost:8000/api/chatbot/search-jobs?location=Colombo&skills=electrical&rate=30"
```

## Configuration

### Environment Variables
```bash
# Laravel API URL
API_URL=http://localhost:8000

# Model path (optional)
MODEL_PATH=/path/to/local/model

# Logging level
LOG_LEVEL=INFO
```

### Python Configuration
```python
# Initialize with custom settings
chatbot = EnhancedChatbot(
    model_path="/path/to/model",  # Optional
    api_url="http://localhost:8000"
)
```

## Testing

### Run Automated Tests
```bash
python test_enhanced_chatbot.py
```

### Interactive Testing
```bash
python test_enhanced_chatbot.py --interactive
```

### Test Specific Scenarios
```python
from enhanced_chatbot import EnhancedChatbot

chatbot = EnhancedChatbot()

# Test registration flow
response = chatbot.process_message("I want to register as a customer")
print(response['reply'])

# Test laborer search
response = chatbot.process_message("I need a plumber in Colombo")
print(response['reply'])
```

## API Endpoints

### Chatbot API Routes
- `POST /api/chatbot/register` - Register new user
- `GET /api/chatbot/search-laborers` - Search for laborers
- `GET /api/chatbot/search-jobs` - Search for jobs
- `POST /api/chatbot/process-message` - Process chatbot message
- `GET /api/chatbot/session/{sessionId}` - Get session data
- `POST /api/chatbot/session/{sessionId}` - Update session data

### Web Interface Routes
- `POST /chatbot/chat` - Main chatbot endpoint for web interface

## Conversation Flows

### Registration Flow
1. User expresses registration intent
2. Bot asks for role (customer/laborer)
3. Bot requests user details
4. Bot asks for password
5. Bot shows confirmation
6. Bot creates account via API

### Laborer Search Flow
1. User requests laborer search
2. Bot asks for location
3. Bot asks for required skills
4. Bot asks for budget
5. Bot searches database and returns results

### Job Search Flow
1. User requests job search
2. Bot asks for location
3. Bot asks for skills
4. Bot asks for hourly rate
5. Bot searches database and returns results

## Error Handling

### Python Errors
- Model loading failures fall back to rule-based responses
- API connection errors are logged and handled gracefully
- Invalid inputs are validated and appropriate error messages shown

### Laravel Errors
- Database connection issues are handled with fallback responses
- Validation errors return detailed error messages
- API rate limiting and security measures in place

## Performance

### Optimization Features
- **Caching**: Session data and model responses cached
- **Async Processing**: Non-blocking API calls
- **Resource Management**: Efficient memory usage
- **Connection Pooling**: Reuse database connections

### Monitoring
- Comprehensive logging for debugging
- Performance metrics tracking
- Error rate monitoring
- User satisfaction tracking

## Security

### Data Protection
- Input sanitization and validation
- SQL injection prevention
- XSS protection
- CSRF token validation

### Privacy
- Session data encryption
- User data anonymization
- GDPR compliance measures
- Secure API authentication

## Troubleshooting

### Common Issues

#### Python Model Not Loading
```bash
# Check if transformers is installed
pip install transformers

# Verify model path
python -c "from transformers import AutoTokenizer; AutoTokenizer.from_pretrained('microsoft/DialoGPT-medium')"
```

#### Laravel API Connection Failed
```bash
# Check Laravel server is running
php artisan serve

# Verify API endpoints
curl http://localhost:8000/api/chatbot/search-laborers
```

#### Session Management Issues
```bash
# Clear session cache
php artisan cache:clear

# Check database connection
php artisan tinker
```

### Debug Mode
```bash
# Enable verbose logging
python enhanced_chatbot_infer.py --verbose

# Check Laravel logs
tail -f storage/logs/laravel.log
```

## Contributing

### Development Setup
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

### Code Style
- Follow PEP 8 for Python code
- Use PSR-12 for PHP code
- Add comprehensive documentation
- Include unit tests

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support and questions:
- Check the troubleshooting section
- Review the API documentation
- Contact the development team
- Submit issues on GitHub
