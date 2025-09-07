#!/usr/bin/env python3

def debug_budget_extraction():
    message = "find carpenter budget $100-200"
    message_lower = message.lower()
    
    print(f"Original message: '{message}'")
    print(f"Lower message: '{message_lower}'")
    print(f"Length: {len(message)}")
    print(f"Contains '$': {'$' in message_lower}")
    print(f"Contains '$100-200': {'$100-200' in message_lower}")
    print(f"Contains 'budget': {'budget' in message_lower}")
    
    # Test regex
    import re
    budget_match = re.search(r'\$(\d+)(?:-(\d+))?', message)
    print(f"Regex match: {budget_match}")
    if budget_match:
        print(f"Groups: {budget_match.groups()}")
    
    # Test budget patterns
    budget_patterns = [
        r'budget.*?\$(\d+)(?:-(\d+))?',
        r'\$(\d+)(?:-(\d+))?.*?budget'
    ]
    for pattern in budget_patterns:
        match = re.search(pattern, message_lower)
        print(f"Pattern '{pattern}': {match}")
        if match:
            print(f"Groups: {match.groups()}")

if __name__ == "__main__":
    debug_budget_extraction()



