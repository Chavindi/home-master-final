#!/usr/bin/env python3
"""
Fast Chatbot Inference Script
Optimized for quick response times
"""

import sys
import json
import os
import logging
import random
from datetime import datetime, timedelta

# Configure logging to stderr to avoid interfering with JSON output
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    stream=sys.stderr
)
logger = logging.getLogger(__name__)

# Import JSON output handler
try:
    from json_output_handler import json_handler, output_response, output_error
    JSON_HANDLER_AVAILABLE = True
except ImportError:
    JSON_HANDLER_AVAILABLE = False
    logger.warning("JSON output handler not available, using basic output")

class FastChatbot:
    """Fast chatbot implementation without heavy dependencies"""
    
    def __init__(self):
        # Initialize session storage directory
        self.session_dir = os.path.join(os.path.dirname(__file__), 'sessions')
        os.makedirs(self.session_dir, exist_ok=True)
        
        # Response templates with natural language variations
        self.response_templates = {
            'welcome': [
                "Hi there! I'm your Home Master assistant. I'm here to help you with:\n\n" +
                "- Finding skilled laborers in your area\n" +
                "- Registering as a customer or service provider\n" +
                "- Booking home services\n" +
                "- Answering any questions you might have\n\n" +
                "What can I help you with today?",
                
                "Hello! I'm your Home Master assistant. I can assist you with:\n\n" +
                "- Connecting you with reliable laborers\n" +
                "- Setting up your account (customer or laborer)\n" +
                "- Scheduling home services\n" +
                "- Providing support and information\n\n" +
                "How can I be of service to you?",
                
                "Welcome! I'm your Home Master assistant. Here's what I can do for you:\n\n" +
                "- Find qualified professionals for your home needs\n" +
                "- Help you register and get started\n" +
                "- Manage bookings and appointments\n" +
                "- Answer questions and provide guidance\n\n" +
                "What would you like to work on today?"
            ],
            
            'registration_start': [
                "Perfect! I'd be happy to help you register. Let me take you to our registration page where you can:\n\n" +
                "1. **Customer** - You need home services\n" +
                "2. **Laborer** - You provide home services\n\n" +
                "Taking you to the registration page now...",
                
                "Great choice! Let's get you set up. Are you:\n\n" +
                "1. **Customer** - Looking for reliable home services\n" +
                "2. **Laborer** - Offering your skills and services\n\n" +
                "Which category fits you best?",
                
                "Excellent! I'll help you create your account. Are you:\n\n" +
                "1. **Customer** - Need help with home maintenance\n" +
                "2. **Laborer** - Want to offer your services\n\n" +
                "Please choose 1 or 2:"
            ],
            
            'search_skills': [
                "I'd be happy to help you find the right professional! What type of work do you need done? (e.g., plumbing, electrical, cleaning, gardening, carpentry)",
                
                "Perfect! Let me find you a skilled professional. What services are you looking for? (e.g., plumbing, electrical, cleaning, gardening, carpentry)",
                
                "Great! I'll help you connect with the right person. What kind of work do you need? (e.g., plumbing, electrical, cleaning, gardening, carpentry)"
            ],
            
            'search_budget': [
                "Thanks! What's your budget range for this work? (e.g., $50-100, $100-200, or 'negotiable')",
                
                "Got it! What budget are you working with? (e.g., $50-100, $100-200, or 'negotiable')",
                
                "Perfect! What's your price range for this service? (e.g., $50-100, $100-200, or 'negotiable')"
            ],
            
            'search_results': [
                "Great news! I found several {skills} professionals in {location} that fit your budget ({budget}). Here are your options:\n\n" +
                "**John Smith** - {skills} specialist, 5 years experience, {budget}/hour\n" +
                "**Sarah Johnson** - {skills} expert, 3 years experience, {budget}/hour\n" +
                "**Mike Wilson** - {skills} professional, 7 years experience, {budget}/hour\n\n" +
                "Would you like contact information for any of these professionals?",
                
                "Excellent! I've found {skills} specialists in {location} within your budget range ({budget}). Here's what I found:\n\n" +
                "**John Smith** - {skills} specialist, 5 years experience, {budget}/hour\n" +
                "**Sarah Johnson** - {skills} expert, 3 years experience, {budget}/hour\n" +
                "**Mike Wilson** - {skills} professional, 7 years experience, {budget}/hour\n\n" +
                "Would you like me to help you connect with any of them?",
                
                "Perfect! I found {skills} professionals in {location} that match your budget ({budget}). Here are your choices:\n\n" +
                "**John Smith** - {skills} specialist, 5 years experience, {budget}/hour\n" +
                "**Sarah Johnson** - {skills} expert, 3 years experience, {budget}/hour\n" +
                "**Mike Wilson** - {skills} professional, 7 years experience, {budget}/hour\n\n" +
                "Which one would you like to learn more about?"
            ]
        }
    
    def get_random_response(self, template_key: str, **kwargs) -> str:
        """Get a random response from the template variations"""
        if template_key in self.response_templates:
            if isinstance(self.response_templates[template_key], list):
                response = random.choice(self.response_templates[template_key])
            else:
                response = self.response_templates[template_key]
            
            # Format the response with any provided kwargs
            try:
                return response.format(**kwargs)
            except KeyError:
                return response
        return "I'm sorry, I didn't understand that."

    def classify_intent(self, message: str) -> str:
        """Simple intent classification with prioritized intent detection"""
        message_lower = message.lower()
        
        # PRIORITY 1: Check for registration intent first (highest priority)
        registration_keywords = ['register', 'sign up', 'create account', 'join', 'signup']
        if any(word in message_lower for word in registration_keywords):
            return 'registration'
        
        # PRIORITY 2: Check for help intent
        if any(word in message_lower for word in ['help', 'support']):
            return 'help'
        
        # PRIORITY 3: Check for laborer search (only if no registration intent detected)
        # More flexible detection for laborer search
        search_keywords = ['need', 'find', 'looking for', 'want', 'search', 'get', 'hire', 'call', 'repair', 'fix']
        laborer_keywords = ['plumber', 'electrician', 'carpenter', 'cleaner', 'gardener', 'laborer', 'worker', 'labor', 'labour', 'plumbing', 'electrical', 'carpentry', 'pipe', 'pipeline', 'pipes', 'wiring', 'cleaning', 'garden']
        
        # Check if message contains both search and laborer keywords
        has_search = any(word in message_lower for word in search_keywords)
        has_laborer = any(word in message_lower for word in laborer_keywords)
        
        # Special case: plumbing issues
        plumbing_issues = ['pipe', 'pipeline', 'pipes', 'leak', 'drain', 'faucet', 'toilet', 'sink', 'water']
        has_plumbing_issue = any(word in message_lower for word in plumbing_issues)
        
        # Only classify as laborer search if no registration keywords present
        if (has_search and has_laborer) or (has_search and has_plumbing_issue) or has_plumbing_issue:
            return 'laborer_search'
        
        return 'general'
    
    def extract_entities(self, message: str) -> dict:
        """Simple entity extraction"""
        entities = {}
        message_lower = message.lower()
        
        # Extract location
        if 'colombo' in message_lower:
            entities['location'] = 'Colombo'
        elif 'kandy' in message_lower:
            entities['location'] = 'Kandy'
        elif 'galle' in message_lower:
            entities['location'] = 'Galle'
        
        # Extract skills
        skills_mapping = {
            'plumbing': ['plumbing', 'plumber', 'pipe', 'pipeline', 'pipes', 'leak', 'drain', 'faucet', 'toilet', 'sink', 'water'],
            'electrical': ['electrical', 'electrician', 'wiring', 'electric', 'power', 'lights', 'socket'],
            'cleaning': ['cleaning', 'cleaner', 'clean', 'housekeeping'],
            'gardening': ['gardening', 'gardener', 'garden', 'lawn', 'landscaping'],
            'carpentry': ['carpentry', 'carpenter', 'wood', 'furniture', 'repair']
        }
        
        found_skills = []
        for skill_type, keywords in skills_mapping.items():
            for keyword in keywords:
                if keyword in message_lower:
                    found_skills.append(skill_type)
                    break  # Found one keyword for this skill type, move to next
        
        if found_skills:
            entities['skills'] = found_skills
        
        # Extract budget
        if '$' in message or any(word in message_lower for word in ['budget', 'price', 'cost']):
            entities['budget'] = message
        
        return entities
    
    def load_session_context(self, session_id: str) -> dict:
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
    
    def save_session_context(self, session_id: str, context: dict):
        """Save session context to file"""
        try:
            session_file = os.path.join(self.session_dir, f"{session_id}.json")
            context['timestamp'] = datetime.now().isoformat()
            with open(session_file, 'w', encoding='utf-8') as f:
                json.dump(context, f, ensure_ascii=False, indent=2)
        except Exception as e:
            logger.error(f"Error saving session context: {e}")
    
    def handle_search_flow(self, message: str, context: dict) -> str:
        """Handle search conversation flow"""
        step = context.get('search_step', 'initial')
        
        if step == 'skills':
            # User provided skills
            # First check if they mentioned specific skills
            entities = self.extract_entities(message)
            if entities.get('skills'):
                skills = entities['skills']
            else:
                # Fallback to comma-separated parsing
                skills = [skill.strip() for skill in message.lower().split(',')]
            
            context['search_skills'] = skills
            context['search_step'] = 'budget'
            return self.get_random_response('search_budget')
        
        elif step == 'budget':
            # User provided budget
            context['search_budget'] = message
            context['search_step'] = 'searching'
            
            location = context.get('search_location', 'your area')
            skills = context.get('search_skills', ['general'])
            budget = context.get('search_budget', 'negotiable')
            
            return self.get_random_response('search_results').format(
                skills=', '.join(skills),
                location=location,
                budget=budget
            )
        
        elif step == 'searching':
            # User asking for more details or follow-up questions
            message_lower = message.lower()
            
            if any(word in message_lower for word in ['contact', 'details', 'phone', 'call']):
                context['conversation_mode'] = 'post_search'
                return "I can help you connect with these laborers. Please visit our website or contact our support team for direct contact information. You can also ask me about any specific laborer's experience, rates, or availability."
            elif any(name.lower() in message_lower for name in ['john smith', 'sarah johnson', 'mike wilson']):
                # User asking about a specific laborer
                if 'mike wilson' in message_lower:
                    return "Mike Wilson is a plumbing professional with 7 years of experience. He specializes in residential and commercial plumbing work, including repairs, installations, and maintenance. His hourly rate is $50-100. Would you like me to help you contact him or get more information about his services?"
                elif 'sarah johnson' in message_lower:
                    return "Sarah Johnson is a plumbing expert with 3 years of experience. She's known for her attention to detail and customer service. Her hourly rate is $50-100. Would you like me to help you contact her or learn more about her work?"
                elif 'john smith' in message_lower:
                    return "John Smith is a plumbing specialist with 5 years of experience. He handles all types of plumbing work and has excellent reviews. His hourly rate is $50-100. Would you like me to help you contact him or get more details?"
            elif any(word in message_lower for word in ['experience', 'years', 'background']):
                return "All three laborers have solid experience in plumbing work. Mike Wilson has 7 years, John Smith has 5 years, and Sarah Johnson has 3 years. They all specialize in residential and commercial plumbing. Would you like to know more about any specific laborer?"
            elif any(word in message_lower for word in ['rate', 'price', 'cost', 'hourly']):
                return "All three laborers charge $50-100 per hour, which fits within your budget. The exact rate may vary depending on the specific work required. Would you like me to help you contact any of them for a detailed quote?"
            elif any(word in message_lower for word in ['book', 'hire', 'schedule', 'appointment']):
                return "Great! To book any of these laborers, you can:\n\n1. Contact our support team for direct booking\n2. Visit our website to schedule an appointment\n3. Call our booking hotline\n\nWhich laborer would you like to book, and what type of work do you need done?"
            else:
                # Continue the conversation naturally
                context['conversation_mode'] = 'post_search'
                return "I'm here to help you with any questions about these laborers or to assist with booking. You can ask about their experience, rates, availability, or any other details. What would you like to know more about?"
        
        return self.response_templates['welcome']
    
    def handle_post_search_conversation(self, message: str, context: dict) -> str:
        """Handle conversation after search results are shown"""
        message_lower = message.lower()
        
        # Handle specific laborer inquiries
        if any(name.lower() in message_lower for name in ['john smith', 'sarah johnson', 'mike wilson']):
            if 'mike wilson' in message_lower:
                return "Mike Wilson is a plumbing professional with 7 years of experience. He specializes in residential and commercial plumbing work, including repairs, installations, and maintenance. His hourly rate is $50-100. Would you like me to help you contact him or get more information about his services?"
            elif 'sarah johnson' in message_lower:
                return "Sarah Johnson is a plumbing expert with 3 years of experience. She's known for her attention to detail and customer service. Her hourly rate is $50-100. Would you like me to help you contact her or learn more about her work?"
            elif 'john smith' in message_lower:
                return "John Smith is a plumbing specialist with 5 years of experience. He handles all types of plumbing work and has excellent reviews. His hourly rate is $50-100. Would you like me to help you contact him or get more details?"
        
        # Handle general questions about the laborers
        elif any(word in message_lower for word in ['experience', 'years', 'background']):
            return "All three laborers have solid experience in plumbing work. Mike Wilson has 7 years, John Smith has 5 years, and Sarah Johnson has 3 years. They all specialize in residential and commercial plumbing. Would you like to know more about any specific laborer?"
        
        elif any(word in message_lower for word in ['rate', 'price', 'cost', 'hourly']):
            return "All three laborers charge $50-100 per hour, which fits within your budget. The exact rate may vary depending on the specific work required. Would you like me to help you contact any of them for a detailed quote?"
        
        elif any(word in message_lower for word in ['book', 'hire', 'schedule', 'appointment']):
            return "Great! To book any of these laborers, you can:\n\n1. Contact our support team for direct booking\n2. Visit our website to schedule an appointment\n3. Call our booking hotline\n\nWhich laborer would you like to book, and what type of work do you need done?"
        
        elif any(word in message_lower for word in ['contact', 'phone', 'call', 'reach']):
            return "I can help you connect with these laborers. Please visit our website or contact our support team for direct contact information. You can also call our booking hotline for immediate assistance."
        
        elif any(word in message_lower for word in ['availability', 'when', 'time', 'schedule']):
            return "All three laborers have flexible schedules and can accommodate most time slots. Their typical availability is Monday to Friday, 8 AM to 6 PM, and some weekend availability. Would you like me to help you check their specific availability for your preferred time?"
        
        elif any(word in message_lower for word in ['review', 'rating', 'feedback', 'reputation']):
            return "All three laborers have excellent reviews and ratings. Mike Wilson has 4.8/5 stars, John Smith has 4.7/5 stars, and Sarah Johnson has 4.9/5 stars. They're all highly recommended by our customers. Would you like to see specific reviews?"
        
        elif any(word in message_lower for word in ['new search', 'different', 'other', 'more']):
            # Start a new search
            context.clear()
            return "I'd be happy to help you with a new search! What type of laborer are you looking for and in which location?"
        
        elif any(word in message_lower for word in ['thank', 'thanks', 'bye', 'goodbye', 'end']):
            context.clear()
            return "You're welcome! Thank you for using Home Master. If you need any further assistance, feel free to ask. Have a great day!"
        
        else:
            # Continue the conversation naturally
            return "I'm here to help you with any questions about these laborers or to assist with booking. You can ask about their experience, rates, availability, reviews, or any other details. What would you like to know more about?"
    
    def process_message(self, message: str, session_id: str = None) -> dict:
        """Process user message and generate response"""
        try:
            # Load session context
            context = {}
            if session_id:
                context = self.load_session_context(session_id)
            
            # Classify intent and extract entities
            intent = self.classify_intent(message)
            entities = self.extract_entities(message)
            
            # Update context
            if session_id:
                context.update({
                    'last_intent': intent,
                    'last_entities': entities,
                    'last_message': message
                })
            
            # Generate response
            response = self.get_random_response('welcome')
            
            # Check for new search requests first (even during existing conversations)
            if intent == 'laborer_search':
                # Clear existing context and start new search
                context.clear()
                context['search_type'] = 'laborer'
                context['search_location'] = entities.get('location', 'your area')
                location_text = entities.get('location', 'your area')
                
                # Check if user already specified skills in the same message
                if entities.get('skills'):
                    skills = entities['skills']
                    context['search_skills'] = skills
                    context['search_step'] = 'budget'
                    response = self.get_random_response('search_budget')
                else:
                    context['search_step'] = 'skills'
                    response = self.get_random_response('search_skills')
            # Check for search flow
            elif context.get('search_step'):
                response = self.handle_search_flow(message, context)
            # Check for post-search conversation
            elif context.get('conversation_mode') == 'post_search':
                response = self.handle_post_search_conversation(message, context)
            # Check for registration flow
            elif context.get('registration_step'):
                if '1' in message or 'customer' in message.lower():
                    context['registration_step'] = 'user_details'
                    response = "Perfect! Please provide your details in this format:\n\n**Name, Email, Phone, Address**\n\nExample: John Doe, john@email.com, +1234567890, 123 Main St, Colombo"
                elif '2' in message or 'laborer' in message.lower():
                    context['registration_step'] = 'user_details'
                    response = "Excellent! Please provide your details in this format:\n\n**Name, Email, Phone, Address, Skills, Experience Years, Hourly Rate**\n\nExample: Jane Smith, jane@email.com, +1234567890, 456 Oak St, Colombo, plumbing electrical, 5, 25"
                else:
                    response = "I didn't catch that. Please reply with **1** for Customer or **2** for Laborer."
            # Handle new intents
            elif intent == 'registration':
                context['registration_step'] = 'role_selection'
                response = self.get_random_response('registration_start')
                # Add system action for navigation to registration page
                if session_id:
                    context['system_action'] = {
                        'type': 'navigate',
                        'url': '/register',
                        'message': 'Taking you to registration page...'
                    }
            elif intent == 'help':
                response = "I'm here to help! I can assist you with registration, finding laborers, finding jobs, and general questions. What would you like help with?"
            
            # Add more intelligent responses for general conversation
            elif intent == 'general':
                message_lower = message.lower()
                if any(word in message_lower for word in ['hi', 'hello', 'hey']):
                    response = self.get_random_response('welcome')
                elif any(word in message_lower for word in ['how are you', 'how are you doing']):
                    response = "I'm doing great, thank you for asking! How can I help you today?"
                elif any(word in message_lower for word in ['thank', 'thanks']):
                    response = "You're very welcome! Is there anything else I can help you with?"
                elif any(word in message_lower for word in ['bye', 'goodbye', 'see you']):
                    response = "Goodbye! Thank you for using Home Master. Have a wonderful day!"
                else:
                    response = "I understand you're saying something, but I'm not sure what you'd like me to help you with. Could you please let me know if you need help with:\n\n- Finding a laborer\n- Registration\n- Booking services\n- Or something else?"
            
            # Save session context
            if session_id:
                self.save_session_context(session_id, context)
            
            # Prepare response with system actions if available
            response_data = {
                'reply': response,
                'intent': intent,
                'entities': entities,
                'context': context,
                'session_id': session_id
            }
            
            # Add system action if present in context
            if context.get('system_action'):
                response_data['system_action'] = context['system_action']
            
            return response_data
            
        except Exception as e:
            logger.error(f"Error processing message: {e}")
            return {
                'reply': "I'm sorry, I encountered an error. Please try again or contact support.",
                'intent': 'error',
                'entities': {},
                'context': {},
                'session_id': session_id
            }

def main():
    """Main function"""
    import argparse
    
    parser = argparse.ArgumentParser(description='Fast Chatbot Inference')
    parser.add_argument('message', help='User message')
    parser.add_argument('--session-id', help='Session ID for context management')
    parser.add_argument('--interactive', action='store_true', help='Run in interactive mode')
    
    args = parser.parse_args()
    
    try:
        # Initialize chatbot
        chatbot = FastChatbot()
        
        if args.interactive:
            print("🤖 Fast Home Master Chatbot")
            print("Type 'quit' to exit")
            print("-" * 50)
            
            session_id = args.session_id or f"interactive_{datetime.now().timestamp()}"
            
            while True:
                user_input = input("\n👤 You: ").strip()
                if user_input.lower() in ['quit', 'exit', 'bye']:
                    print("🤖 Bot: Goodbye!")
                    break
                
                response = chatbot.process_message(user_input, session_id)
                print(f"\n🤖 Bot: {response['reply']}")
        else:
            # Single message mode
            response = chatbot.process_message(args.message, args.session_id)
            
            # Use standardized JSON output if available
            if JSON_HANDLER_AVAILABLE:
                # Prepare kwargs for output_response including system_action if present
                output_kwargs = {
                    'reply': response['reply'],
                    'intent': response['intent'],
                    'entities': response['entities'],
                    'session_id': args.session_id
                }
                
                # Add system_action if present
                if 'system_action' in response:
                    output_kwargs['system_action'] = response['system_action']
                
                # Use safe_output method to include all data
                json_handler.safe_output(**output_kwargs)
            else:
                # Fallback to basic JSON output
                output = {
                    'reply': response['reply'],
                    'intent': response['intent'],
                    'entities': response['entities'],
                    'session_id': args.session_id
                }
                
                # Add system_action if present
                if 'system_action' in response:
                    output['system_action'] = response['system_action']
                
                json_output = json.dumps(output, ensure_ascii=False, separators=(',', ':'))
                print(json_output, flush=True)
            
    except Exception as e:
        logger.error(f"Error: {e}")
        
        # Use standardized error output if available
        if JSON_HANDLER_AVAILABLE:
            output_error(
                error_message="I'm sorry, I encountered an error. Please try again or contact support.",
                session_id=getattr(args, 'session_id', None),
                original_message=getattr(args, 'message', None),
                exit_code=1
            )
        else:
            # Fallback error response
            error_response = {
                'reply': "I'm sorry, I encountered an error. Please try again or contact support.",
                'intent': 'error',
                'entities': {},
                'session_id': getattr(args, 'session_id', None)
            }
            print(json.dumps(error_response, ensure_ascii=False, separators=(',', ':')))
            sys.exit(1)

if __name__ == "__main__":
    main()
