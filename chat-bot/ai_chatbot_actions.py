import random
from typing import Dict, List, Any
from ai_chatbot_database import DatabaseAccess

class ActionExecutor:
    """
    Execute actions based on AI decisions
    """
    
    def __init__(self):
        self.db = DatabaseAccess()
    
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
        laborers = self.db.search_laborers(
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
        jobs = self.db.search_jobs(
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
        navigation_map = {
            'laborers': {
                'path': '/laborers',
                'description': 'Browse available laborers and their profiles',
                'actions': ['search', 'filter', 'view_profile', 'contact']
            },
            'jobs': {
                'path': '/jobs',
                'description': 'Find job opportunities and post new jobs',
                'actions': ['search', 'post', 'apply', 'manage']
            },
            'services': {
                'path': '/services',
                'description': 'Browse service categories and offerings',
                'actions': ['browse', 'book', 'compare']
            },
            'booking': {
                'path': '/booking',
                'description': 'Book appointments and manage bookings',
                'actions': ['book', 'schedule', 'cancel', 'reschedule']
            },
            'profile': {
                'path': '/profile',
                'description': 'Manage user profile and settings',
                'actions': ['view', 'edit', 'update', 'delete']
            },
            'registration': {
                'path': '/register',
                'description': 'Register as a customer or laborer',
                'actions': ['register', 'sign up', 'create account']
            }
        }
        
        if section in navigation_map:
            nav_info = navigation_map[section]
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
    
    def get_laborer_details(self, laborer_id: int) -> str:
        """Get detailed information about a specific laborer"""
        # Get laborer profile
        laborers = self.db.query_database(
            "SELECT * FROM laborer_profiles WHERE id = %s",
            (laborer_id,)
        )
        
        if not laborers:
            return "I couldn't find that laborer. Please try searching again."
        
        laborer = laborers[0]
        
        # Get reviews
        reviews = self.db.get_laborer_reviews(laborer_id)
        
        response = f"**{laborer['name']}**\n\n"
        response += f"**Profile:**\n"
        response += f"- Skills: {laborer['skills']}\n"
        response += f"- Experience: {laborer['experience_years']} years\n"
        response += f"- Hourly Rate: ${laborer['hourly_rate']}\n"
        response += f"- Location: {laborer['location']}\n"
        response += f"- Rating: {laborer['rating']}/5\n"
        response += f"- Availability: {laborer['availability']}\n\n"
        
        if reviews:
            response += f"**Recent Reviews ({len(reviews)}):**\n"
            for review in reviews[:3]:  # Show top 3 reviews
                response += f"- {review['rating']}/5 by {review['reviewer_name']}: {review['comment'][:100]}...\n"
        
        response += f"\nWould you like to:\n"
        response += f"1. Book this laborer\n"
        response += f"2. Contact them directly\n"
        response += f"3. See their availability\n"
        response += f"4. View all reviews"
        
        return response
    
    def get_job_details(self, job_id: int) -> str:
        """Get detailed information about a specific job"""
        jobs = self.db.query_database(
            "SELECT * FROM jobs WHERE id = %s",
            (job_id,)
        )
        
        if not jobs:
            return "I couldn't find that job. Please try searching again."
        
        job = jobs[0]
        
        response = f"**{job['title']}**\n\n"
        response += f"**Job Details:**\n"
        response += f"- Category: {job['category']}\n"
        response += f"- Budget: ${job['budget']}\n"
        response += f"- Location: {job['location']}\n"
        response += f"- Status: {job['status']}\n"
        response += f"- Posted: {job['created_at']}\n\n"
        response += f"**Description:**\n{job['description']}\n\n"
        
        response += f"Would you like to:\n"
        response += f"1. Apply for this job\n"
        response += f"2. Contact the client\n"
        response += f"3. Save this job\n"
        response += f"4. View similar jobs"
        
        return response
