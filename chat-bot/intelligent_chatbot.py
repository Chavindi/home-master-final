import json
import re
import sqlite3
import requests
from typing import Dict, List, Optional, Tuple, Any
from datetime import datetime, timedelta
import logging
import os
import random
import hashlib
from collections import defaultdict

# Optional dependencies with fallbacks
try:
    import torch
    import torch.nn as nn
    import torch.nn.functional as F
    from transformers import (
        AutoTokenizer, AutoModelForCausalLM, pipeline,
        BertTokenizer, BertModel, AutoModel
    )
    TORCH_AVAILABLE = True
    TRANSFORMERS_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False
    TRANSFORMERS_AVAILABLE = False
    logging.warning("AI dependencies not available, using enhanced rule-based system")

try:
    import numpy as np
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    from sklearn.cluster import KMeans
    NLP_AVAILABLE = True
except ImportError:
    NLP_AVAILABLE = False
    logging.warning("NLP dependencies not available, using basic pattern matching")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class ConversationMemory:
    """Advanced conversation memory system for continuous learning"""
    
    def __init__(self, db_path: str = "conversation_memory.db"):
        self.db_path = os.path.join(os.path.dirname(__file__), db_path)
        self.init_database()
        
    def init_database(self):
        """Initialize the conversation memory database"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            
            # Conversation history table
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS conversations (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    session_id TEXT NOT NULL,
                    user_message TEXT NOT NULL,
                    bot_response TEXT NOT NULL,
                    intent TEXT,
                    entities TEXT,
                    context TEXT,
                    sentiment REAL,
                    satisfaction_score REAL,
                    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                    user_feedback TEXT,
                    response_effectiveness REAL
                )
            ''')
            
            # User preferences and learning
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS user_learning (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    session_id TEXT NOT NULL,
                    preference_type TEXT NOT NULL,
                    preference_value TEXT NOT NULL,
                    confidence_score REAL DEFAULT 0.5,
                    last_updated DATETIME DEFAULT CURRENT_TIMESTAMP,
                    usage_count INTEGER DEFAULT 1
                )
            ''')
            
            # Response patterns and effectiveness
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS response_patterns (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    pattern_hash TEXT UNIQUE NOT NULL,
                    intent TEXT NOT NULL,
                    response_template TEXT NOT NULL,
                    usage_count INTEGER DEFAULT 0,
                    effectiveness_score REAL DEFAULT 0.5,
                    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                    last_used DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            
            # Intent learning and improvement
            cursor.execute('''
                CREATE TABLE IF NOT EXISTS intent_learning (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    message_pattern TEXT NOT NULL,
                    classified_intent TEXT NOT NULL,
                    correct_intent TEXT,
                    confidence_score REAL DEFAULT 0.5,
                    verified BOOLEAN DEFAULT FALSE,
                    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            
            conn.commit()
    
    def add_conversation(self, session_id: str, user_message: str, bot_response: str, 
                        intent: str, entities: Dict, context: Dict, sentiment: float = 0.0):
        """Add conversation to memory for learning"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            cursor.execute('''
                INSERT INTO conversations 
                (session_id, user_message, bot_response, intent, entities, context, sentiment)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            ''', (session_id, user_message, bot_response, intent, 
                  json.dumps(entities), json.dumps(context), sentiment))
            conn.commit()
    
    def learn_user_preference(self, session_id: str, preference_type: str, 
                            preference_value: str, confidence: float = 0.5):
        """Learn and update user preferences"""
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.cursor()
            
            # Check if preference exists
            cursor.execute('''
                SELECT id, confidence_score, usage_count FROM user_learning
                WHERE session_id = ? AND preference_type = ? AND preference_value = ?
            ''', (session_id, preference_type, preference_value))
            
            existing = cursor.fetchone()
            
            if existing:
                # Update existing preference
                new_confidence = (existing[1] + confidence) / 2
                new_usage = existing[2] + 1
                cursor.execute('''
                    UPDATE user_learning 
                    SET confidence_score = ?, usage_count = ?, last_updated = CURRENT_TIMESTAMP
                    WHERE id = ?
                ''', (new_confidence, new_usage, existing[0]))
            else:
                # Insert new preference
                cursor.execute('''
                    INSERT INTO user_learning 
                    (session_id, preference_type, preference_value, confidence_score)
                    VALUES (?, ?, ?, ?)
                ''', (session_id, preference_type, preference_value, confidence))
            
            conn.commit()

class SentimentAnalyzer:
    """Advanced sentiment analysis for human-like responses"""
    
    def __init__(self):
        self.positive_words = [
            'good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic',
            'perfect', 'awesome', 'brilliant', 'outstanding', 'superb', 'love',
            'like', 'happy', 'pleased', 'satisfied', 'thanks', 'thank you'
        ]
        
        self.negative_words = [
            'bad', 'terrible', 'awful', 'horrible', 'disgusting', 'hate',
            'dislike', 'angry', 'frustrated', 'disappointed', 'sad', 'upset',
            'annoyed', 'confused', 'lost', 'stuck', 'problem', 'issue', 'error'
        ]
        
        self.emotion_patterns = {
            'excitement': r'\b(excited|thrilled|can\'t wait|looking forward)\b',
            'urgency': r'\b(urgent|asap|quickly|immediately|now|emergency)\b',
            'confusion': r'\b(confused|don\'t understand|unclear|what do you mean)\b',
            'frustration': r'\b(frustrated|annoying|difficult|complicated)\b',
            'gratitude': r'\b(thank|thanks|grateful|appreciate)\b'
        }
        
    def analyze_sentiment(self, text: str) -> Dict[str, float]:
        """Analyze sentiment and emotion from text"""
        text_lower = text.lower()
        words = re.findall(r'\b\w+\b', text_lower)
        
        positive_score = sum(1 for word in words if word in self.positive_words)
        negative_score = sum(1 for word in words if word in self.negative_words)
        
        total_words = len(words)
        if total_words == 0:
            return {'sentiment': 0.0, 'confidence': 0.0, 'emotions': {}}
        
        sentiment = (positive_score - negative_score) / total_words
        confidence = (positive_score + negative_score) / total_words
        
        # Detect emotions
        emotions = {}
        for emotion, pattern in self.emotion_patterns.items():
            if re.search(pattern, text_lower):
                emotions[emotion] = 0.8
        
        return {
            'sentiment': sentiment,
            'confidence': confidence,
            'emotions': emotions
        }

class IntelligentChatbot:
    """Advanced intelligent chatbot with human-like capabilities"""
    
    def __init__(self, api_url: str = "http://localhost:8000", config: Any = None):
        """Initialize the intelligent chatbot"""
        
        # Load configuration
        if config is None:
            try:
                from config import get_config
                self.config = get_config()
            except ImportError:
                self.config = self._get_default_config()
        else:
            self.config = config
        
        self.api_url = api_url
        self.memory = ConversationMemory()
        self.sentiment_analyzer = SentimentAnalyzer()
        
        # Initialize session storage
        self.session_dir = os.path.join(os.path.dirname(__file__), 'sessions')
        os.makedirs(self.session_dir, exist_ok=True)
        
        # Conversation state and memory
        self.conversation_context = {}
        self.user_preferences = {}
        self.learning_data = defaultdict(list)
        
        # Initialize NLP components
        self.initialize_nlp()
        
        # Personality traits for human-like responses
        self.personality = {
            'helpfulness': 0.9,
            'friendliness': 0.8,
            'formality': 0.6,
            'enthusiasm': 0.7,
            'empathy': 0.8
        }
        
        # Enhanced intent patterns with context awareness
        self.intent_patterns = {
            'registration': {
                'patterns': [
                    r'\b(register|sign up|create account|join|new user|signup)\b',
                    r'\b(want to register|need account|create profile|become member)\b',
                    r'\b(how do i join|how to register|registration process)\b'
                ],
                'context_indicators': ['first time', 'new here', 'never used'],
                'confidence_boost': ['customer', 'laborer', 'worker', 'service provider']
            },
            'laborer_search': {
                'patterns': [
                    r'\b(find|search|need|looking for|hire|get)\b.*\b(laborer|worker|helper|professional)\b',
                    r'\b(need help|want someone|require assistance|hire someone)\b',
                    r'\b(plumber|electrician|carpenter|cleaner|gardener|painter|mechanic)\b'
                ],
                'context_indicators': ['service', 'work', 'fix', 'repair', 'install'],
                'confidence_boost': ['area', 'location', 'near me', 'budget']
            },
            'job_search': {
                'patterns': [
                    r'\b(find|search|look for|need)\b.*\b(job|work|employment|opportunity)\b',
                    r'\b(looking for work|need job|want to work|seeking employment)\b'
                ],
                'context_indicators': ['skills', 'experience', 'available', 'freelance'],
                'confidence_boost': ['location', 'rate', 'hourly', 'part time', 'full time']
            },
            'booking': {
                'patterns': [
                    r'\b(book|schedule|appointment|hire|reserve|arrange)\b',
                    r'\b(make booking|set appointment|when can|availability)\b'
                ],
                'context_indicators': ['time', 'date', 'when', 'available'],
                'confidence_boost': ['calendar', 'schedule', 'confirm']
            },
            'system_navigation': {
                'patterns': [
                    r'\b(go to|navigate to|show me|take me to|open|display)\b',
                    r'\b(page|section|area|dashboard|profile|settings)\b'
                ],
                'context_indicators': ['website', 'platform', 'interface'],
                'confidence_boost': ['login', 'profile', 'search', 'jobs', 'laborers']
            },
            'help': {
                'patterns': [
                    r'\b(help|support|assist|guide|explain|how)\b',
                    r'\b(what can you do|how does this work|confused|lost)\b'
                ],
                'context_indicators': ['question', 'problem', 'issue'],
                'confidence_boost': ['understand', 'clarify', 'example']
            }
        }
        
        # System action mappings for navigation
        self.system_actions = {
            'navigate_laborers': '/laborers',
            'navigate_jobs': '/jobs',
            'navigate_profile': '/profile',
            'navigate_dashboard': '/dashboard',
            'navigate_search': '/search',
            'navigate_register': '/register',
            'navigate_login': '/login',
            'filter_laborers': '/laborers/filter',
            'post_job': '/jobs/create',
            'view_bookings': '/bookings'
        }
        
        # Enhanced response templates with personality
        self.response_templates = {
            'welcome': [
                "Hello! I'm your friendly Home Master assistant. I'm here to make finding home services as easy as chatting with a friend! 😊\n\nI can help you with:\n• Registration (Customer or Laborer)\n• Finding skilled laborers in your area\n• Discovering job opportunities\n• Booking services seamlessly\n• Answering any questions you have\n\nWhat brings you here today?",
                "Hi there! Welcome to Home Master! I'm your personal assistant, and I'm excited to help you connect with the best home services. 🏠\n\nWhether you're looking for help or offering your skills, I've got you covered with:\n• Quick and easy registration\n• Smart laborer matching\n• Job opportunity discovery\n• Hassle-free booking\n• Expert guidance\n\nHow can I make your day better?"
            ],
            'empathy_responses': {
                'frustrated': [
                    "I can sense you're feeling a bit frustrated, and I totally understand. Let me do my best to make this easier for you.",
                    "I hear the frustration in your message, and I'm here to help turn that around. Let's work through this together."
                ],
                'confused': [
                    "No worries about being confused - I'm here to clear things up! Let me explain this step by step.",
                    "Confusion happens to the best of us! I'll guide you through this clearly and simply."
                ],
                'excited': [
                    "I love your enthusiasm! That energy is contagious, and I'm excited to help you achieve your goals!",
                    "Your excitement is wonderful! Let's channel that energy into getting you exactly what you're looking for!"
                ]
            }
        }
        
        logger.info("Intelligent chatbot initialized successfully")

    def _get_default_config(self):
        """Default configuration when config module is not available"""
        class DefaultConfig:
            API_URL = "http://localhost:8000"
            MODEL_NAME = "microsoft/DialoGPT-medium"
            MAX_LENGTH = 150
            TEMPERATURE = 0.7
            DO_SAMPLE = True
        
        return DefaultConfig()

    def initialize_nlp(self):
        """Initialize NLP components with fallbacks"""
        self.model = None
        self.tokenizer = None
        self.generator = None
        
        if TRANSFORMERS_AVAILABLE and TORCH_AVAILABLE:
            try:
                # Initialize conversation model
                model_name = getattr(self.config, 'MODEL_NAME', 'microsoft/DialoGPT-medium')
                self.tokenizer = AutoTokenizer.from_pretrained(model_name)
                self.model = AutoModelForCausalLM.from_pretrained(model_name)
                
                if self.tokenizer.pad_token is None:
                    self.tokenizer.pad_token = self.tokenizer.eos_token
                
                self.generator = pipeline(
                    'text-generation',
                    model=self.model,
                    tokenizer=self.tokenizer,
                    max_length=getattr(self.config, 'MAX_LENGTH', 150),
                    temperature=getattr(self.config, 'TEMPERATURE', 0.7),
                    do_sample=getattr(self.config, 'DO_SAMPLE', True),
                    pad_token_id=self.tokenizer.eos_token_id
                )
                
                logger.info("Advanced NLP models initialized successfully")
                    
            except Exception as e:
                logger.warning(f"Failed to initialize advanced NLP: {e}")
                logger.info("Falling back to enhanced rule-based system")
        else:
            logger.info("Using enhanced rule-based conversation system")

    def process_message(self, message: str, session_id: str = None, user_feedback: str = None) -> Dict[str, Any]:
        """Process user message with advanced intelligence"""
        try:
            # Load session and user data
            session_data = self.load_session_context(session_id)
            user_prefs = self.load_user_preferences(session_id)
            
            # Analyze sentiment and emotions
            sentiment_analysis = self.sentiment_analyzer.analyze_sentiment(message)
            
            # Advanced intent classification
            intent_result = self.classify_intent_advanced(message, session_data.get('context', {}))
            intent = intent_result['intent']
            confidence = intent_result['confidence']
            
            # Extract entities with context
            entities = self.extract_entities_advanced(message, intent, session_data.get('context', {}))
            
            # Generate intelligent response
            response_data = self.generate_intelligent_response(
                message, intent, entities, session_data, sentiment_analysis, user_prefs
            )
            
            # Update conversation memory and learning
            self.update_conversation_memory(
                session_id, message, response_data['response'], 
                intent, entities, sentiment_analysis, user_feedback
            )
            
            # Learn from conversation
            self.learn_from_conversation(session_id, message, intent, entities, user_prefs)
            
            # Update session context
            updated_context = self.update_session_context(
                session_data.get('context', {}), intent, entities, response_data
            )
            self.save_session_context(session_id, updated_context)
            
            return {
                'reply': response_data['response'],
                'intent': intent,
                'confidence': confidence,
                'entities': entities,
                'sentiment': sentiment_analysis,
                'actions': response_data.get('actions', []),
                'suggestions': response_data.get('suggestions', []),
                'session_id': session_id,
                'context': updated_context,
                'conversation_state': response_data.get('state', 'active')
            }
            
        except Exception as e:
            logger.error(f"Error processing message: {e}")
            return self.get_error_response(session_id, str(e))

    def classify_intent_advanced(self, message: str, context: Dict) -> Dict[str, Any]:
        """Advanced intent classification with context awareness"""
        message_lower = message.lower()
        intent_scores = {}
        
        # Pattern-based classification with context
        for intent, config in self.intent_patterns.items():
            score = 0.0
            
            # Check main patterns
            for pattern in config['patterns']:
                if re.search(pattern, message_lower):
                    score += 0.4
            
            # Context indicators boost
            for indicator in config.get('context_indicators', []):
                if indicator in message_lower:
                    score += 0.2
            
            # Confidence boosters
            for booster in config.get('confidence_boost', []):
                if booster in message_lower:
                    score += 0.3
            
            # Context continuity
            if context.get('active_intent') == intent:
                score += 0.3
            
            intent_scores[intent] = min(score, 1.0)
        
        # Get highest scoring intent
        if intent_scores:
            best_intent = max(intent_scores.items(), key=lambda x: x[1])
            if best_intent[1] > 0.3:
                return {'intent': best_intent[0], 'confidence': best_intent[1]}
        
        # Fallback to conversation context
        if context.get('active_flow'):
            return {'intent': context['active_flow'], 'confidence': 0.5}
        
        return {'intent': 'general', 'confidence': 0.2}

    def extract_entities_advanced(self, message: str, intent: str, context: Dict) -> Dict[str, Any]:
        """Advanced entity extraction with intent-specific patterns"""
        entities = {}
        
        # Location extraction with multiple patterns
        location_patterns = [
            r'\b(?:in|at|near|around|from)\s+([A-Za-z\s,]+?)(?:\s|$|,|\.|!|\?)',
            r'\b([A-Za-z\s]+?)(?:\s+(?:city|area|district|province|town|village))\b',
            r'\b(dikwella|matara|colombo|kandy|galle|jaffna|negombo|anuradhapura)\b'
        ]
        
        for pattern in location_patterns:
            match = re.search(pattern, message, re.IGNORECASE)
            if match:
                location = match.group(1).strip()
                if len(location) > 2 and location.lower() not in ['the', 'and', 'for', 'with']:
                    entities['location'] = location
                    break
        
        # Skills extraction with expanded vocabulary
        skills_vocabulary = {
            'plumbing': ['plumber', 'plumbing', 'pipes', 'water', 'leak', 'drain', 'toilet', 'sink'],
            'electrical': ['electrician', 'electrical', 'wiring', 'lights', 'power', 'electric', 'circuit'],
            'carpentry': ['carpenter', 'wood', 'furniture', 'cabinet', 'door', 'window', 'shelf'],
            'cleaning': ['cleaner', 'cleaning', 'clean', 'housekeeping', 'maid', 'janitor'],
            'gardening': ['gardener', 'garden', 'plants', 'lawn', 'landscaping', 'yard'],
            'painting': ['painter', 'painting', 'paint', 'wall', 'color', 'brush'],
            'construction': ['construction', 'building', 'renovation', 'contractor', 'mason'],
            'automotive': ['mechanic', 'car', 'vehicle', 'auto', 'engine', 'repair']
        }
        
        found_skills = []
        for skill_category, keywords in skills_vocabulary.items():
            for keyword in keywords:
                if keyword.lower() in message.lower():
                    found_skills.append(skill_category)
                    break
        
        if found_skills:
            entities['skills'] = list(set(found_skills))
        
        # Budget/rate extraction
        budget_patterns = [
            r'(?:budget|pay|rate|cost|price|charge).*?[\$₨LKR]*\s*(\d+(?:[-\s]*\d+)?)',
            r'[\$₨LKR]\s*(\d+(?:[-\s]*\d+)?)',
            r'(\d+(?:[-\s]*\d+)?)\s*(?:dollars|rupees|lkr|per hour|hourly)',
        ]
        
        for pattern in budget_patterns:
            match = re.search(pattern, message, re.IGNORECASE)
            if match:
                entities['budget'] = match.group(1).replace(' ', '-')
                break
        
        return entities

    def generate_intelligent_response(self, message: str, intent: str, entities: Dict, 
                                    session_data: Dict, sentiment: Dict, user_prefs: Dict) -> Dict[str, Any]:
        """Generate intelligent, context-aware responses"""
        
        context = session_data.get('context', {})
        
        # Check for active conversation flows
        if context.get('registration_step'):
            return self.handle_registration_flow(message, context, sentiment)
        
        if context.get('search_step'):
            return self.handle_search_flow(message, context, entities, sentiment)
        
        # Detect emotional state and respond appropriately
        emotional_response = self.get_emotional_response(sentiment)
        
        # Generate response based on intent
        if intent == 'registration':
            return self.start_registration_flow(entities, sentiment, user_prefs)
        
        elif intent == 'laborer_search':
            return self.start_laborer_search(entities, sentiment, user_prefs)
        
        elif intent == 'job_search':
            return self.start_job_search(entities, sentiment, user_prefs)
        
        elif intent == 'system_navigation':
            return self.handle_system_navigation(message, entities)
        
        elif intent == 'help':
            return self.provide_contextual_help(message, context, sentiment)
        
        elif intent == 'booking':
            return self.handle_booking_intent(entities, context)
        
        else:
            return self.handle_general_conversation(message, context, sentiment, user_prefs)

    def get_emotional_response(self, sentiment: Dict) -> str:
        """Generate empathetic responses based on emotional analysis"""
        emotions = sentiment.get('emotions', {})
        sentiment_score = sentiment.get('sentiment', 0)
        
        if 'frustration' in emotions:
            return random.choice(self.response_templates['empathy_responses']['frustrated'])
        elif 'confusion' in emotions:
            return random.choice(self.response_templates['empathy_responses']['confused'])
        elif 'excitement' in emotions or sentiment_score > 0.3:
            return random.choice(self.response_templates['empathy_responses']['excited'])
        elif sentiment_score < -0.3:
            return "I sense you might be having some concerns. I'm here to help make things better!"
        
        return ""

    def start_laborer_search(self, entities: Dict, sentiment: Dict, user_prefs: Dict) -> Dict[str, Any]:
        """Start intelligent laborer search"""
        
        emotional_prefix = self.get_emotional_response(sentiment)
        
        location = entities.get('location')
        skills = entities.get('skills', [])
        
        response = f"{emotional_prefix}\n\n" if emotional_prefix else ""
        response += "Perfect! I'd love to help you find the right professional for your needs! 🔍\n\n"
        
        if location and skills:
            # Start search immediately
            search_results = self.search_laborers_intelligent(location, skills, entities.get('budget'))
            if search_results:
                response += f"Great news! I found {len(search_results)} skilled {', '.join(skills)} specialists in {location}:\n\n"
                for i, laborer in enumerate(search_results[:3], 1):
                    response += f"{i}. **{laborer['name']}** - {laborer['experience_years']} years experience, ${laborer['hourly_rate']}/hour\n"
                    response += f"   Skills: {', '.join(laborer['skills'])}\n"
                    response += f"   Rating: {laborer['rating']}/5 ({laborer['total_reviews']} reviews)\n\n"
                
                response += "Would you like me to:\n• Show contact details for any of these professionals\n• Search for more options\n• Help you post a job request"
                
                return {
                    'response': response,
                    'state': 'search_results',
                    'actions': [{'type': 'navigate', 'url': '/laborers', 'params': {'location': location, 'skills': skills}}],
                    'suggestions': ['Show contact details', 'More options', 'Post job request']
                }
        
        if not location:
            response += "First, could you tell me your location (city/area)? "
        
        if not skills:
            response += "\n\nWhat type of service do you need? For example:\n"
            response += "• Plumbing (pipes, leaks, toilets)\n"
            response += "• Electrical (wiring, lights, power issues)\n"
            response += "• Carpentry (furniture, doors, cabinets)\n"
            response += "• Cleaning (house cleaning, deep cleaning)\n"
            response += "• Or any other service you have in mind!"
        
        return {
            'response': response,
            'state': 'laborer_search',
            'expected_input': 'skills' if not skills else 'location',
            'suggestions': ['plumbing', 'electrical', 'carpentry', 'cleaning'] if not skills else [],
            'actions': []
        }

    def search_laborers_intelligent(self, location: str, skills: List[str], budget: str = None) -> List[Dict]:
        """Intelligent laborer search with API integration"""
        try:
            # Prepare search parameters
            params = {
                'location': location,
                'skills': ','.join(skills)
            }
            
            if budget:
                # Extract numeric budget
                budget_match = re.search(r'(\d+)', budget)
                if budget_match:
                    params['budget'] = budget_match.group(1)
            
            # Call Laravel API
            response = requests.get(
                f"{self.api_url}/api/chatbot/search-laborers",
                params=params,
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                return data.get('data', [])
            
        except Exception as e:
            logger.error(f"Error searching laborers: {e}")
        
        # Fallback mock data
        return self.generate_mock_laborers(location, skills)

    def generate_mock_laborers(self, location: str, skills: List[str]) -> List[Dict]:
        """Generate mock laborer data for demonstration"""
        skill_name = skills[0] if skills else 'general'
        
        return [
            {
                'id': 1,
                'name': f'John {skill_name.title()}',
                'skills': skills or ['general'],
                'hourly_rate': 25,
                'experience_years': 5,
                'rating': 4.8,
                'total_reviews': 23,
                'phone': '+94 77 123 4567',
                'address': location
            },
            {
                'id': 2,
                'name': f'Sarah {skill_name.title()}Pro',
                'skills': skills or ['general'],
                'hourly_rate': 30,
                'experience_years': 7,
                'rating': 4.9,
                'total_reviews': 41,
                'phone': '+94 71 234 5678',
                'address': location
            }
        ]

    def load_session_context(self, session_id: str) -> Dict:
        """Load session context from storage"""
        if not session_id:
            return {'context': {}}
        
        try:
            session_file = os.path.join(self.session_dir, f"{session_id}.json")
            if os.path.exists(session_file):
                with open(session_file, 'r', encoding='utf-8') as f:
                    return json.load(f)
        except Exception as e:
            logger.error(f"Error loading session: {e}")
        
        return {'context': {}}

    def save_session_context(self, session_id: str, context: Dict):
        """Save session context to storage"""
        if not session_id:
            return
        
        try:
            session_file = os.path.join(self.session_dir, f"{session_id}.json")
            session_data = {
                'context': context,
                'last_activity': datetime.now().isoformat()
            }
            
            with open(session_file, 'w', encoding='utf-8') as f:
                json.dump(session_data, f, indent=2, ensure_ascii=False)
        except Exception as e:
            logger.error(f"Error saving session: {e}")

    def load_user_preferences(self, session_id: str) -> Dict:
        """Load user preferences from memory"""
        # This would normally load from the database
        return {}

    def update_conversation_memory(self, session_id: str, user_message: str, bot_response: str,
                                 intent: str, entities: Dict, sentiment: Dict, feedback: str = None):
        """Update conversation memory for learning"""
        try:
            self.memory.add_conversation(
                session_id, user_message, bot_response, intent, entities, 
                {}, sentiment.get('sentiment', 0.0)
            )
        except Exception as e:
            logger.error(f"Error updating conversation memory: {e}")

    def learn_from_conversation(self, session_id: str, message: str, intent: str, entities: Dict, user_prefs: Dict):
        """Learn from current conversation"""
        try:
            # Learn location preference
            if entities.get('location'):
                self.memory.learn_user_preference(session_id, 'location', entities['location'], 0.7)
            
            # Learn skill preferences
            if entities.get('skills'):
                for skill in entities['skills']:
                    self.memory.learn_user_preference(session_id, 'preferred_skill', skill, 0.6)
        except Exception as e:
            logger.error(f"Error learning from conversation: {e}")

    def update_session_context(self, context: Dict, intent: str, entities: Dict, response_data: Dict) -> Dict:
        """Update session context with new information"""
        context['last_intent'] = intent
        context['last_entities'] = entities
        context['active_intent'] = intent
        
        if response_data.get('state'):
            context['active_flow'] = response_data['state']
        
        return context

    def get_error_response(self, session_id: str, error: str) -> Dict[str, Any]:
        """Generate error response"""
        return {
            'reply': "I'm sorry, I encountered an issue. Let me try to help you in a different way. What would you like to do?",
            'intent': 'error',
            'entities': {},
            'session_id': session_id,
            'context': {}
        }

    # Placeholder methods for additional functionality
    def start_registration_flow(self, entities: Dict, sentiment: Dict, user_prefs: Dict) -> Dict[str, Any]:
        """Start registration flow (to be implemented)"""
        return {'response': "I'd be happy to help you register! Let me guide you through the process.", 'state': 'registration'}

    def start_job_search(self, entities: Dict, sentiment: Dict, user_prefs: Dict) -> Dict[str, Any]:
        """Start job search flow (to be implemented)"""
        return {'response': "Let me help you find job opportunities in your area!", 'state': 'job_search'}

    def handle_registration_flow(self, message: str, context: Dict, sentiment: Dict) -> Dict[str, Any]:
        """Handle registration conversation flow (to be implemented)"""
        return {'response': "Continuing with registration...", 'state': 'registration'}

    def handle_search_flow(self, message: str, context: Dict, entities: Dict, sentiment: Dict) -> Dict[str, Any]:
        """Handle search conversation flow (to be implemented)"""
        return {'response': "Continuing with search...", 'state': 'search'}

    def handle_system_navigation(self, message: str, entities: Dict) -> Dict[str, Any]:
        """Handle system navigation requests (to be implemented)"""
        return {'response': "I can help you navigate to different sections of the platform.", 'actions': []}

    def provide_contextual_help(self, message: str, context: Dict, sentiment: Dict) -> Dict[str, Any]:
        """Provide contextual help (to be implemented)"""
        return {'response': random.choice(self.response_templates['welcome'])}

    def handle_booking_intent(self, entities: Dict, context: Dict) -> Dict[str, Any]:
        """Handle booking intentions (to be implemented)"""
        return {'response': "I can help you with booking services. Let me guide you through the process.", 'state': 'booking'}

    def handle_general_conversation(self, message: str, context: Dict, sentiment: Dict, user_prefs: Dict) -> Dict[str, Any]:
        """Handle general conversation (to be implemented)"""
        return {'response': random.choice(self.response_templates['welcome'])}

# Example usage
if __name__ == "__main__":
    chatbot = IntelligentChatbot()
    
    # Test the chatbot
    test_messages = [
        "hi",
        "i need a plumber",
        "i am in dikwella, matara, srilanka"
    ]
    
    session_id = "test_session_123"
    
    for message in test_messages:
        print(f"User: {message}")
        response = chatbot.process_message(message, session_id)
        print(f"Bot: {response['reply']}")
        print(f"Intent: {response['intent']} (confidence: {response['confidence']})")
        print("-" * 50)