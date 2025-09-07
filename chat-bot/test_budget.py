#!/usr/bin/env python3

from ai_chatbot_core import AIChatbotCore

def test_budget_extraction():
    core = AIChatbotCore()
    
    test_messages = [
        "find carpenter budget $100-200",
        "find me a carpenter in Kandy with budget $100-200",
        "I need a plumber with budget $50-100",
        "budget $200+ for electrical work",
        "find carpenter $100-200 budget"
    ]
    
    for message in test_messages:
        print(f"\nTesting: '{message}'")
        entities = core.extract_entities(message)
        print(f"Entities: {entities}")
        
        if 'budget' in entities:
            print(f"✅ Budget extracted: {entities['budget']}")
        else:
            print("❌ No budget extracted")

if __name__ == "__main__":
    test_budget_extraction()



