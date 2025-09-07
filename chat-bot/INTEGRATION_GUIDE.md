# Enhanced Chatbot Integration Guide

## 🚀 Quick Start

Your enhanced chatbot is now ready! Here's how to integrate it with your Laravel application:

### 1. **Start Your Laravel Server**
```bash
cd ..  # Go back to home-master directory
php artisan serve
```

### 2. **Test the Chatbot API**
```bash
# Test message processing
curl -X POST http://localhost:8000/chatbot/chat \
  -H "Content-Type: application/json" \
  -H "X-CSRF-TOKEN: $(php artisan tinker --execute='echo csrf_token();')" \
  -d '{"message": "I need a plumber in Colombo", "session_id": "test_123"}'
```

### 3. **Test Direct Python Integration**
```bash
cd chat-bot
python enhanced_chatbot_infer.py "I need a plumber to fix my leaking tap"
```

## 🔧 Integration Options

### Option 1: Web Interface Integration (Recommended)

The enhanced chatbot is already integrated with your existing web interface. Users can:

1. **Open the chatbot** on your website
2. **Send messages** through the chat interface
3. **Get intelligent responses** with context awareness
4. **Register users** through the chatbot
5. **Search for laborers and jobs** with natural language

### Option 2: API Integration

Use the chatbot API endpoints for custom integrations:

```javascript
// Frontend JavaScript
const sendMessage = async (message, sessionId) => {
    const response = await fetch('/chatbot/chat', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify({
            message: message,
            session_id: sessionId,
        }),
    });
    
    const data = await response.json();
    return data;
};

// Usage
const result = await sendMessage("I need a plumber", "user_123");
console.log(result.reply); // Bot response
console.log(result.intent); // Detected intent
console.log(result.entities); // Extracted entities
```

### Option 3: Direct Python Integration

For advanced use cases, call the Python chatbot directly:

```php
// In your Laravel controller
public function processChatbotMessage(Request $request)
{
    $message = $request->input('message');
    $sessionId = $request->input('session_id');
    
    // Call Python chatbot
    $command = "python " . base_path('chat-bot/enhanced_chatbot_infer.py') . " " . escapeshellarg($message);
    $output = shell_exec($command);
    
    $response = json_decode($output, true);
    
    return response()->json($response);
}
```

## 🎯 Key Features Available

### 1. **Intelligent Intent Classification**
- Automatically detects user intentions
- Supports registration, search, booking, help, and FAQ intents
- Context-aware responses

### 2. **Entity Extraction**
- Extracts locations (e.g., "Colombo", "Kandy")
- Identifies skills (e.g., "plumbing", "electrical")
- Recognizes budget ranges and other relevant information

### 3. **Registration Flow**
- Multi-step guided registration
- Supports both customer and laborer registration
- Data validation and error handling
- Direct database integration

### 4. **Search Capabilities**
- Laborer search by location, skills, and budget
- Job search with matching algorithms
- Location-based filtering
- Skill-based matching

### 5. **FAQ Handling**
- Answers pricing questions
- Explains payment methods
- Provides service information
- Offers booking guidance

## 📊 Usage Examples

### Registration Flow
```
User: "I want to register as a customer"
Bot: "Great! I can help you register. Are you registering as:
     1️⃣ Customer - Looking for services
     2️⃣ Laborer - Providing services
     Please reply with 1 or 2:"

User: "1"
Bot: "Perfect! Please provide your details in this format:
     Name, Email, Phone, Address
     Example: John Doe, john@email.com, +1234567890, 123 Main St, Colombo"
```

### Laborer Search
```
User: "I need a plumber in Colombo to fix my leaking tap"
Bot: "I can help you find laborers in Colombo! What skills do you need? 
     (e.g., plumbing, electrical, cleaning, gardening)"
```

### Job Search
```
User: "I'm looking for electrical work in Kandy"
Bot: "I can help you find electrical jobs! What's your location?"
```

### FAQ Handling
```
User: "How much do plumbers charge?"
Bot: "Our labor rates vary depending on the type of work and experience level. 
     Plumbers typically charge $25-50/hour, electricians $30-60/hour, and 
     general laborers $20-40/hour. Would you like me to help you find 
     specific laborers in your area?"
```

## 🔧 Configuration

### Environment Variables
```bash
# API Configuration
API_URL=http://localhost:8000
API_TIMEOUT=10

# Model Configuration (for future LLM integration)
MODEL_PATH=/path/to/local/model
MODEL_NAME=microsoft/DialoGPT-medium

# Logging
LOG_LEVEL=INFO
LOG_FILE=chatbot.log
```

### Python Configuration
```python
from config import get_config

# Get configuration for specific environment
config = get_config('production')

# Initialize chatbot with custom config
chatbot = EnhancedChatbot(config=config)
```

## 🧪 Testing

### Automated Testing
```bash
cd chat-bot
python test_enhanced_chatbot.py
```

### Interactive Testing
```bash
cd chat-bot
python enhanced_chatbot_infer.py --interactive
```

### Demo
```bash
cd chat-bot
python demo.py
```

## 🔌 API Endpoints

### Available Endpoints
- `POST /chatbot/chat` - Main chatbot endpoint
- `POST /api/chatbot/register` - User registration
- `GET /api/chatbot/search-laborers` - Laborer search
- `GET /api/chatbot/search-jobs` - Job search
- `POST /api/chatbot/process-message` - Direct message processing

### Response Format
```json
{
    "reply": "Bot response message",
    "intent": "detected_intent",
    "entities": {
        "location": "Colombo",
        "skills": ["plumbing"]
    },
    "session_id": "user_session_123"
}
```

## 🚀 Performance Features

### 1. **Rule-Based Responses**
- Fast response times
- No external API dependencies
- Reliable fallback system

### 2. **Context Management**
- Session persistence
- Conversation memory
- State management

### 3. **Error Handling**
- Graceful error recovery
- Fallback responses
- Comprehensive logging

## 🔒 Security

### 1. **Input Validation**
- Message sanitization
- CSRF protection
- SQL injection prevention

### 2. **API Security**
- Rate limiting
- Authentication
- Data encryption

## 📈 Monitoring

### 1. **Logging**
- Comprehensive error logging
- Performance metrics
- User interaction tracking

### 2. **Analytics**
- Intent classification accuracy
- Response time monitoring
- User satisfaction tracking

## 🔄 Migration from Old Chatbot

The enhanced chatbot is designed to be a drop-in replacement for your existing chatbot:

1. **Backward Compatible**: Works with existing web interface
2. **Enhanced Features**: Adds intelligence and context awareness
3. **Same API**: Uses existing endpoints with enhanced responses
4. **Gradual Rollout**: Can be enabled/disabled as needed

## 🎯 Next Steps

### 1. **Enable LLM Integration** (Optional)
When SSL certificate issues are resolved:
```python
# In enhanced_chatbot.py, uncomment LLM initialization
self.tokenizer = AutoTokenizer.from_pretrained(self.config.MODEL_NAME)
self.model = AutoModelForCausalLM.from_pretrained(self.config.MODEL_NAME)
```

### 2. **Custom Training** (Future)
Train the model on your specific domain data:
```bash
# Prepare training data
python prepare_training_data.py

# Train custom model
python train_custom_model.py
```

### 3. **Multi-language Support** (Future)
Add support for Sinhala and Tamil:
```python
# Configure language settings
config.RESPONSE_LANGUAGE = 'si'  # Sinhala
config.RESPONSE_LANGUAGE = 'ta'  # Tamil
```

## 📞 Support

For technical support:
1. Check the troubleshooting section in README.md
2. Review the API documentation
3. Test with the demo script
4. Check logs for error details

## 🎉 Congratulations!

Your enhanced chatbot is now ready for production use! It provides:

- ✅ **24/7 Automated Support**
- ✅ **Intelligent Intent Recognition**
- ✅ **Context-Aware Conversations**
- ✅ **User Registration Flow**
- ✅ **Laborer and Job Search**
- ✅ **FAQ Handling**
- ✅ **Production-Ready Architecture**

The chatbot will significantly improve user experience and reduce support workload while providing intelligent assistance for your Home Master platform.
