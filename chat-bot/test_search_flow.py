#!/usr/bin/env python3
"""
Test Search Flow with Context
"""

from enhanced_chatbot import EnhancedChatbot

def test_search_flow():
    """Test the complete search flow"""
    
    print("🧪 Testing Search Flow with Context")
    print("=" * 50)
    
    chatbot = EnhancedChatbot()
    session_id = "test_search_session"
    
    # Test messages for search flow
    test_messages = [
        "I need a plumber in Colombo",
        "plumbing",
        "$50-100",
        "yes, contact details"
    ]
    
    for i, message in enumerate(test_messages, 1):
        print(f"\nStep {i}: {message}")
        print("-" * 30)
        
        try:
            response = chatbot.process_message(message, session_id)
            
            print(f"Bot: {response['reply']}")
            print(f"Intent: {response['intent']}")
            
            if response['context'].get('search_step'):
                print(f"Search Step: {response['context']['search_step']}")
            
            if response['context'].get('search_location'):
                print(f"Location: {response['context']['search_location']}")
            
            if response['context'].get('search_skills'):
                print(f"Skills: {response['context']['search_skills']}")
            
        except Exception as e:
            print(f"Error: {e}")
        
        print("=" * 50)
    
    print("\n✅ Search flow test completed!")

if __name__ == "__main__":
    test_search_flow()
