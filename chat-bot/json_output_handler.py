"""
JSON Output Utility for Chatbot
Ensures consistent JSON output formatting and encoding across all chatbot scripts
"""

import json
import sys
import logging
from typing import Dict, Any, Optional

logger = logging.getLogger(__name__)

class JSONOutputHandler:
    """Handles consistent JSON output for chatbot responses"""
    
    def __init__(self):
        self.encoding = 'utf-8'
        self.ensure_ascii = False
        self.separators = (',', ':')
        self.sort_keys = False
    
    def create_response(self, 
                       reply: str, 
                       intent: str = 'general', 
                       entities: Dict = None, 
                       session_id: str = None,
                       context: Dict = None,
                       error: str = None,
                       confidence: float = None,
                       system_action: Dict = None) -> Dict[str, Any]:
        """Create a standardized chatbot response"""
        
        response = {
            'reply': str(reply) if reply else "I'm here to help! What can I do for you?",
            'intent': str(intent) if intent else 'general',
            'entities': entities if isinstance(entities, dict) else {},
            'session_id': str(session_id) if session_id else None
        }
        
        # Add optional fields if provided
        if context is not None:
            response['context'] = context
        
        if confidence is not None:
            response['confidence'] = float(confidence)
        
        if system_action is not None and isinstance(system_action, dict):
            response['system_action'] = system_action
        
        if error is not None:
            response['error'] = str(error)
            response['success'] = False
        else:
            response['success'] = True
        
        return response
    
    def create_error_response(self, 
                            error_message: str = None, 
                            session_id: str = None,
                            original_message: str = None) -> Dict[str, Any]:
        """Create a standardized error response"""
        
        # Provide helpful fallback responses based on original message
        if original_message and not error_message:
            message_lower = original_message.lower()
            if 'register' in message_lower:
                reply = "I can help you register! Are you signing up as a customer or laborer? Please try again."
            elif any(word in message_lower for word in ['plumber', 'electrician', 'find', 'need', 'laborer']):
                reply = "I can help you find services! What type of work do you need and in which location?"
            elif 'help' in message_lower:
                reply = "I'm here to help! I can assist with registration, finding laborers, job searches, and general questions."
            else:
                reply = "I'm sorry, I had trouble processing that. Could you please try again or rephrase your request?"
        else:
            reply = error_message or "I'm sorry, I encountered an error. Please try again or contact support."
        
        return self.create_response(
            reply=reply,
            intent='error',
            entities={},
            session_id=session_id,
            error="Processing error occurred"
        )
    
    def output_json(self, data: Dict[str, Any], flush: bool = True) -> None:
        """Output JSON to stdout with proper formatting"""
        try:
            json_string = json.dumps(
                data,
                ensure_ascii=self.ensure_ascii,
                separators=self.separators,
                sort_keys=self.sort_keys
            )
            print(json_string, flush=flush)
        except (TypeError, ValueError) as e:
            logger.error(f"JSON encoding error: {e}")
            # Fallback to basic response
            fallback_response = {
                'reply': "I'm sorry, I had trouble formatting my response. Please try again.",
                'intent': 'error',
                'entities': {},
                'session_id': data.get('session_id'),
                'success': False,
                'error': 'JSON encoding error'
            }
            fallback_json = json.dumps(fallback_response, ensure_ascii=True)
            print(fallback_json, flush=flush)
    
    def validate_response(self, response: Dict[str, Any]) -> Dict[str, Any]:
        """Validate and clean response data"""
        validated = {}
        
        # Ensure required fields exist and have correct types
        validated['reply'] = str(response.get('reply', 'Hello! How can I help you?'))
        validated['intent'] = str(response.get('intent', 'general'))
        validated['entities'] = response.get('entities', {}) if isinstance(response.get('entities'), dict) else {}
        validated['session_id'] = str(response.get('session_id')) if response.get('session_id') is not None else None
        validated['success'] = bool(response.get('success', True))
        
        # Add optional fields if present
        if 'context' in response and isinstance(response['context'], dict):
            validated['context'] = response['context']
        
        if 'system_action' in response and isinstance(response['system_action'], dict):
            validated['system_action'] = response['system_action']
        
        if 'confidence' in response:
            try:
                validated['confidence'] = float(response['confidence'])
            except (TypeError, ValueError):
                pass
        
        if 'error' in response:
            validated['error'] = str(response['error'])
            validated['success'] = False
        
        return validated
    
    def safe_output(self, 
                   reply: str = None, 
                   intent: str = None, 
                   entities: Dict = None, 
                   session_id: str = None,
                   **kwargs) -> None:
        """Safely output a response with validation and error handling"""
        try:
            response = self.create_response(
                reply=reply,
                intent=intent,
                entities=entities,
                session_id=session_id,
                **kwargs
            )
            
            validated_response = self.validate_response(response)
            self.output_json(validated_response)
            
        except Exception as e:
            logger.error(f"Error in safe_output: {e}")
            # Ultimate fallback
            fallback = {
                'reply': "I'm sorry, I encountered an error. Please try again.",
                'intent': 'error',
                'entities': {},
                'session_id': session_id,
                'success': False
            }
            print(json.dumps(fallback, ensure_ascii=True), flush=True)
    
    def handle_exception(self, 
                        exception: Exception, 
                        session_id: str = None, 
                        original_message: str = None,
                        exit_code: int = 1) -> None:
        """Handle exceptions with proper logging and output"""
        logger.error(f"Chatbot error: {exception}")
        
        error_response = self.create_error_response(
            session_id=session_id,
            original_message=original_message
        )
        
        self.output_json(error_response)
        
        if exit_code > 0:
            sys.exit(exit_code)

# Global instance
json_handler = JSONOutputHandler()

# Convenience functions
def output_response(reply: str, 
                   intent: str = 'general', 
                   entities: Dict = None, 
                   session_id: str = None,
                   **kwargs) -> None:
    """Quick function to output a chatbot response"""
    json_handler.safe_output(
        reply=reply,
        intent=intent,
        entities=entities,
        session_id=session_id,
        **kwargs
    )

def output_error(error_message: str = None, 
                session_id: str = None, 
                original_message: str = None,
                exit_code: int = 1) -> None:
    """Quick function to output an error response"""
    json_handler.handle_exception(
        exception=Exception(error_message or "Unknown error"),
        session_id=session_id,
        original_message=original_message,
        exit_code=exit_code
    )

# Example usage
if __name__ == "__main__":
    # Test the JSON handler
    handler = JSONOutputHandler()
    
    # Test normal response
    response = handler.create_response(
        reply="Hello! I can help you with registration and finding laborers.",
        intent="welcome",
        entities={"greeting": True},
        session_id="test_123"
    )
    handler.output_json(response)
    
    # Test error response
    error_response = handler.create_error_response(
        session_id="test_123",
        original_message="I need help"
    )
    handler.output_json(error_response)