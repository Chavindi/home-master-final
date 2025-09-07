#!/usr/bin/env python3
"""
Enhanced Chatbot Inference Script
This script provides a command-line interface for the enhanced LLM chatbot
"""

import sys
import json
import argparse
from enhanced_chatbot import EnhancedChatbot
import logging

# Import JSON output handler
try:
    from json_output_handler import json_handler, output_response, output_error
    JSON_HANDLER_AVAILABLE = True
except ImportError:
    JSON_HANDLER_AVAILABLE = False
    logging.warning("JSON output handler not available, using basic output")

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def main():
    parser = argparse.ArgumentParser(description='Enhanced Chatbot Inference')
    parser.add_argument('message', nargs='?', help='Message to send to chatbot')
    parser.add_argument('--session-id', default=None, help='Session ID for context')
    parser.add_argument('--api-url', default='http://localhost:8000', help='Laravel API URL')
    parser.add_argument('--model-path', default=None, help='Path to local model')
    parser.add_argument('--interactive', '-i', action='store_true', help='Run in interactive mode')
    parser.add_argument('--verbose', '-v', action='store_true', help='Verbose output')
    
    args = parser.parse_args()
    
    if args.verbose:
        logging.getLogger().setLevel(logging.DEBUG)
    
    try:
        # Initialize chatbot
        chatbot = EnhancedChatbot(
            model_path=args.model_path,
            api_url=args.api_url
        )
        
        if args.interactive:
            run_interactive_mode(chatbot)
        elif args.message:
            # Single message mode
            response = chatbot.process_message(args.message, args.session_id)
            
            # Use standardized JSON output if available
            if JSON_HANDLER_AVAILABLE:
                output_response(
                    reply=response['reply'],
                    intent=response['intent'],
                    entities=response['entities'],
                    session_id=args.session_id,
                    context=response.get('context')
                )
            else:
                # Fallback to basic JSON output
                output = {
                    'reply': response['reply'],
                    'intent': response['intent'],
                    'entities': response['entities'],
                    'session_id': args.session_id
                }
                json_output = json.dumps(output, ensure_ascii=False, separators=(',', ':'))
                print(json_output, flush=True)
        else:
            print("Error: No message provided. Use --interactive for interactive mode or provide a message.")
            sys.exit(1)
            
    except Exception as e:
        logger.error(f"Error: {e}")
        
        # Use standardized error output if available
        if JSON_HANDLER_AVAILABLE:
            output_error(
                error_message="I'm sorry, I encountered an error processing your request. Please try again or contact support.",
                session_id=args.session_id,
                original_message=getattr(args, 'message', None),
                exit_code=1
            )
        else:
            # Fallback error response
            error_response = {
                'reply': "I'm sorry, I encountered an error processing your request. Please try again or contact support.",
                'intent': 'error',
                'entities': {},
                'session_id': args.session_id,
                'error_details': str(e) if args.verbose else None
            }
            
            # Try to provide a helpful fallback response based on the message
            if hasattr(args, 'message') and args.message:
                message_lower = args.message.lower()
                if 'register' in message_lower:
                    error_response['reply'] = "I can help you register! Please visit our registration page or try again. Are you registering as a customer or laborer?"
                    error_response['intent'] = 'registration'
                elif any(word in message_lower for word in ['plumber', 'electrician', 'cleaner', 'find', 'need']):
                    error_response['reply'] = "I can help you find services! Please try again or visit our services page to browse available laborers."
                    error_response['intent'] = 'laborer_search'
                elif 'help' in message_lower:
                    error_response['reply'] = "I'm here to help! You can register for services, find laborers, or browse our platform. What would you like to do?"
                    error_response['intent'] = 'help'
            
            print(json.dumps(error_response, ensure_ascii=False, separators=(',', ':')))
            sys.exit(1)

def run_interactive_mode(chatbot):
    """Run chatbot in interactive mode"""
    print("🤖 Enhanced Home Master Chatbot")
    print("Type 'quit' or 'exit' to end the conversation")
    print("Type 'help' for available commands")
    print("-" * 50)
    
    session_id = None
    
    while True:
        try:
            # Get user input
            user_input = input("\n👤 You: ").strip()
            
            if user_input.lower() in ['quit', 'exit', 'bye']:
                print("🤖 Bot: Goodbye! Have a great day!")
                break
            elif user_input.lower() == 'help':
                print("🤖 Bot: Available commands:")
                print("  - quit/exit/bye: End conversation")
                print("  - help: Show this help")
                print("  - clear: Clear conversation context")
                print("  - session: Show current session ID")
                print("  - Any other message will be processed by the chatbot")
                continue
            elif user_input.lower() == 'clear':
                session_id = None
                print("🤖 Bot: Conversation context cleared.")
                continue
            elif user_input.lower() == 'session':
                print(f"🤖 Bot: Current session ID: {session_id or 'None'}")
                continue
            elif not user_input:
                continue
            
            # Process message
            response = chatbot.process_message(user_input, session_id)
            
            # Update session ID if provided
            if response.get('session_id'):
                session_id = response['session_id']
            
            # Display response
            print(f"\n🤖 Bot: {response['reply']}")
            
            # Show intent and entities in verbose mode
            if 'verbose' in globals() and args.verbose:
                print(f"   Intent: {response['intent']}")
                if response['entities']:
                    print(f"   Entities: {json.dumps(response['entities'], indent=2)}")
            
        except KeyboardInterrupt:
            print("\n\n🤖 Bot: Goodbye! Have a great day!")
            break
        except Exception as e:
            logger.error(f"Error in interactive mode: {e}")
            print("🤖 Bot: I'm sorry, I encountered an error. Please try again.")

if __name__ == "__main__":
    main()
