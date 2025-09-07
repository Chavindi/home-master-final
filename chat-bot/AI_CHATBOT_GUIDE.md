# 🤖 AI-Powered Home Master Chatbot

## Overview

The AI Chatbot is a sophisticated, learning-enabled system that provides intelligent assistance for the Home Master platform. Unlike rule-based chatbots, this AI system can:

- **Navigate to different sections** of your application
- **Access real database data** and provide accurate information
- **Learn continuously** from conversations and database interactions
- **Make intelligent decisions** based on context and user intent
- **Provide personalized responses** based on user history

## 🏗️ Architecture

### Core Components

1. **AIChatbotCore** (`ai_chatbot_core.py`)
   - Intent classification using TF-IDF and cosine similarity
   - Entity extraction from user messages
   - Knowledge base management
   - Continuous learning from conversations
   - Session context management

2. **DatabaseAccess** (`ai_chatbot_database.py`)
   - Direct database connectivity (MySQL/Laravel + SQLite fallback)
   - Real-time data queries for laborers, jobs, services
   - User profile management
   - Booking and review systems

3. **ActionExecutor** (`ai_chatbot_actions.py`)
   - Navigation action determination
   - Search execution (laborers, jobs, services)
   - Response formatting and generation
   - Detailed information retrieval

4. **AIChatbot** (`ai_chatbot_main.py`)
   - Main orchestrator combining all components
   - API integration interface
   - Error handling and fallback mechanisms

## 🚀 Features

### 1. Intelligent Navigation
The chatbot can navigate users to different sections of your application:

```python
# Example: User asks for registration
User: "I want to register as a laborer"
Bot: "I'll help you register. Let me take you to the registration page.
     Path: /register
     Description: Register as a customer or laborer
     Available actions: register, sign up, create account"
```

### 2. Real Database Access
The chatbot queries your actual database to provide accurate information:

```python
# Example: Search for laborers
User: "I need a plumber in Colombo with budget $50-100"
Bot: "I found 3 laborers that match your criteria:
     1. John Smith - plumbing specialist, 5 years experience, $50-100/hour
     2. Sarah Johnson - plumbing expert, 3 years experience, $50-100/hour
     3. Mike Wilson - plumbing professional, 7 years experience, $50-100/hour"
```

### 3. Continuous Learning
The chatbot learns from every conversation:

- **Pattern Recognition**: Identifies new ways users express intents
- **Response Improvement**: Adapts responses based on conversation history
- **Knowledge Expansion**: Builds a growing knowledge base
- **Confidence Scoring**: Improves accuracy over time

### 4. Context Awareness
Maintains conversation context across multiple interactions:

```python
# Example: Follow-up questions
User: "I need a plumber"
Bot: "I found several plumbers. What's your budget?"
User: "$50-100"
Bot: "Here are plumbers in your budget range..."
User: "Tell me more about John Smith"
Bot: "John Smith is a plumbing specialist with 5 years experience..."
```

## 📊 Database Integration

### Supported Queries

1. **Laborer Search**
   - Skills-based filtering
   - Location-based search
   - Budget range filtering
   - Rating and experience sorting

2. **Job Search**
   - Category-based filtering
   - Location matching
   - Budget range filtering
   - Status-based filtering

3. **User Management**
   - Profile retrieval
   - Booking history
   - Review management

4. **Service Categories**
   - Service listing
   - Category filtering
   - Availability checking

## 🧠 AI Capabilities

### Intent Classification
Uses TF-IDF vectorization and cosine similarity to classify user intents:

- `search_laborers`: Find skilled professionals
- `search_jobs`: Find job opportunities
- `registration`: User registration
- `booking`: Appointment booking
- `general_help`: General assistance

### Entity Extraction
Extracts relevant information from user messages:

- **Skills**: plumbing, electrical, cleaning, gardening, carpentry
- **Locations**: Colombo, Kandy, Galle, Jaffna
- **Budget Ranges**: $50-100, $100-200, $200+, negotiable
- **Contact Info**: Phone numbers, email addresses

### Learning Mechanisms

1. **Conversation History**
   - Stores all conversations for analysis
   - Identifies successful response patterns
   - Tracks user satisfaction

2. **Knowledge Base Updates**
   - Adds new patterns to intent recognition
   - Expands entity vocabulary
   - Updates confidence scores

3. **Response Optimization**
   - A/B testing of response variations
   - Success rate tracking
   - Continuous improvement

## 🔧 Installation & Setup

### 1. Install Dependencies
```bash
cd chat-bot
pip install -r requirements_ai.txt
```

### 2. Database Configuration
Ensure your Laravel database is accessible:
```php
// In .env file
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=home_master
DB_USERNAME=root
DB_PASSWORD=
```

### 3. Directory Structure
```
chat-bot/
├── ai_chatbot_main.py          # Main chatbot
├── ai_chatbot_core.py          # Core AI functionality
├── ai_chatbot_database.py      # Database access
├── ai_chatbot_actions.py       # Action execution
├── models/                     # AI models and knowledge base
│   ├── knowledge_base.json
│   ├── conversation_history.json
│   └── vectorizer.pkl
├── sessions/                   # Session data
└── requirements_ai.txt         # AI dependencies
```

## 🎯 Usage Examples

### Basic Usage
```python
from ai_chatbot_main import AIChatbot

chatbot = AIChatbot()
response = chatbot.process_message("I need a plumber in Colombo", "user_123")
print(response['reply'])
```

### Command Line Usage
```bash
# Single message
python ai_chatbot_main.py "I need a plumber"

# Interactive mode
python ai_chatbot_main.py --interactive

# With session ID
python ai_chatbot_main.py "What's my booking status?" --session-id "user_123"
```

### API Integration
The chatbot integrates seamlessly with your Laravel API:
```php
// Laravel controller automatically uses AI chatbot
$response = $this->callPythonChatbot($message, $sessionId);
```

## 📈 Learning & Improvement

### Automatic Learning
The chatbot learns automatically from:

1. **User Interactions**
   - New vocabulary and expressions
   - Successful conversation patterns
   - User preferences and behavior

2. **Database Changes**
   - New laborers and services
   - Updated pricing and availability
   - User feedback and reviews

3. **System Performance**
   - Response success rates
   - User satisfaction metrics
   - Error patterns and resolutions

### Manual Training
You can also manually improve the chatbot:

1. **Knowledge Base Updates**
   ```json
   {
     "intents": {
       "search_laborers": {
         "patterns": ["find", "need", "looking for", "search", "hire"],
         "confidence": 0.8
       }
     }
   }
   ```

2. **Entity Expansion**
   ```json
   {
     "entities": {
       "skills": ["plumbing", "electrical", "cleaning", "gardening", "carpentry"],
       "locations": ["colombo", "kandy", "galle", "jaffna"]
     }
   }
   ```

## 🔍 Monitoring & Analytics

### Performance Metrics
- Intent classification accuracy
- Entity extraction precision
- Response generation time
- User satisfaction scores

### Learning Analytics
- New patterns discovered
- Knowledge base growth
- Conversation success rates
- Error reduction over time

## 🛠️ Customization

### Adding New Intents
```python
# In knowledge base
"new_intent": {
    "patterns": ["new pattern 1", "new pattern 2"],
    "responses": [],
    "confidence": 0.8
}
```

### Adding New Entities
```python
# In knowledge base
"entities": {
    "new_category": ["value1", "value2", "value3"]
}
```

### Custom Actions
```python
# In ActionExecutor
def execute_custom_action(self, data):
    # Your custom logic here
    return "Custom response"
```

## 🔒 Security & Privacy

### Data Protection
- Session data is stored locally
- No sensitive information in logs
- Database queries are parameterized
- User consent for learning

### Access Control
- Database connection security
- API authentication
- Session management
- Rate limiting

## 🚀 Future Enhancements

### Planned Features
1. **Multi-language Support**
   - Sinhala and Tamil language processing
   - Cultural context awareness

2. **Advanced AI Models**
   - Transformer-based intent classification
   - BERT for entity extraction
   - GPT integration for response generation

3. **Predictive Analytics**
   - User behavior prediction
   - Demand forecasting
   - Personalized recommendations

4. **Voice Integration**
   - Speech-to-text processing
   - Text-to-speech responses
   - Voice command recognition

## 📞 Support & Maintenance

### Regular Maintenance
- Model retraining (weekly)
- Knowledge base updates (daily)
- Performance monitoring (real-time)
- Error tracking and resolution

### Troubleshooting
- Check database connectivity
- Verify Python dependencies
- Monitor log files
- Test with sample conversations

---

## 🎉 Benefits

1. **Intelligent Assistance**: Understands context and provides relevant help
2. **Real-time Data**: Always shows current information from your database
3. **Continuous Learning**: Improves with every interaction
4. **Seamless Integration**: Works with your existing Laravel application
5. **Scalable Architecture**: Can handle growing user base and data
6. **Cost Effective**: Reduces manual support requirements

The AI chatbot transforms your Home Master platform into an intelligent, self-learning system that provides exceptional user experience while continuously improving its capabilities.
