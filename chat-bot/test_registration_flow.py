#!/usr/bin/env python3
"""
Test Registration Flow with Context
"""

from enhanced_chatbot import EnhancedChatbot

def test_registration_flow():
    """Test the complete registration flow"""
    
    print("🧪 Testing Registration Flow with Context")
    print("=" * 50)
    
    chatbot = EnhancedChatbot()
    session_id = "test_registration_session"
    
    # Test messages for registration flow
    test_messages = [
        "i need register",
        "1",
        "John Doe, john@test.com, +1234567890, 123 Test St, Colombo",
        "password123",
        "confirm"
    ]
    
    for i, message in enumerate(test_messages, 1):
        print(f"\nStep {i}: {message}")
        print("-" * 30)
        
        try:
            response = chatbot.process_message(message, session_id)
            
            print(f"Bot: {response['reply']}")
            print(f"Intent: {response['intent']}")
            
            if response['context'].get('registration_step'):
                print(f"Registration Step: {response['context']['registration_step']}")
            
            if response['context'].get('role'):
                print(f"Role: {response['context']['role']}")
            
        except Exception as e:
            print(f"Error: {e}")
        
        print("=" * 50)
    
    print("\n✅ Registration flow test completed!")

if __name__ == "__main__":
    test_registration_flow()
