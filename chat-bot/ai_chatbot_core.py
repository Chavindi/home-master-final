import json
import os
import logging
import random
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
import re

# Optional dependencies with fallbacks
try:
    import numpy as np
    NUMPY_AVAILABLE = True
except ImportError:
    NUMPY_AVAILABLE = False
    logging.warning("NumPy not available, using basic similarity calculations")

try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
    import pickle
    SKLEARN_AVAILABLE = True
except ImportError:
    SKLEARN_AVAILABLE = False
    logging.warning("Scikit-learn not available, using basic pattern matching")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class AIChatbotCore:
    """
    Core AI-powered chatbot with database access and learning capabilities
    """
    
    def __init__(self):
        self.session_dir = 'sessions'
        self.models_dir = 'models'
        self.knowledge_base_file = 'knowledge_base.json'
        self.conversation_history_file = 'conversation_history.json'
        
        # Create directories
        os.makedirs(self.session_dir, exist_ok=True)
        os.makedirs(self.models_dir, exist_ok=True)
        
        # Initialize components
        self.vectorizer = self.load_or_create_vectorizer()
        self.knowledge_base = self.load_knowledge_base()
        self.conversation_history = self.load_conversation_history()
        self.navigation_map = self.create_navigation_map()
        
        # Learning parameters
        self.learning_rate = 0.1
        self.confidence_threshold = 0.7
        
    def load_or_create_vectorizer(self):
        """Load existing vectorizer or create new one with fallback for missing sklearn"""
        if not SKLEARN_AVAILABLE:
            logger.info("Sklearn not available, using basic pattern matching")
            return None
            
        vectorizer_path = os.path.join(self.models_dir, 'vectorizer.pkl')
        if os.path.exists(vectorizer_path):
            try:
                with open(vectorizer_path, 'rb') as f:
                    return pickle.load(f)
            except Exception as e:
                logger.warning(f"Could not load vectorizer: {e}")
        
        # Create new vectorizer
        try:
            vectorizer = TfidfVectorizer(
                max_features=1000,
                stop_words='english',
                ngram_range=(1, 2)
            )
            return vectorizer
        except Exception as e:
            logger.error(f"Could not create vectorizer: {e}")
            return None
    
    def load_knowledge_base(self):
        """Load knowledge base from file"""
        kb_path = os.path.join(self.models_dir, self.knowledge_base_file)
        if os.path.exists(kb_path):
            try:
                with open(kb_path, 'r', encoding='utf-8') as f:
                    return json.load(f)
            except:
                pass
        
        # Initialize with basic knowledge
        return {
            'intents': {
                'search_laborers': {
                    'patterns': ['find', 'need', 'looking for', 'search', 'hire', 'plumber', 'electrician'],
                    'responses': [],
                    'confidence': 0.8
                },
                'search_jobs': {
                    'patterns': ['job', 'work', 'employment', 'opportunity', 'post job'],
                    'responses': [],
                    'confidence': 0.8
                },
                'registration': {
                    'patterns': ['register', 'sign up', 'create account'],
                    'responses': [],
                    'confidence': 0.8
                },
                'booking': {
                    'patterns': ['book', 'schedule', 'appointment', 'hire'],
                    'responses': [],
                    'confidence': 0.8
                },
                'general_help': {
                    'patterns': ['help', 'support', 'question', 'hi', 'hello'],
                    'responses': [],
                    'confidence': 0.8
                }
            },
            'entities': {
                'skills': ['plumbing', 'electrical', 'cleaning', 'gardening', 'carpentry'],
                'locations': ['colombo', 'kandy', 'galle', 'jaffna'],
                'budget_ranges': ['$50-100', '$100-200', '$200+', 'negotiable']
            },
            'navigation_paths': {
                'laborers': '/laborers',
                'jobs': '/jobs',
                'registration': '/register',
                'booking': '/booking',
                'profile': '/profile',
                'services': '/services'
            }
        }
    
    def load_conversation_history(self):
        """Load conversation history for learning"""
        history_path = os.path.join(self.models_dir, self.conversation_history_file)
        if os.path.exists(history_path):
            try:
                with open(history_path, 'r', encoding='utf-8') as f:
                    return json.load(f)
            except:
                pass
        return []
    
    def create_navigation_map(self):
        """Create navigation map for different sections"""
        return {
            'laborers': {
                'path': '/laborers',
                'description': 'Browse available laborers and their profiles',
                'actions': ['search', 'filter', 'view_profile', 'contact'],
                'data_sources': ['laborer_profiles', 'reviews', 'ratings']
            },
            'jobs': {
                'path': '/jobs',
                'description': 'Find job opportunities and post new jobs',
                'actions': ['search', 'post', 'apply', 'manage'],
                'data_sources': ['jobs', 'applications', 'categories']
            },
            'services': {
                'path': '/services',
                'description': 'Browse service categories and offerings',
                'actions': ['browse', 'book', 'compare'],
                'data_sources': ['service_categories', 'service_providers']
            },
            'booking': {
                'path': '/booking',
                'description': 'Book appointments and manage bookings',
                'actions': ['book', 'schedule', 'cancel', 'reschedule'],
                'data_sources': ['bookings', 'availability', 'calendar']
            },
            'profile': {
                'path': '/profile',
                'description': 'Manage user profile and settings',
                'actions': ['view', 'edit', 'update', 'delete'],
                'data_sources': ['users', 'preferences', 'history']
            }
        }
    
    def classify_intent(self, message: str) -> Dict[str, Any]:
        """Classify user intent using AI"""
        message_lower = message.lower()
        
        # Calculate similarity with known patterns
        intent_scores = {}
        for intent_name, intent_data in self.knowledge_base['intents'].items():
            patterns = intent_data['patterns']
            max_similarity = 0
            
            for pattern in patterns:
                similarity = self.calculate_similarity(message_lower, pattern)
                max_similarity = max(max_similarity, similarity)
            
            intent_scores[intent_name] = max_similarity * intent_data['confidence']
        
        # Find best intent
        best_intent = max(intent_scores.items(), key=lambda x: x[1])
        
        return {
            'intent': best_intent[0],
            'confidence': best_intent[1],
            'scores': intent_scores
        }
    
    def extract_entities(self, message: str) -> Dict[str, Any]:
        """Extract entities from message"""
        print(f"DEBUG: extract_entities called with: '{message}'")
        entities = {}
        message_lower = message.lower()
        print(f"DEBUG: message_lower: '{message_lower}'")
        
        # Extract skills with mapping
        skills_mapping = {
            'plumbing': ['plumbing', 'plumber'],
            'electrical': ['electrical', 'electrician'],
            'cleaning': ['cleaning', 'cleaner'],
            'gardening': ['gardening', 'gardener'],
            'carpentry': ['carpentry', 'carpenter']
        }
        
        found_skills = []
        for skill_type, keywords in skills_mapping.items():
            for keyword in keywords:
                if keyword in message_lower:
                    found_skills.append(skill_type)
                    break  # Found one keyword for this skill type, move to next
        
        if found_skills:
            entities['skills'] = found_skills
        
        # Extract locations
        found_locations = []
        for location in self.knowledge_base['entities']['locations']:
            if location in message_lower:
                found_locations.append(location)
        if found_locations:
            entities['locations'] = found_locations
        
        # Extract budget
        for budget_range in self.knowledge_base['entities']['budget_ranges']:
            if budget_range.lower() in message_lower:
                entities['budget'] = budget_range
                break
        
        # Also check for budget patterns like "$100-200"
        if '$' in message_lower:
            print(f"DEBUG: Found $ in message: {message_lower}")
            # Simple budget extraction
            if '$50-100' in message_lower or '$50-100' in message:
                entities['budget'] = '$50-100'
                print(f"DEBUG: Set budget to $50-100")
            elif '$100-200' in message_lower or '$100-200' in message:
                entities['budget'] = '$100-200'
                print(f"DEBUG: Set budget to $100-200")
            elif '$200+' in message_lower or '$200+' in message:
                entities['budget'] = '$200+'
                print(f"DEBUG: Set budget to $200+")
            elif 'budget' in message_lower:
                print(f"DEBUG: Found 'budget' in message, trying regex")
                # Extract any dollar amount mentioned with budget
                import re
                budget_match = re.search(r'\$(\d+)(?:-(\d+))?', message)
                if budget_match:
                    if budget_match.group(2):
                        entities['budget'] = f"${budget_match.group(1)}-{budget_match.group(2)}"
                        print(f"DEBUG: Set budget via regex to {entities['budget']}")
                    else:
                        entities['budget'] = f"${budget_match.group(1)}+"
                        print(f"DEBUG: Set budget via regex to {entities['budget']}")
        
        # Additional budget extraction for common patterns
        if 'budget' in message_lower and '$' in message_lower:
            # Look for patterns like "budget $100-200" or "$100-200 budget"
            import re
            budget_patterns = [
                r'budget.*?\$(\d+)(?:-(\d+))?',
                r'\$(\d+)(?:-(\d+))?.*?budget'
            ]
            for pattern in budget_patterns:
                match = re.search(pattern, message_lower)
                if match:
                    if match.group(2):
                        entities['budget'] = f"${match.group(1)}-{match.group(2)}"
                    else:
                        entities['budget'] = f"${match.group(1)}+"
                    break
        
        return entities
    
    def calculate_similarity(self, text1: str, text2: str) -> float:
        """Calculate similarity between two texts"""
        try:
            # Simple cosine similarity using TF-IDF
            texts = [text1, text2]
            tfidf_matrix = self.vectorizer.fit_transform(texts)
            similarity = cosine_similarity(tfidf_matrix[0:1], tfidf_matrix[1:2])[0][0]
            return similarity
        except:
            # Fallback to simple word overlap
            words1 = set(text1.split())
            words2 = set(text2.split())
            if not words1 or not words2:
                return 0.0
            intersection = words1.intersection(words2)
            union = words1.union(words2)
            return len(intersection) / len(union)
    
    def learn_from_conversation(self, user_message: str, bot_response: str, intent: str, entities: Dict[str, Any]):
        """Learn from conversation to improve future responses"""
        # Add to conversation history
        conversation_entry = {
            'timestamp': datetime.now().isoformat(),
            'user_message': user_message,
            'bot_response': bot_response,
            'intent': intent,
            'entities': entities,
            'confidence': 0.8
        }
        
        self.conversation_history.append(conversation_entry)
        
        # Update knowledge base patterns
        if intent in self.knowledge_base['intents']:
            words = user_message.lower().split()
            for word in words:
                if len(word) > 3 and word not in self.knowledge_base['intents'][intent]['patterns']:
                    self.knowledge_base['intents'][intent]['patterns'].append(word)
        
        # Save updated knowledge
        self.save_knowledge_base()
        self.save_conversation_history()
    
    def save_knowledge_base(self):
        """Save knowledge base to file"""
        kb_path = os.path.join(self.models_dir, self.knowledge_base_file)
        try:
            with open(kb_path, 'w', encoding='utf-8') as f:
                json.dump(self.knowledge_base, f, ensure_ascii=False, indent=2)
        except Exception as e:
            logger.error(f"Error saving knowledge base: {e}")
    
    def save_conversation_history(self):
        """Save conversation history to file"""
        history_path = os.path.join(self.models_dir, self.conversation_history_file)
        try:
            with open(history_path, 'w', encoding='utf-8') as f:
                json.dump(self.conversation_history, f, ensure_ascii=False, indent=2)
        except Exception as e:
            logger.error(f"Error saving conversation history: {e}")
    
    def load_session_context(self, session_id: str) -> Dict[str, Any]:
        """Load session context from file"""
        try:
            session_file = os.path.join(self.session_dir, f"{session_id}.json")
            if os.path.exists(session_file):
                with open(session_file, 'r', encoding='utf-8') as f:
                    context = json.load(f)
                    if 'timestamp' in context:
                        last_activity = datetime.fromisoformat(context['timestamp'])
                        if datetime.now() - last_activity < timedelta(hours=24):
                            return context
            return {}
        except Exception as e:
            logger.error(f"Error loading session context: {e}")
            return {}
    
    def save_session_context(self, session_id: str, context: Dict[str, Any]):
        """Save session context to file"""
        try:
            session_file = os.path.join(self.session_dir, f"{session_id}.json")
            context['timestamp'] = datetime.now().isoformat()
            with open(session_file, 'w', encoding='utf-8') as f:
                json.dump(context, f, ensure_ascii=False, indent=2)
        except Exception as e:
            logger.error(f"Error saving session context: {e}")
