import json
import os
import logging
import random
import sqlite3
from datetime import datetime, timedelta
from typing import Dict, List, Any, Optional
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import pickle
import re

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class AIChatbot:
    """
    AI-powered chatbot with database access, navigation capabilities, and continuous learning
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
        
        # Database connection
        self.db_path = '../database/database.sqlite'
        
        # Learning parameters
        self.learning_rate = 0.1
        self.confidence_threshold = 0.7
        
    def load_or_create_vectorizer(self):
        """Load existing vectorizer or create new one"""
        vectorizer_path = os.path.join(self.models_dir, 'vectorizer.pkl')
        if os.path.exists(vectorizer_path):
            try:
                with open(vectorizer_path, 'rb') as f:
                    return pickle.load(f)
            except:
                pass
        
        # Create new vectorizer
        vectorizer = TfidfVectorizer(
            max_features=1000,
            stop_words='english',
            ngram_range=(1, 2)
        )
        return vectorizer
    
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
                    'patterns': ['find', 'need', 'looking for', 'search', 'hire'],
                    'responses': [],
                    'confidence': 0.8
                },
                'search_jobs': {
                    'patterns': ['job', 'work', 'employment', 'opportunity'],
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
                    'patterns': ['help', 'support', 'question'],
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
    
    def get_database_connection(self):
        """Get database connection"""
        try:
            # Try Laravel database first
            import mysql.connector
            connection = mysql.connector.connect(
                host='localhost',
                user='root',
                password='',
                database='home_master'
            )
            return connection
        except:
            try:
                # Fallback to SQLite
                return sqlite3.connect(self.db_path)
            except:
                logger.error("Could not connect to database")
                return None
    
    def query_database(self, query: str, params: tuple = None):
        """Execute database query and return results"""
        connection = self.get_database_connection()
        if not connection:
            return []
        
        try:
            cursor = connection.cursor(dictionary=True)
            cursor.execute(query, params or ())
            results = cursor.fetchall()
            cursor.close()
            connection.close()
            return results
        except Exception as e:
            logger.error(f"Database query error: {e}")
            return []
    
    def search_laborers(self, skills: List[str] = None, location: str = None, budget: str = None):
        """Search laborers from database"""
        query = """
        SELECT 
            lp.id,
            lp.name,
            lp.skills,
            lp.experience_years,
            lp.hourly_rate,
            lp.location,
            lp.rating,
            lp.availability,
            u.email,
            u.phone
        FROM laborer_profiles lp
        JOIN users u ON lp.user_id = u.id
        WHERE lp.is_active = 1
        """
        
        params = []
        if skills:
            skills_condition = " OR ".join([f"lp.skills LIKE %s" for _ in skills])
            query += f" AND ({skills_condition})"
            params.extend([f"%{skill}%" for skill in skills])
        
        if location:
            query += " AND lp.location LIKE %s"
            params.append(f"%{location}%")
        
        if budget:
            # Parse budget range and filter by hourly rate
            if '$50-100' in budget:
                query += " AND lp.hourly_rate BETWEEN 50 AND 100"
            elif '$100-200' in budget:
                query += " AND lp.hourly_rate BETWEEN 100 AND 200"
            elif '$200+' in budget:
                query += " AND lp.hourly_rate >= 200"
        
        query += " ORDER BY lp.rating DESC, lp.experience_years DESC"
        
        return self.query_database(query, tuple(params))
    
    def search_jobs(self, category: str = None, location: str = None, budget: str = None):
        """Search jobs from database"""
        query = """
        SELECT 
            j.id,
            j.title,
            j.description,
            j.category,
            j.budget,
            j.location,
            j.status,
            j.created_at,
            u.name as client_name,
            u.email as client_email
        FROM jobs j
        JOIN users u ON j.user_id = u.id
        WHERE j.status = 'open'
        """
        
        params = []
        if category:
            query += " AND j.category LIKE %s"
            params.append(f"%{category}%")
        
        if location:
            query += " AND j.location LIKE %s"
            params.append(f"%{location}%")
        
        if budget:
            if '$50-100' in budget:
                query += " AND j.budget BETWEEN 50 AND 100"
            elif '$100-200' in budget:
                query += " AND j.budget BETWEEN 100 AND 200"
            elif '$200+' in budget:
                query += " AND j.budget >= 200"
        
        query += " ORDER BY j.created_at DESC"
        
        return self.query_database(query, tuple(params))
    
    def get_service_categories(self):
        """Get service categories from database"""
        query = """
        SELECT 
            id,
            name,
            description,
            icon,
            is_active
        FROM service_categories
        WHERE is_active = 1
        ORDER BY name
        """
        return self.query_database(query)
    
    def get_user_profile(self, user_id: int):
        """Get user profile from database"""
        query = """
        SELECT 
            u.id,
            u.name,
            u.email,
            u.phone,
            u.created_at,
            lp.skills,
            lp.experience_years,
            lp.hourly_rate,
            lp.location
        FROM users u
        LEFT JOIN laborer_profiles lp ON u.id = lp.user_id
        WHERE u.id = %s
        """
        return self.query_database(query, (user_id,))
    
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
        entities = {}
        message_lower = message.lower()
        
        # Extract skills
        found_skills = []
        for skill in self.knowledge_base['entities']['skills']:
            if skill in message_lower:
                found_skills.append(skill)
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
        
        # Extract other entities using regex
        # Phone numbers
        phone_pattern = r'\b\d{3}[-.]?\d{3}[-.]?\d{4}\b'
        phones = re.findall(phone_pattern, message)
        if phones:
            entities['phones'] = phones
        
        # Email addresses
        email_pattern = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b'
        emails = re.findall(email_pattern, message)
        if emails:
            entities['emails'] = emails
        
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
    
    def determine_navigation_action(self, intent: str, entities: Dict[str, Any]) -> Dict[str, Any]:
        """Determine what action to take based on intent and entities"""
        navigation_action = {
            'action': 'respond',
            'section': None,
            'data': None,
            'message': None
        }
        
        if intent == 'search_laborers':
            navigation_action['action'] = 'search_laborers'
            navigation_action['section'] = 'laborers'
            navigation_action['data'] = {
                'skills': entities.get('skills', []),
                'location': entities.get('locations', [''])[0] if entities.get('locations') else None,
                'budget': entities.get('budget')
            }
        
        elif intent == 'search_jobs':
            navigation_action['action'] = 'search_jobs'
            navigation_action['section'] = 'jobs'
            navigation_action['data'] = {
                'category': entities.get('skills', [])[0] if entities.get('skills') else None,
                'location': entities.get('locations', [''])[0] if entities.get('locations') else None,
                'budget': entities.get('budget')
            }
        
        elif intent == 'registration':
            navigation_action['action'] = 'navigate'
            navigation_action['section'] = 'registration'
            navigation_action['message'] = 'I\'ll help you register. Let me take you to the registration page.'
        
        elif intent == 'booking':
            navigation_action['action'] = 'navigate'
            navigation_action['section'] = 'booking'
            navigation_action['message'] = 'I\'ll help you with booking. Let me take you to the booking section.'
        
        return navigation_action
    
    def execute_action(self, action: Dict[str, Any]) -> str:
        """Execute the determined action and return response"""
        action_type = action['action']
        
        if action_type == 'search_laborers':
            return self.execute_laborer_search(action['data'])
        
        elif action_type == 'search_jobs':
            return self.execute_job_search(action['data'])
        
        elif action_type == 'navigate':
            return self.execute_navigation(action['section'], action['message'])
        
        else:
            return self.generate_general_response()
    
    def execute_laborer_search(self, data: Dict[str, Any]) -> str:
        """Execute laborer search and return formatted results"""
        laborers = self.search_laborers(
            skills=data.get('skills'),
            location=data.get('location'),
            budget=data.get('budget')
        )
        
        if not laborers:
            return "I couldn't find any laborers matching your criteria. Would you like to try a broader search or post a job request?"
        
        # Format results
        response = f"I found {len(laborers)} laborers that match your criteria:\n\n"
        
        for i, laborer in enumerate(laborers[:5], 1):  # Show top 5
            response += f"{i}. **{laborer['name']}**\n"
            response += f"   - Skills: {laborer['skills']}\n"
            response += f"   - Experience: {laborer['experience_years']} years\n"
            response += f"   - Rate: ${laborer['hourly_rate']}/hour\n"
            response += f"   - Location: {laborer['location']}\n"
            response += f"   - Rating: {laborer['rating']}/5\n\n"
        
        response += "Would you like me to:\n"
        response += "1. Show more details about any specific laborer\n"
        response += "2. Help you contact them\n"
        response += "3. Search with different criteria\n"
        response += "4. Navigate to the laborers section"
        
        return response
    
    def execute_job_search(self, data: Dict[str, Any]) -> str:
        """Execute job search and return formatted results"""
        jobs = self.search_jobs(
            category=data.get('category'),
            location=data.get('location'),
            budget=data.get('budget')
        )
        
        if not jobs:
            return "I couldn't find any jobs matching your criteria. Would you like to post a new job or try different search terms?"
        
        # Format results
        response = f"I found {len(jobs)} jobs that match your criteria:\n\n"
        
        for i, job in enumerate(jobs[:5], 1):  # Show top 5
            response += f"{i}. **{job['title']}**\n"
            response += f"   - Category: {job['category']}\n"
            response += f"   - Budget: ${job['budget']}\n"
            response += f"   - Location: {job['location']}\n"
            response += f"   - Posted: {job['created_at']}\n\n"
        
        response += "Would you like me to:\n"
        response += "1. Show more details about any specific job\n"
        response += "2. Help you apply for a job\n"
        response += "3. Post a new job\n"
        response += "4. Navigate to the jobs section"
        
        return response
    
    def execute_navigation(self, section: str, message: str) -> str:
        """Execute navigation action"""
        if section in self.navigation_map:
            nav_info = self.navigation_map[section]
            response = f"{message}\n\n"
            response += f"I'm taking you to the {section} section.\n"
            response += f"Path: {nav_info['path']}\n"
            response += f"Description: {nav_info['description']}\n\n"
            response += f"Available actions: {', '.join(nav_info['actions'])}"
            return response
        else:
            return f"I'll help you navigate to the {section} section."
    
    def generate_general_response(self) -> str:
        """Generate general response when no specific action is determined"""
        responses = [
            "I'm here to help you with finding laborers, jobs, booking services, and more. What would you like to do?",
            "I can help you search for laborers, find job opportunities, book services, or manage your profile. What are you looking for?",
            "Let me know what you need help with - whether it's finding skilled professionals, job opportunities, or booking services."
        ]
        return random.choice(responses)
    
    def learn_from_conversation(self, user_message: str, bot_response: str, intent: str, entities: Dict[str, Any]):
        """Learn from conversation to improve future responses"""
        # Add to conversation history
        conversation_entry = {
            'timestamp': datetime.now().isoformat(),
            'user_message': user_message,
            'bot_response': bot_response,
            'intent': intent,
            'entities': entities,
            'confidence': 0.8  # Will be updated based on user feedback
        }
        
        self.conversation_history.append(conversation_entry)
        
        # Update knowledge base patterns
        if intent in self.knowledge_base['intents']:
            # Add new patterns if they don't exist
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
    
    def process_message(self, message: str, session_id: str = None) -> Dict[str, Any]:
        """Main method to process user message"""
        try:
            # Load session context
            context = {}
            if session_id:
                context = self.load_session_context(session_id)
            
            # Classify intent and extract entities
            intent_result = self.classify_intent(message)
            entities = self.extract_entities(message)
            
            intent = intent_result['intent']
            confidence = intent_result['confidence']
            
            # Determine action based on intent and entities
            navigation_action = self.determine_navigation_action(intent, entities)
            
            # Execute action
            response = self.execute_action(navigation_action)
            
            # Learn from this conversation
            self.learn_from_conversation(message, response, intent, entities)
            
            # Update context
            if session_id:
                context.update({
                    'last_intent': intent,
                    'last_entities': entities,
                    'last_action': navigation_action,
                    'last_message': message,
                    'confidence': confidence
                })
                self.save_session_context(session_id, context)
            
            return {
                'reply': response,
                'intent': intent,
                'entities': entities,
                'confidence': confidence,
                'action': navigation_action,
                'session_id': session_id
            }
            
        except Exception as e:
            logger.error(f"Error processing message: {e}")
            return {
                'reply': "I'm sorry, I encountered an error. Please try again.",
                'intent': 'error',
                'entities': {},
                'confidence': 0.0,
                'action': {'action': 'respond'},
                'session_id': session_id
            }
    
    def load_session_context(self, session_id: str) -> Dict[str, Any]:
        """Load session context from file"""
        try:
            session_file = os.path.join(self.session_dir, f"{session_id}.json")
            if os.path.exists(session_file):
                with open(session_file, 'r', encoding='utf-8') as f:
                    context = json.load(f)
                    # Check if session is expired (24 hours)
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
