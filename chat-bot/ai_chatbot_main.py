import json
import logging
from datetime import datetime
from typing import Dict, Any

from ai_chatbot_core import AIChatbotCore
from ai_chatbot_actions import ActionExecutor

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class AIChatbot:
    """
    Main AI-powered chatbot with full capabilities
    """
    
    def __init__(self):
        self.core = AIChatbotCore()
        self.actions = ActionExecutor()
    
    def process_message(self, message: str, session_id: str = None) -> Dict[str, Any]:
        """Main method to process user message"""
        try:
            # Load session context
            context = {}
            if session_id:
                context = self.core.load_session_context(session_id)
            
            # Classify intent and extract entities
            intent_result = self.core.classify_intent(message)
            entities = self.core.extract_entities(message)
            
            intent = intent_result['intent']
            confidence = intent_result['confidence']
            
            # Determine action based on intent and entities
            navigation_action = self.actions.determine_navigation_action(intent, entities)
            
            # Execute action
            response = self.actions.execute_action(navigation_action)
            
            # Learn from this conversation
            self.core.learn_from_conversation(message, response, intent, entities)
            
            # Update context
            if session_id:
                context.update({
                    'last_intent': intent,
                    'last_entities': entities,
                    'last_action': navigation_action,
                    'last_message': message,
                    'confidence': confidence
                })
                self.core.save_session_context(session_id, context)
            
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

def main():
    """Main function for command line usage"""
    import argparse
    
    parser = argparse.ArgumentParser(description='AI Chatbot with Database Access')
    parser.add_argument('message', help='User message')
    parser.add_argument('--session-id', help='Session ID for context management')
    parser.add_argument('--interactive', action='store_true', help='Run in interactive mode')
    
    args = parser.parse_args()
    
    try:
        # Initialize chatbot
        chatbot = AIChatbot()
        
        if args.interactive:
            print("🤖 AI Home Master Chatbot")
            print("Type 'quit' to exit")
            print("-" * 50)
            
            session_id = args.session_id or f"ai_interactive_{datetime.now().timestamp()}"
            
            while True:
                user_input = input("\n👤 You: ").strip()
                if user_input.lower() in ['quit', 'exit', 'bye']:
                    print("🤖 Bot: Goodbye!")
                    break
                
                response = chatbot.process_message(user_input, session_id)
                print(f"\n🤖 Bot: {response['reply']}")
                print(f"Intent: {response['intent']} (confidence: {response['confidence']:.2f})")
        else:
            # Single message mode
            response = chatbot.process_message(args.message, args.session_id)
            
            # Output JSON for API integration
            print(json.dumps(response, ensure_ascii=False, separators=(',', ':')))
            
    except Exception as e:
        logger.error(f"Error in main: {e}")
        error_response = {
            'reply': "I'm sorry, I encountered an error. Please try again.",
            'intent': 'error',
            'entities': {},
            'confidence': 0.0,
            'action': {'action': 'respond'},
            'session_id': args.session_id
        }
        print(json.dumps(error_response, ensure_ascii=False, separators=(',', ':')))

if __name__ == "__main__":
    main()
