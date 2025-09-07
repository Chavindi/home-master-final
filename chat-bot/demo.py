#!/usr/bin/env python3
"""
Enhanced Home Master Chatbot Demo
This script demonstrates the capabilities of the enhanced chatbot
"""

import json
from enhanced_chatbot import EnhancedChatbot

def demo_chatbot():
    """Demonstrate the enhanced chatbot capabilities"""
    
    print("🤖 Enhanced Home Master Chatbot Demo")
    print("=" * 50)
    print("This demo showcases the chatbot's capabilities:")
    print("• Intent Classification")
    print("• Entity Extraction") 
    print("• Context Management")
    print("• Registration Flow")
    print("• Laborer/Job Search")
    print("• FAQ Handling")
    print("=" * 50)
    
    # Initialize chatbot
    chatbot = EnhancedChatbot()
    session_id = "demo_session_123"
    
    # Demo scenarios
    scenarios = [
        {
            "title": "1. Basic Greeting",
            "message": "Hello there!",
            "description": "Tests basic greeting and welcome response"
        },
        {
            "title": "2. Laborer Search with Location",
            "message": "I need a plumber in Colombo to fix my leaking tap",
            "description": "Tests laborer search with location and skill extraction"
        },
        {
            "title": "3. Job Search",
            "message": "I'm looking for electrical work in Kandy",
            "description": "Tests job search with location and skill extraction"
        },
        {
            "title": "4. Registration Intent",
            "message": "I want to register as a customer",
            "description": "Tests registration flow initiation"
        },
        {
            "title": "5. Pricing Question",
            "message": "How much do plumbers charge?",
            "description": "Tests FAQ handling for pricing"
        },
        {
            "title": "6. Booking Request",
            "message": "I want to book a cleaning service",
            "description": "Tests booking flow"
        },
        {
            "title": "7. Help Request",
            "message": "Can you help me understand how this works?",
            "description": "Tests help and support requests"
        }
    ]
    
    for i, scenario in enumerate(scenarios, 1):
        print(f"\n📝 {scenario['title']}")
        print(f"Description: {scenario['description']}")
        print(f"Message: {scenario['message']}")
        print("-" * 40)
        
        try:
            response = chatbot.process_message(scenario['message'], session_id)
            
            print(f"🤖 Bot Response: {response['reply']}")
            print(f"🎯 Intent: {response['intent']}")
            
            if response['entities']:
                print(f"🏷️ Entities: {json.dumps(response['entities'], indent=2)}")
            
            if response['context']:
                print(f"💾 Context Keys: {list(response['context'].keys())}")
            
        except Exception as e:
            print(f"❌ Error: {e}")
        
        print("=" * 50)
    
    # Demo registration flow
    print("\n🔄 Registration Flow Demo")
    print("=" * 30)
    
    registration_steps = [
        "I want to register",
        "1",
        "John Doe, john@demo.com, +1234567890, 123 Demo St, Colombo",
        "password123",
        "confirm"
    ]
    
    for i, message in enumerate(registration_steps, 1):
        print(f"\nStep {i}: {message}")
        
        try:
            response = chatbot.process_message(message, session_id)
            print(f"Bot: {response['reply'][:100]}...")
            print(f"Intent: {response['intent']}")
            
            if response['context'].get('registration_step'):
                print(f"Registration Step: {response['context']['registration_step']}")
            
        except Exception as e:
            print(f"Error: {e}")
    
    print("\n✅ Demo completed!")
    print("\n🎯 Key Features Demonstrated:")
    print("• Intent Classification: Automatically detects user intentions")
    print("• Entity Extraction: Extracts locations, skills, and other relevant info")
    print("• Context Management: Maintains conversation state across messages")
    print("• Registration Flow: Multi-step guided registration process")
    print("• Search Capabilities: Laborer and job search with filtering")
    print("• FAQ Handling: Answers common questions about pricing, etc.")
    print("• Error Handling: Graceful error recovery and fallback responses")

if __name__ == "__main__":
    demo_chatbot()
