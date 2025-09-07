#!/usr/bin/env python3
"""
Enhanced Chatbot Interface with System Integration
Provides intelligent conversational AI with system action capabilities
"""

import sys
import json
import os
import logging
from datetime import datetime
from typing import Dict, List, Any, Optional

# Add the current directory to Python path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

try:
    from intelligent_chatbot import IntelligentChatbot
    from session_manager import session_manager
    from json_output_handler import JSONOutputHandler
except ImportError as e:
    logging.error(f"Import error: {e}")
    sys.exit(1)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class SystemActionHandler:
    """Handle system actions like navigation, search, and data operations"""
    
    def __init__(self, api_url: str = "http://localhost:8000"):
        self.api_url = api_url
        self.action_mappings = {
            'find_laborers': '/laborers',
            'find_jobs': '/jobs',
            'show_profile': '/profile',
            'register': '/register',
            'login': '/login',
            'dashboard': '/dashboard',
            'search': '/search',
            'post_job': '/jobs/create',
            'view_bookings': '/bookings',
            'settings': '/settings'
        }
    
    def process_navigation_action(self, action: str, params: Dict = None) -> Dict[str, Any]:
        """Process navigation actions and return system response"""
        try:
            if action in self.action_mappings:
                url = self.action_mappings[action]
                
                # Add query parameters if provided
                if params:
                    query_string = '&'.join([f"{k}={v}" for k, v in params.items()])
                    url += f"?{query_string}"
                
                return {
                    'type': 'navigation',
                    'action': action,
                    'url': url,
                    'params': params or {},
                    'success': True,
                    'message': f"Navigating to {action.replace('_', ' ').title()}"
                }
            else:
                return {
                    'type': 'error',
                    'action': action,
                    'success': False,
                    'message': f"Unknown action: {action}"
                }
                
        except Exception as e:
            logger.error(f"Error processing navigation action: {e}")
            return {
                'type': 'error',
                'action': action,
                'success': False,
                'message': "Failed to process navigation action"
            }
    
    def search_with_filters(self, search_type: str, filters: Dict) -> Dict[str, Any]:
        """Perform search with specific filters"""
        try:
            if search_type == 'laborers':
                url = '/laborers'
                if filters.get('location'):
                    url += f"?location={filters['location']}"
                if filters.get('skills'):
                    skills = ','.join(filters['skills']) if isinstance(filters['skills'], list) else filters['skills']
                    connector = '&' if '?' in url else '?'
                    url += f"{connector}skills={skills}"
                if filters.get('budget'):
                    connector = '&' if '?' in url else '?'
                    url += f"{connector}max_rate={filters['budget']}"
                
                return {
                    'type': 'search',
                    'search_type': search_type,
                    'url': url,
                    'filters': filters,
                    'success': True,
                    'message': f"Searching for {search_type} with your criteria"
                }
            
            elif search_type == 'jobs':
                url = '/jobs'
                if filters.get('location'):
                    url += f"?location={filters['location']}"
                if filters.get('skills'):
                    skills = ','.join(filters['skills']) if isinstance(filters['skills'], list) else filters['skills']
                    connector = '&' if '?' in url else '?'
                    url += f"{connector}skills={skills}"
                
                return {
                    'type': 'search',
                    'search_type': search_type,
                    'url': url,
                    'filters': filters,
                    'success': True,
                    'message': f"Searching for {search_type} matching your criteria"
                }
            
            else:
                return {
                    'type': 'error',
                    'search_type': search_type,
                    'success': False,
                    'message': f"Unknown search type: {search_type}"
                }
                
        except Exception as e:
            logger.error(f"Error performing search: {e}")
            return {
                'type': 'error',
                'search_type': search_type,
                'success': False,
                'message': "Failed to perform search"
            }

class EnhancedChatbotInterface:
    """Enhanced chatbot interface with system integration"""
    
    def __init__(self, api_url: str = "http://localhost:8000"):
        """Initialize the enhanced chatbot interface"""
        self.api_url = api_url
        self.chatbot = IntelligentChatbot(api_url=api_url)
        self.action_handler = SystemActionHandler(api_url=api_url)
        self.json_handler = JSONOutputHandler()
        
        # Enhanced conversation patterns for system integration
        self.system_patterns = {
            'show_me': r'\\b(show me|display|open|go to|navigate to|take me to)\\b',
            'search_request': r'\\b(search|find|look for|get me)\\b',
            'filter_request': r'\\b(filter|narrow down|refine|specify)\\b',
            'action_request': r'\\b(create|post|add|book|schedule|register)\\b'
        }
        
        # Enhanced response templates with system actions
        self.enhanced_responses = {
            'laborers_found': {\n                'template': \"🎉 Great news! I found {count} skilled professionals in {location}!\\n\\n{results}\\n\\nI can:\\n• Show you their detailed profiles\\n• Help you contact them directly\\n• Filter by specific criteria\\n• Navigate to the full laborers page\",\n                'actions': ['view_profiles', 'contact', 'filter', 'navigate_laborers']\n            },\n            'navigation_success': {\n                'template': \"✅ Perfect! I'm taking you to {destination}. {additional_info}\",\n                'actions': ['navigate']\n            },\n            'search_initiated': {\n                'template': \"🔍 Starting your search for {search_type} in {location}... Let me find the best matches for you!\",\n                'actions': ['search', 'filter']\n            }\n        }\n        \n        logger.info(\"Enhanced chatbot interface initialized successfully\")\n    \n    def process_message(self, message: str, session_id: str = None) -> Dict[str, Any]:\n        \"\"\"Process message with enhanced system integration\"\"\"\n        try:\n            # Process through intelligent chatbot first\n            base_response = self.chatbot.process_message(message, session_id)\n            \n            # Enhance with system actions\n            enhanced_response = self.enhance_with_system_actions(base_response, message)\n            \n            # Format final response\n            return self.format_final_response(enhanced_response)\n            \n        except Exception as e:\n            logger.error(f\"Error processing message: {e}\")\n            return self.json_handler.format_error_response(str(e))\n    \n    def enhance_with_system_actions(self, base_response: Dict, original_message: str) -> Dict[str, Any]:\n        \"\"\"Enhance response with system actions based on intent and context\"\"\"\n        try:\n            intent = base_response.get('intent', '')\n            entities = base_response.get('entities', {})\n            context = base_response.get('context', {})\n            \n            # System navigation actions\n            if intent == 'laborer_search' and entities.get('location') and entities.get('skills'):\n                # Perform intelligent search and navigation\n                search_action = self.action_handler.search_with_filters(\n                    'laborers', \n                    {\n                        'location': entities['location'],\n                        'skills': entities['skills'],\n                        'budget': entities.get('budget')\n                    }\n                )\n                \n                if search_action['success']:\n                    # Enhance response with search results and navigation\n                    enhanced_reply = self.create_enhanced_search_response(\n                        entities['location'], entities['skills'], base_response.get('reply', '')\n                    )\n                    \n                    base_response['reply'] = enhanced_reply\n                    base_response['system_actions'] = [search_action]\n                    base_response['navigation_url'] = search_action['url']\n            \n            elif intent == 'job_search' and entities.get('location'):\n                # Job search with navigation\n                search_action = self.action_handler.search_with_filters(\n                    'jobs',\n                    {\n                        'location': entities['location'],\n                        'skills': entities.get('skills', [])\n                    }\n                )\n                \n                if search_action['success']:\n                    enhanced_reply = f\"🎯 Perfect! I'm searching for job opportunities in {entities['location']}...\\n\\n\"\n                    enhanced_reply += \"I'll show you the best matches and you can apply directly from the platform!\\n\\n\"\n                    enhanced_reply += \"➡️ Opening the jobs page with your search criteria...\"\n                    \n                    base_response['reply'] = enhanced_reply\n                    base_response['system_actions'] = [search_action]\n                    base_response['navigation_url'] = search_action['url']\n            \n            elif intent == 'registration':\n                # Registration navigation\n                nav_action = self.action_handler.process_navigation_action('register')\n                \n                enhanced_reply = \"🌟 I'm excited to help you join Home Master! \\n\\n\"\n                enhanced_reply += \"I'm taking you to our registration page where you can:\\n\"\n                enhanced_reply += \"• Choose your account type (Customer or Laborer)\\n\"\n                enhanced_reply += \"• Fill in your details securely\\n\"\n                enhanced_reply += \"• Get instant verification\\n\\n\"\n                enhanced_reply += \"➡️ Opening registration page...\"\n                \n                base_response['reply'] = enhanced_reply\n                base_response['system_actions'] = [nav_action]\n                base_response['navigation_url'] = nav_action['url']\n            \n            elif intent == 'system_navigation':\n                # Direct navigation requests\n                nav_target = self.extract_navigation_target(original_message)\n                if nav_target:\n                    nav_action = self.action_handler.process_navigation_action(nav_target)\n                    \n                    if nav_action['success']:\n                        enhanced_reply = f\"✅ Absolutely! Taking you to {nav_target.replace('_', ' ').title()}...\\n\\n\"\n                        enhanced_reply += \"You'll be redirected in just a moment!\"\n                        \n                        base_response['reply'] = enhanced_reply\n                        base_response['system_actions'] = [nav_action]\n                        base_response['navigation_url'] = nav_action['url']\n            \n            # Add intelligent suggestions based on context\n            base_response['intelligent_suggestions'] = self.generate_intelligent_suggestions(\n                intent, entities, context\n            )\n            \n            return base_response\n            \n        except Exception as e:\n            logger.error(f\"Error enhancing with system actions: {e}\")\n            return base_response\n    \n    def create_enhanced_search_response(self, location: str, skills: List[str], base_reply: str) -> str:\n        \"\"\"Create enhanced search response with system integration\"\"\"\n        skill_text = ', '.join(skills) if isinstance(skills, list) else str(skills)\n        \n        enhanced_reply = f\"🎯 Excellent! I'm finding {skill_text} specialists in {location} for you...\\n\\n\"\n        enhanced_reply += \"✨ **What I'm doing for you:**\\n\"\n        enhanced_reply += f\"• Searching our database of verified professionals\\n\"\n        enhanced_reply += f\"• Filtering by location ({location})\\n\"\n        enhanced_reply += f\"• Matching skills ({skill_text})\\n\"\n        enhanced_reply += f\"• Checking availability and ratings\\n\\n\"\n        enhanced_reply += \"🚀 **Opening the results page** where you can:\\n\"\n        enhanced_reply += \"• View detailed profiles and portfolios\\n\"\n        enhanced_reply += \"• Read reviews from other customers\\n\"\n        enhanced_reply += \"• Contact professionals directly\\n\"\n        enhanced_reply += \"• Compare rates and availability\\n\"\n        enhanced_reply += \"• Book services instantly\\n\\n\"\n        enhanced_reply += \"➡️ **Taking you there now...**\"\n        \n        return enhanced_reply\n    \n    def extract_navigation_target(self, message: str) -> Optional[str]:\n        \"\"\"Extract navigation target from user message\"\"\"\n        message_lower = message.lower()\n        \n        navigation_keywords = {\n            'laborers': ['laborers', 'workers', 'professionals', 'service providers'],\n            'jobs': ['jobs', 'work', 'opportunities', 'employment'],\n            'profile': ['profile', 'account', 'my profile', 'my account'],\n            'dashboard': ['dashboard', 'home', 'main page'],\n            'register': ['register', 'sign up', 'create account'],\n            'login': ['login', 'sign in', 'log in'],\n            'search': ['search', 'find', 'look for'],\n            'post_job': ['post job', 'create job', 'add job'],\n            'view_bookings': ['bookings', 'appointments', 'my bookings'],\n            'settings': ['settings', 'preferences', 'configuration']\n        }\n        \n        for target, keywords in navigation_keywords.items():\n            for keyword in keywords:\n                if keyword in message_lower:\n                    return target\n        \n        return None\n    \n    def generate_intelligent_suggestions(self, intent: str, entities: Dict, context: Dict) -> List[str]:\n        \"\"\"Generate intelligent suggestions based on conversation context\"\"\"\n        suggestions = []\n        \n        try:\n            if intent == 'laborer_search':\n                if entities.get('location') and entities.get('skills'):\n                    suggestions = [\n                        \"Show me contact details\",\n                        \"Filter by rating\",\n                        \"Search nearby areas\",\n                        \"Post a job request instead\"\n                    ]\n                elif entities.get('location'):\n                    suggestions = [\n                        \"Plumbing services\",\n                        \"Electrical work\",\n                        \"Cleaning services\",\n                        \"Carpentry work\"\n                    ]\n                else:\n                    suggestions = [\n                        \"Colombo\",\n                        \"Kandy\",\n                        \"Galle\",\n                        \"My current location\"\n                    ]\n            \n            elif intent == 'job_search':\n                suggestions = [\n                    \"Show all jobs\",\n                    \"Filter by pay rate\",\n                    \"Part-time opportunities\",\n                    \"Create my laborer profile\"\n                ]\n            \n            elif intent == 'general':\n                suggestions = [\n                    \"Find laborers\",\n                    \"Search for jobs\",\n                    \"Create account\",\n                    \"How it works\"\n                ]\n            \n            elif intent == 'help':\n                suggestions = [\n                    \"Registration process\",\n                    \"How to find laborers\",\n                    \"Booking services\",\n                    \"Payment methods\"\n                ]\n            \n        except Exception as e:\n            logger.error(f\"Error generating suggestions: {e}\")\n        \n        return suggestions\n    \n    def format_final_response(self, response_data: Dict) -> Dict[str, Any]:\n        \"\"\"Format the final response with proper JSON structure\"\"\"\n        try:\n            # Base response structure\n            formatted_response = {\n                'success': True,\n                'reply': response_data.get('reply', 'I\\'m here to help!'),\n                'intent': response_data.get('intent', 'general'),\n                'confidence': response_data.get('confidence', 0.5),\n                'entities': response_data.get('entities', {}),\n                'sentiment': response_data.get('sentiment', {}),\n                'session_id': response_data.get('session_id'),\n                'context': response_data.get('context', {}),\n                'timestamp': datetime.now().isoformat()\n            }\n            \n            # Add system actions if present\n            if response_data.get('system_actions'):\n                formatted_response['system_actions'] = response_data['system_actions']\n            \n            # Add navigation URL if present\n            if response_data.get('navigation_url'):\n                formatted_response['navigation_url'] = response_data['navigation_url']\n            \n            # Add intelligent suggestions\n            if response_data.get('intelligent_suggestions'):\n                formatted_response['suggestions'] = response_data['intelligent_suggestions']\n            \n            # Add conversation state\n            formatted_response['conversation_state'] = response_data.get('conversation_state', 'active')\n            \n            return formatted_response\n            \n        except Exception as e:\n            logger.error(f\"Error formatting final response: {e}\")\n            return self.json_handler.format_error_response(\"Failed to format response\")\n\ndef main():\n    \"\"\"Main function for command-line usage\"\"\"\n    if len(sys.argv) < 2:\n        print(json.dumps({\n            'success': False,\n            'error': 'No message provided',\n            'usage': 'python enhanced_chatbot_interface.py \"message\" [session_id]'\n        }))\n        return\n    \n    message = sys.argv[1]\n    session_id = sys.argv[2] if len(sys.argv) > 2 else f\"session_{datetime.now().strftime('%Y%m%d_%H%M%S')}\"\n    \n    try:\n        # Initialize enhanced chatbot\n        chatbot_interface = EnhancedChatbotInterface()\n        \n        # Process message\n        response = chatbot_interface.process_message(message, session_id)\n        \n        # Output JSON response\n        print(json.dumps(response, ensure_ascii=False, indent=2))\n        \n    except Exception as e:\n        error_response = {\n            'success': False,\n            'error': str(e),\n            'timestamp': datetime.now().isoformat()\n        }\n        print(json.dumps(error_response, ensure_ascii=False, indent=2))\n\nif __name__ == \"__main__\":\n    main()\n