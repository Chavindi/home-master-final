#!/usr/bin/env python3
"""
Test script for the enhanced chatbot
"""

import sys
import json
from enhanced_chatbot import EnhancedChatbot

def test_chatbot():
    """Test the enhanced chatbot with various scenarios"""
    
    print("🤖 Testing Enhanced Home Master Chatbot")
    print("=" * 50)
    
    # Initialize chatbot
    chatbot = EnhancedChatbot(api_url="http://localhost:8000")
    
    # Test scenarios
    test_scenarios = [
        {
            "name": "Welcome Message",
            "message": "Hello",
            "expected_intent": "general"
        },
        {
            "name": "Registration Intent",
            "message": "I want to register as a customer",
            "expected_intent": "registration"
        },
        {
            "name": "Laborer Search",
            "message": "I need a plumber in Colombo",
            "expected_intent": "laborer_search"
        },
        {
            "name": "Job Search",
            "message": "I'm looking for electrical work",
            "expected_intent": "job_search"
        },
        {
            "name": "Help Request",
            "message": "Can you help me?",
            "expected_intent": "help"
        },
        {
            "name": "Booking Intent",
            "message": "I want to book a service",
            "expected_intent": "booking"
        }
    ]
    
    session_id = "test_session_123"
    
    for i, scenario in enumerate(test_scenarios, 1):
        print(f"\n📝 Test {i}: {scenario['name']}")
        print(f"Message: {scenario['message']}")
        
        try:
            response = chatbot.process_message(scenario['message'], session_id)
            
            print(f"Response: {response['reply'][:100]}...")
            print(f"Intent: {response['intent']}")
            print(f"Expected Intent: {scenario['expected_intent']}")
            
            if response['intent'] == scenario['expected_intent']:
                print("✅ PASS")
            else:
                print("❌ FAIL - Intent mismatch")
                
            if response['entities']:
                print(f"Entities: {response['entities']}")
                
        except Exception as e:
            print(f"❌ ERROR: {e}")
        
        print("-" * 30)
    
    # Test registration flow
    print("\n🔄 Testing Registration Flow")
    print("=" * 30)
    
    registration_messages = [
        "I want to register",
        "1",  # Customer
        "John Doe, john@test.com, +1234567890, 123 Test St, Colombo",
        "password123",
        "confirm"
    ]
    
    for i, message in enumerate(registration_messages, 1):
        print(f"\nStep {i}: {message}")
        
        try:
            response = chatbot.process_message(message, session_id)
            print(f"Response: {response['reply'][:100]}...")
            print(f"Intent: {response['intent']}")
        except Exception as e:
            print(f"Error: {e}")
    
    print("\n✅ Testing completed!")

def test_interactive():
    """Test interactive mode"""
    print("\n🎮 Interactive Test Mode")
    print("Type 'quit' to exit")
    print("-" * 30)
    
    chatbot = EnhancedChatbot(api_url="http://localhost:8000")
    session_id = "interactive_test_456"
    
    while True:
        try:
            message = input("\n👤 You: ").strip()
            
            if message.lower() in ['quit', 'exit', 'bye']:
                print("🤖 Goodbye!")
                break
            
            if not message:
                continue
            
            response = chatbot.process_message(message, session_id)
            print(f"\n🤖 Bot: {response['reply']}")
            print(f"Intent: {response['intent']}")
            
            if response['entities']:
                print(f"Entities: {response['entities']}")
                
        except KeyboardInterrupt:
            print("\n\n🤖 Goodbye!")
            break
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    if len(sys.argv) > 1 and sys.argv[1] == "--interactive":
        test_interactive()
    else:
        test_chatbot()
