import json
import re
import sqlite3
import requests
from typing import Dict, List, Optional, Tuple, Any
from datetime import datetime, timedelta
import logging
import os

# Optional dependencies with fallbacks
try:
    import torch
    import torch.nn as nn
    import torch.nn.functional as F
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False
    logging.warning("PyTorch not available, using rule-based responses only")

try:
    from transformers import AutoTokenizer, AutoModelForCausalLM, pipeline
    TRANSFORMERS_AVAILABLE = True
except ImportError:
    TRANSFORMERS_AVAILABLE = False
    logging.warning("Transformers not available, using rule-based responses only")

try:
    import numpy as np
    NUMPY_AVAILABLE = True
except ImportError:
    NUMPY_AVAILABLE = False
    logging.warning("NumPy not available, some features may be limited")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Import session manager
try:
    from session_manager import session_manager
    SESSION_MANAGER_AVAILABLE = True
except ImportError:
    SESSION_MANAGER_AVAILABLE = False
    logger.warning("Session manager not available, using basic session handling")

class EnhancedChatbot:
    def __init__(self, model_path: str = None, api_url: str = None, config: 'ChatbotConfig' = None):
        """
        Initialize the enhanced chatbot with LLM capabilities
        
        Args:
            model_path: Path to local model (optional)
            api_url: Laravel API URL for database operations
            config: Configuration object (optional)
        """
        # Load configuration
        if config is None:
            from config import get_config
            self.config = get_config()
        else:
            self.config = config
        
        # Override config with parameters if provided
        if api_url:
            self.config.API_URL = api_url
        if model_path:
            self.config.MODEL_PATH = model_path
        
        self.api_url = self.config.API_URL
        self.context = {}
        self.session_data = {}
        
        # Initialize session storage directory
        self.session_dir = os.path.join(os.path.dirname(__file__), 'sessions')
        os.makedirs(self.session_dir, exist_ok=True)
        
        # Initialize the model
        self.model = None
        self.tokenizer = None
        self.initialize_model(self.config.MODEL_PATH)
        
        # Intent classification patterns
        self.intent_patterns = {
            'registration': [
                r'\b(register|sign up|create account|join|new user|signup)\b',
                r'\b(want to register|need account|create profile)\b'
            ],
            'laborer_search': [
                r'\b(find|search|need|looking for|hire|get)\b.*\b(laborer|worker|helper|plumber|electrician|carpenter|cleaner|gardener)\b',
                r'\b(need help|want someone|require assistance)\b'
            ],
            'job_search': [
                r'\b(find|search|look for|need)\b.*\b(job|work|employment|opportunity)\b',
                r'\b(looking for work|need job|want to work)\b'
            ],
            'booking': [
                r'\b(book|schedule|appointment|hire|reserve)\b',
                r'\b(make booking|set appointment|arrange)\b'
            ],
            'help': [
                r'\b(help|support|assist|guide)\b',
                r'\b(what can you do|how does this work|explain)\b'
            ],
            'faq': [
                r'\b(how much|what is|when|where|why|how)\b',
                r'\b(price|cost|fee|charge|rate)\b'
            ]
        }
        
        # Registration flow states
        self.registration_states = {
            'initial': 'role_selection',
            'role_selection': 'user_details',
            'user_details': 'password',
            'password': 'confirmation',
            'confirmation': 'complete'
        }
        
        # Response templates
        self.response_templates = {
            'welcome': "Hello! I'm your Home Master assistant. I can help you with:\n\n" +
                      "* Registration (Customer or Laborer)\n" +
                      "* Finding laborers in your area\n" +
                      "* Finding jobs in your area\n" +
                      "* Booking services\n" +
                      "* General questions\n\n" +
                      "What would you like to do?",
            
            'registration_start': "Great! I can help you register. Are you registering as:\n\n" +
                                 "1. Customer - Looking for services\n" +
                                 "2. Laborer - Providing services\n\n" +
                                 "Please reply with 1 or 2:",
            
            'customer_details': "Perfect! Please provide your details in this format:\n\n" +
                               "Name, Email, Phone, Address\n\n" +
                               "Example: John Doe, john@email.com, +1234567890, 123 Main St, Colombo",
            
            'laborer_details': "Excellent! Please provide your details in this format:\n\n" +
                              "Name, Email, Phone, Address, Skills, Experience Years, Hourly Rate\n\n" +
                              "Example: Jane Smith, jane@email.com, +1234567890, 456 Oak St, Colombo, plumbing electrical, 5, 25",
            
            'password_request': "Now please create a password (minimum 8 characters):",
            
            'confirmation': "Please confirm your registration details:\n\n{details}\n\n" +
                           "Reply 'confirm' to proceed or 'cancel' to start over:",
            
            'registration_success': "Registration successful! Your account has been created.\n\n" +
                                   "You can now login with your email and password.\n" +
                                   "An OTP will be sent to your phone for verification.\n\n" +
                                   "How else can I help you?",
            
            'search_location': "I can help you find {search_type}! First, please provide your location (city/area):",
            
            'search_skills': "Great! What skills do you need? (e.g., plumbing, electrical, cleaning, gardening)",
            
            'search_budget': "What's your budget range? (e.g., $50-100, $100-200, or 'negotiable')",
            
            'search_rate': "What's your hourly rate? (e.g., $20, $30, or 'negotiable')",
            
            'no_results': "Sorry, I couldn't find any {search_type} matching your criteria. Try expanding your search area or skills.",
            
            'help_general': "I'm here to help! I can assist you with:\n\n" +
                           "* Registration (Customer or Laborer)\n" +
                           "* Finding laborers in your area\n" +
                           "* Finding jobs in your area\n" +
                           "* Job posting information\n" +
                           "* Booking and scheduling\n" +
                           "* General questions about our services\n\n" +
                           "What would you like help with?"
        }

    def process_message(self, message: str, session_id: str = None) -> Dict[str, Any]:
        """Main method to process user message with session management"""
        try:
            # Load session context
            session_data = {}
            if session_id and SESSION_MANAGER_AVAILABLE:
                session_data = session_manager.load_session(session_id)
            elif session_id:
                # Fallback to simple session handling
                session_data = self.load_simple_session(session_id)
            
            context = session_data.get('context', {})
            
            # Classify intent and extract entities
            intent = self.classify_intent(message)
            entities = self.extract_entities(message)
            
            # Generate response based on context and input
            if context.get('registration_step') or context.get('search_step'):
                # Continue existing flow
                response = self.get_rule_based_response(message, context)
            else:
                # New conversation or general response
                response = self.generate_response(message, context)
            
            # Update session context
            if session_id:
                context.update({
                    'last_message': message,
                    'last_intent': intent,
                    'last_entities': entities,
                    'message_count': session_data.get('message_count', 0) + 1
                })
                
                if SESSION_MANAGER_AVAILABLE:
                    session_manager.update_session_context(session_id, context)
                    session_manager.add_conversation_turn(session_id, message, response, intent, entities)
                else:
                    session_data['context'] = context
                    self.save_simple_session(session_id, session_data)
            
            return {
                'reply': response,
                'intent': intent,
                'entities': entities,
                'session_id': session_id,
                'context': context
            }
            
        except Exception as e:
            logger.error(f"Error processing message: {e}")
            return {
                'reply': "I'm sorry, I encountered an error. Please try again or contact support.",
                'intent': 'error',
                'entities': {},
                'session_id': session_id,
                'context': {}
            }
    
    def load_simple_session(self, session_id: str) -> Dict[str, Any]:
        """Simple session loading when session manager is not available"""
        try:
            session_file = os.path.join(self.session_dir, f"{session_id}.json")
            if os.path.exists(session_file):
                with open(session_file, 'r', encoding='utf-8') as f:
                    return json.load(f)
        except Exception as e:
            logger.error(f"Error loading simple session: {e}")
        
        return {
            'session_id': session_id,
            'context': {},
            'message_count': 0,
            'created_at': datetime.now().isoformat()
        }
    
    def save_simple_session(self, session_id: str, session_data: Dict[str, Any]) -> bool:
        """Simple session saving when session manager is not available"""
        try:
            session_file = os.path.join(self.session_dir, f"{session_id}.json")
            session_data['last_activity'] = datetime.now().isoformat()
            
            with open(session_file, 'w', encoding='utf-8') as f:
                json.dump(session_data, f, indent=2, ensure_ascii=False)
            return True
        except Exception as e:
            logger.error(f"Error saving simple session: {e}")
            return False

    def initialize_model(self, model_path: str = None):
        """Initialize the language model with fallback for missing dependencies"""
        try:
            # Check if ML dependencies are available
            if not TORCH_AVAILABLE or not TRANSFORMERS_AVAILABLE:
                logger.info("ML dependencies not available, using rule-based responses only")
                self.model = None
                self.tokenizer = None
                self.generator = None
                return
            
            # Try to initialize the model
            if model_path and os.path.exists(model_path):
                logger.info(f"Loading local model from {model_path}")
                self.tokenizer = AutoTokenizer.from_pretrained(model_path)
                self.model = AutoModelForCausalLM.from_pretrained(model_path)
            else:
                # Try to use a smaller, more reliable model
                model_name = self.config.MODEL_NAME if hasattr(self.config, 'MODEL_NAME') else 'microsoft/DialoGPT-small'
                logger.info(f"Attempting to load model: {model_name}")
                
                try:
                    self.tokenizer = AutoTokenizer.from_pretrained(model_name)
                    self.model = AutoModelForCausalLM.from_pretrained(model_name)
                    
                    # Create text generation pipeline
                    self.generator = pipeline(
                        'text-generation',
                        model=self.model,
                        tokenizer=self.tokenizer,
                        max_length=self.config.MAX_LENGTH if hasattr(self.config, 'MAX_LENGTH') else 100,
                        temperature=self.config.TEMPERATURE if hasattr(self.config, 'TEMPERATURE') else 0.7,
                        do_sample=self.config.DO_SAMPLE if hasattr(self.config, 'DO_SAMPLE') else True,
                        pad_token_id=self.tokenizer.eos_token_id
                    )
                    
                    logger.info("Model initialized successfully")
                    
                except Exception as e:
                    logger.warning(f"Failed to load model {model_name}: {e}")
                    logger.info("Falling back to rule-based responses")
                    self.model = None
                    self.tokenizer = None
                    self.generator = None
            
        except Exception as e:
            logger.error(f"Error initializing model: {e}")
            logger.info("Using rule-based responses only")
            self.model = None
            self.tokenizer = None
            self.generator = None

    def classify_intent(self, message: str) -> str:
        """Classify user intent based on message content"""
        message_lower = message.lower()
        
        for intent, patterns in self.intent_patterns.items():
            for pattern in patterns:
                if re.search(pattern, message_lower):
                    return intent
        
        return 'general'

    def extract_entities(self, message: str) -> Dict[str, Any]:
        """Extract entities from user message"""
        entities = {}
        
        # Extract location
        location_patterns = [
            r'\b(in|at|near|around)\s+([A-Za-z\s]+)\b',
            r'\b([A-Za-z\s]+)\s+(city|area|district|province)\b'
        ]
        
        for pattern in location_patterns:
            match = re.search(pattern, message, re.IGNORECASE)
            if match:
                entities['location'] = match.group(2) if match.group(2) else match.group(1)
                break
        
        # Extract skills
        skills = ['plumbing', 'electrical', 'cleaning', 'gardening', 'carpentry', 
                 'painting', 'construction', 'moving', 'assembly', 'repair']
        
        found_skills = []
        for skill in skills:
            if skill in message.lower():
                found_skills.append(skill)
        
        if found_skills:
            entities['skills'] = found_skills
        
        # Extract budget/rate
        budget_pattern = r'\$?(\d+(?:-\d+)?)'
        budget_match = re.search(budget_pattern, message)
        if budget_match:
            entities['budget'] = budget_match.group(1)
        
        return entities

    def generate_response(self, message: str, context: Dict = None) -> str:
        """Generate response using LLM or fallback to rule-based"""
        try:
            if self.model and self.generator:
                # Use LLM for response generation
                prompt = self.build_prompt(message, context)
                response = self.generator(prompt)[0]['generated_text']
                
                # Clean up response
                response = response.replace(prompt, '').strip()
                if not response:
                    return self.get_rule_based_response(message, context)
                
                return response
            else:
                return self.get_rule_based_response(message, context)
                
        except Exception as e:
            logger.error(f"Error generating LLM response: {e}")
            return self.get_rule_based_response(message, context)

    def build_prompt(self, message: str, context: Dict = None) -> str:
        """Build prompt for LLM"""
        system_prompt = "You are a helpful assistant for Home Master, a home services platform. "
        system_prompt += "You help users register, find laborers, find jobs, and get support. "
        system_prompt += "Be friendly, professional, and concise. "
        system_prompt += "If you don't know something, suggest contacting support.\n\n"
        
        if context:
            system_prompt += f"Context: {json.dumps(context)}\n\n"
        
        system_prompt += f"User: {message}\nAssistant:"
        
        return system_prompt

    def get_rule_based_response(self, message: str, context: Dict = None) -> str:
        """Generate rule-based response when LLM is not available"""
        intent = self.classify_intent(message)
        entities = self.extract_entities(message)
        
        # Check for registration flow first
        if context and context.get('registration_step'):
            response = self.handle_registration_flow(message, context)
            return response
        
        # Check for search flow first
        if context and context.get('search_step'):
            response = self.handle_search_flow(message, context)
            return response
        
        # Check for specific keywords and provide contextual responses
        message_lower = message.lower()
        
        # Registration intent
        if intent == 'registration' or any(word in message_lower for word in ['register', 'sign up', 'create account']):
            # Initialize registration flow
            context['registration_step'] = 'role_selection'
            return self.response_templates['registration_start']
        
        # Laborer search intent
        elif intent == 'laborer_search' or any(word in message_lower for word in ['need', 'find', 'looking for', 'want']) and any(word in message_lower for word in ['plumber', 'electrician', 'carpenter', 'cleaner', 'gardener', 'laborer', 'worker', 'help']):
            if entities.get('location'):
                # Initialize search flow
                context['search_type'] = 'laborer'
                context['search_location'] = entities['location']
                context['search_step'] = 'skills'
                return f"I can help you find laborers in {entities['location']}! What skills do you need? (e.g., plumbing, electrical, cleaning, gardening)"
            else:
                return self.response_templates['search_location'].format(search_type='laborers')
        
        # Job search intent
        elif intent == 'job_search' or any(word in message_lower for word in ['looking for work', 'need job', 'want to work', 'find job']):
            if entities.get('skills'):
                return f"I can help you find {', '.join(entities['skills'])} jobs! What's your location?"
            else:
                return self.response_templates['search_location'].format(search_type='jobs')
        
        # Help intent
        elif intent == 'help' or any(word in message_lower for word in ['help', 'support', 'assist']):
            return self.response_templates['help_general']
        
        # Booking intent
        elif intent == 'booking' or any(word in message_lower for word in ['book', 'schedule', 'appointment']):
            return ("To make a booking, you'll need to:\n\n" +
                   "1. Find a laborer you'd like to hire\n" +
                   "2. Contact them directly to discuss details\n" +
                   "3. Agree on terms and schedule\n" +
                   "4. Complete the booking through our platform\n\n" +
                   "Would you like me to help you find laborers in your area?")
        
        # FAQ responses
        elif any(word in message_lower for word in ['how much', 'price', 'cost', 'rate']):
            return "Our labor rates vary depending on the type of work and experience level. Plumbers typically charge $25-50/hour, electricians $30-60/hour, and general laborers $20-40/hour. Would you like me to help you find specific laborers in your area?"
        
        elif any(word in message_lower for word in ['how long', 'time', 'duration']):
            return "Job duration depends on the type and scope of work. Simple repairs might take 1-2 hours, while larger projects could take days. Would you like me to help you find laborers who can give you specific time estimates?"
        
        elif any(word in message_lower for word in ['payment', 'pay', 'money']):
            return "We support multiple payment methods including cash, online payments, and bank transfers. Payment is typically made after job completion, though some laborers may require a deposit for larger projects."
        
        # Default response
        else:
            return self.response_templates['welcome']

    def handle_registration_flow(self, message: str, context: Dict) -> str:
        """Handle the registration conversation flow"""
        step = context.get('registration_step', 'initial')
        
        if step == 'role_selection':
            if '1' in message or 'customer' in message.lower():
                context['registration_step'] = 'user_details'
                context['role'] = 'customer'
                return self.response_templates['customer_details']
            elif '2' in message or 'laborer' in message.lower():
                context['registration_step'] = 'user_details'
                context['role'] = 'laborer'
                return self.response_templates['laborer_details']
            else:
                return "Please reply with 1 for Customer or 2 for Laborer."
        
        elif step == 'user_details':
            details = self.parse_user_details(message, context.get('role'))
            if details:
                context['registration_data'] = details
                context['registration_step'] = 'password'
                return self.response_templates['password_request']
            else:
                role = context.get('role', 'customer')
                if role == 'customer':
                    return self.response_templates['customer_details']
                else:
                    return self.response_templates['laborer_details']
        
        elif step == 'password':
            if len(message) >= 8:
                context['registration_data']['password'] = message
                context['registration_step'] = 'confirmation'
                
                details = self.format_registration_details(context['registration_data'])
                return self.response_templates['confirmation'].format(details=details)
            else:
                return "Password must be at least 8 characters long. Please try again:"
        
        elif step == 'confirmation':
            if 'confirm' in message.lower():
                # Create user via API
                success = self.create_user_via_api(context['registration_data'])
                if success:
                    context.clear()
                    return self.response_templates['registration_success']
                else:
                    return "Sorry, there was an error creating your account. Please try again or contact support."
            elif 'cancel' in message.lower():
                context.clear()
                return "Registration cancelled. How else can I help you?"
            else:
                return "Please reply 'confirm' to proceed or 'cancel' to start over."
        
        return self.response_templates['welcome']

    def handle_search_flow(self, message: str, context: Dict) -> str:
        """Handle the search conversation flow"""
        step = context.get('search_step', 'initial')
        search_type = context.get('search_type', 'laborer')
        
        if step == 'skills':
            # User provided skills
            skills = [skill.strip() for skill in message.lower().split(',')]
            context['search_skills'] = skills
            
            if search_type == 'laborer':
                context['search_step'] = 'budget'
                return f"Great! I'm looking for {', '.join(skills)} specialists in {context.get('search_location', 'your area')}. What's your budget range? (e.g., $50-100, $100-200, or 'negotiable')"
            else:
                context['search_step'] = 'location'
                return f"Perfect! I'm looking for {', '.join(skills)} jobs. What's your preferred location?"
        
        elif step == 'budget':
            # User provided budget
            context['search_budget'] = message
            context['search_step'] = 'searching'
            
            # Simulate search results
            location = context.get('search_location', 'your area')
            skills = context.get('search_skills', ['general'])
            budget = context.get('search_budget', 'negotiable')
            
            return f"I found several {', '.join(skills)} specialists in {location} within your budget range ({budget}). Here are some options:\n\n" + \
                   f"1. **John Smith** - {skills[0]} specialist, 5 years experience, ${budget}/hour\n" + \
                   f"2. **Sarah Johnson** - {skills[0]} expert, 3 years experience, ${budget}/hour\n" + \
                   f"3. **Mike Wilson** - {skills[0]} professional, 7 years experience, ${budget}/hour\n\n" + \
                   f"Would you like me to provide contact details for any of these laborers?"
        
        elif step == 'location':
            # User provided location for job search
            context['search_location'] = message
            context['search_step'] = 'searching'
            
            skills = context.get('search_skills', ['general'])
            
            return f"I found several {', '.join(skills)} job opportunities in {message}. Here are some options:\n\n" + \
                   f"1. **{skills[0].title()} Installation** - Residential project, $200-300\n" + \
                   f"2. **{skills[0].title()} Repair** - Commercial building, $150-250\n" + \
                   f"3. **{skills[0].title()} Maintenance** - Office complex, $100-200\n\n" + \
                   f"Would you like more details about any of these jobs?"
        
        elif step == 'searching':
            # User asking for more details
            if any(word in message.lower() for word in ['contact', 'details', 'phone', 'call']):
                context.clear()
                return "I can help you connect with these laborers. Please visit our website or contact our support team for direct contact information. You can also post a job request to get multiple quotes from available laborers."
            else:
                context.clear()
                return "Is there anything else I can help you with? You can ask about registration, other services, or general questions."
        
        return self.response_templates['welcome']

    def parse_user_details(self, message: str, role: str) -> Optional[Dict]:
        """Parse user details from message"""
        try:
            parts = [part.strip() for part in message.split(',')]
            
            if role == 'customer':
                if len(parts) >= 4:
                    return {
                        'name': parts[0],
                        'email': parts[1],
                        'phone': parts[2],
                        'address': parts[3],
                        'role': 'customer'
                    }
            else:  # laborer
                if len(parts) >= 7:
                    return {
                        'name': parts[0],
                        'email': parts[1],
                        'phone': parts[2],
                        'address': parts[3],
                        'skills': [skill.strip() for skill in parts[4].split()],
                        'experience_years': int(parts[5]),
                        'hourly_rate': float(parts[6]),
                        'role': 'laborer'
                    }
        except Exception as e:
            logger.error(f"Error parsing user details: {e}")
        
        return None

    def format_registration_details(self, data: Dict) -> str:
        """Format registration details for confirmation"""
        details = f"Name: {data['name']}\n"
        details += f"Email: {data['email']}\n"
        details += f"Phone: {data['phone']}\n"
        details += f"Address: {data['address']}\n"
        details += f"Role: {data['role'].title()}\n"
        
        if data['role'] == 'laborer':
            details += f"Skills: {', '.join(data['skills'])}\n"
            details += f"Experience: {data['experience_years']} years\n"
            details += f"Hourly Rate: ${data['hourly_rate']}\n"
        
        return details

    def create_user_via_api(self, user_data: Dict) -> bool:
        """Create user via Laravel API"""
        try:
            response = requests.post(
                f"{self.api_url}/api/chatbot/register",
                json=user_data,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            return response.status_code == 201
            
        except Exception as e:
            logger.error(f"Error creating user via API: {e}")
            return False

    def search_laborers_via_api(self, search_params: Dict) -> List[Dict]:
        """Search laborers via Laravel API"""
        try:
            response = requests.get(
                f"{self.api_url}/api/chatbot/search-laborers",
                params=search_params,
                timeout=10
            )
            
            if response.status_code == 200:
                return response.json().get('data', [])
            
        except Exception as e:
            logger.error(f"Error searching laborers via API: {e}")
        
        return []

    def search_jobs_via_api(self, search_params: Dict) -> List[Dict]:
        """Search jobs via Laravel API"""
        try:
            response = requests.get(
                f"{self.api_url}/api/chatbot/search-jobs",
                params=search_params,
                timeout=10
            )
            
            if response.status_code == 200:
                return response.json().get('data', [])
            
        except Exception as e:
            logger.error(f"Error searching jobs via API: {e}")
        
        return []

    def load_session_context(self, session_id: str) -> Dict:
        """Load session context from storage (legacy method for compatibility)"""
        if SESSION_MANAGER_AVAILABLE:
            session_data = session_manager.load_session(session_id)
            return session_data.get('context', {})
        else:
            return self.load_simple_session(session_id).get('context', {})

    def save_session_context(self, session_id: str, context: Dict):
        """Save session context to storage (legacy method for compatibility)"""
        if SESSION_MANAGER_AVAILABLE:
            session_manager.update_session_context(session_id, context)
        else:
            session_data = self.load_simple_session(session_id)
            session_data['context'] = context
            self.save_simple_session(session_id, session_data)

# Example usage
if __name__ == "__main__":
    chatbot = EnhancedChatbot()
    
    # Test the chatbot
    test_messages = [
        "Hello",
        "I want to register as a customer",
        "John Doe, john@email.com, +1234567890, 123 Main St, Colombo",
        "mypassword123",
        "confirm"
    ]
    
    session_id = "test_session_123"
    
    for message in test_messages:
        print(f"User: {message}")
        response = chatbot.process_message(message, session_id)
        print(f"Bot: {response['reply']}")
        print(f"Intent: {response['intent']}")
        print("-" * 50)
