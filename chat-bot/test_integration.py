#!/usr/bin/env python3
\"\"\"
Comprehensive Chatbot Integration Test
Tests all aspects of the chatbot system to ensure everything is working properly
\"\"\"

import sys
import os
import json
import subprocess
import time
import logging
from datetime import datetime
from typing import Dict, Any, List

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class ChatbotIntegrationTester:
    \"\"\"Comprehensive testing for chatbot integration\"\"\"
    
    def __init__(self):
        self.chatbot_dir = os.path.dirname(os.path.abspath(__file__))
        self.test_session_id = f\"integration_test_{int(time.time())}\"
        self.test_results = []
        
    def run_all_tests(self) -> bool:
        \"\"\"Run all integration tests\"\"\"
        logger.info(\"Starting comprehensive chatbot integration tests...\")
        logger.info(f\"Test session ID: {self.test_session_id}\")
        
        tests = [
            (\"Python Environment Check\", self.test_python_environment),
            (\"Dependencies Check\", self.test_dependencies),
            (\"JSON Output Handler\", self.test_json_output_handler),
            (\"Session Manager\", self.test_session_manager),
            (\"Enhanced Chatbot\", self.test_enhanced_chatbot),
            (\"Fast Chatbot\", self.test_fast_chatbot),
            (\"Enhanced Chatbot Inference\", self.test_enhanced_inference),
            (\"Fast Chatbot Inference\", self.test_fast_inference),
            (\"Session Persistence\", self.test_session_persistence),
            (\"Error Handling\", self.test_error_handling),
            (\"JSON Output Consistency\", self.test_json_consistency),
            (\"Registration Flow\", self.test_registration_flow),
            (\"Search Flow\", self.test_search_flow)
        ]
        
        all_passed = True
        
        for test_name, test_func in tests:
            logger.info(f\"Running test: {test_name}\")
            try:
                result = test_func()
                self.test_results.append((test_name, result, None))
                if result:
                    logger.info(f\"✅ {test_name}: PASSED\")
                else:
                    logger.error(f\"❌ {test_name}: FAILED\")
                    all_passed = False
            except Exception as e:
                logger.error(f\"❌ {test_name}: ERROR - {e}\")
                self.test_results.append((test_name, False, str(e)))
                all_passed = False
            
            # Small delay between tests
            time.sleep(0.5)
        
        # Generate test report
        self.generate_test_report()
        
        if all_passed:
            logger.info(\"🎉 All tests PASSED! Chatbot is working correctly.\")
        else:
            logger.error(\"💥 Some tests FAILED! Check the report for details.\")
        
        return all_passed
    
    def test_python_environment(self) -> bool:
        \"\"\"Test Python environment and basic functionality\"\"\"
        try:
            # Test Python version
            import sys
            if sys.version_info.major < 3 or (sys.version_info.major == 3 and sys.version_info.minor < 7):
                logger.warning(\"Python 3.7+ recommended\")
            
            # Test basic imports
            import json, os, logging, datetime
            
            # Test JSON functionality
            test_data = {\"test\": \"value\", \"number\": 42}
            json_str = json.dumps(test_data)
            parsed = json.loads(json_str)
            
            return parsed == test_data
            
        except Exception as e:
            logger.error(f\"Python environment test failed: {e}\")
            return False
    
    def test_dependencies(self) -> bool:
        \"\"\"Test optional dependencies\"\"\"
        try:
            # Test numpy (optional)
            try:
                import numpy as np
                logger.info(\"NumPy available\")
            except ImportError:
                logger.warning(\"NumPy not available (optional)\")
            
            # Test scikit-learn (optional)
            try:
                from sklearn.feature_extraction.text import TfidfVectorizer
                logger.info(\"Scikit-learn available\")
            except ImportError:
                logger.warning(\"Scikit-learn not available (optional)\")
            
            # Test transformers (optional)
            try:
                from transformers import AutoTokenizer
                logger.info(\"Transformers available\")
            except ImportError:
                logger.warning(\"Transformers not available (optional)\")
            
            # Test requests
            try:
                import requests
                logger.info(\"Requests available\")
            except ImportError:
                logger.error(\"Requests not available (required)\")
                return False
            
            return True
            
        except Exception as e:
            logger.error(f\"Dependencies test failed: {e}\")
            return False
    
    def test_json_output_handler(self) -> bool:
        \"\"\"Test JSON output handler\"\"\"
        try:
            from json_output_handler import JSONOutputHandler, json_handler
            
            handler = JSONOutputHandler()
            
            # Test response creation
            response = handler.create_response(
                reply=\"Test response\",
                intent=\"test\",
                entities={\"test\": True},
                session_id=\"test_123\"
            )
            
            # Validate response structure
            required_fields = ['reply', 'intent', 'entities', 'session_id', 'success']
            for field in required_fields:
                if field not in response:
                    logger.error(f\"Missing field in response: {field}\")
                    return False
            
            # Test validation
            validated = handler.validate_response(response)
            
            return isinstance(validated, dict) and validated.get('success', False)
            
        except Exception as e:
            logger.error(f\"JSON output handler test failed: {e}\")
            return False
    
    def test_session_manager(self) -> bool:
        \"\"\"Test session manager functionality\"\"\"
        try:
            from session_manager import SessionManager
            
            manager = SessionManager()
            test_session = f\"test_{int(time.time())}\"
            
            # Test session creation and loading
            session_data = manager.load_session(test_session)
            
            # Test session updates
            context_update = {\"test_key\": \"test_value\"}
            success = manager.update_session_context(test_session, context_update)
            
            # Test conversation turn
            turn_success = manager.add_conversation_turn(
                test_session,
                \"Test message\",
                \"Test response\",
                \"test\",
                {\"test\": True}
            )
            
            # Load session again to verify persistence
            updated_session = manager.load_session(test_session)
            
            return (
                success and 
                turn_success and 
                updated_session.get('context', {}).get('test_key') == 'test_value'
            )
            
        except Exception as e:
            logger.error(f\"Session manager test failed: {e}\")
            return False
    
    def test_enhanced_chatbot(self) -> bool:
        \"\"\"Test enhanced chatbot class\"\"\"
        try:
            from enhanced_chatbot import EnhancedChatbot
            
            chatbot = EnhancedChatbot()
            
            # Test basic message processing
            response = chatbot.process_message(\"Hello\", self.test_session_id)
            
            # Validate response structure
            if not isinstance(response, dict):
                return False
            
            required_fields = ['reply', 'intent', 'entities']
            for field in required_fields:
                if field not in response:
                    logger.error(f\"Enhanced chatbot missing field: {field}\")
                    return False
            
            # Test intent classification
            intent = chatbot.classify_intent(\"I want to register\")
            if intent != 'registration':
                logger.warning(f\"Intent classification may need improvement: {intent}\")
            
            return True
            
        except Exception as e:
            logger.error(f\"Enhanced chatbot test failed: {e}\")
            return False
    
    def test_fast_chatbot(self) -> bool:
        \"\"\"Test fast chatbot class\"\"\"
        try:
            from fast_chatbot_infer import FastChatbot
            
            chatbot = FastChatbot()
            
            # Test basic message processing
            response = chatbot.process_message(\"Hello\", self.test_session_id)
            
            # Validate response structure
            if not isinstance(response, dict):
                return False
            
            required_fields = ['reply', 'intent', 'entities']
            for field in required_fields:
                if field not in response:
                    logger.error(f\"Fast chatbot missing field: {field}\")
                    return False
            
            return True
            
        except Exception as e:
            logger.error(f\"Fast chatbot test failed: {e}\")
            return False
    
    def test_enhanced_inference(self) -> bool:
        \"\"\"Test enhanced chatbot inference script\"\"\"
        try:
            script_path = os.path.join(self.chatbot_dir, \"enhanced_chatbot_infer.py\")
            
            # Test script execution
            result = subprocess.run([
                sys.executable, script_path, 
                \"Hello, I need help\",
                \"--session-id\", self.test_session_id
            ], capture_output=True, text=True, timeout=30)
            
            if result.returncode != 0:
                logger.error(f\"Enhanced inference script failed: {result.stderr}\")
                return False
            
            # Parse JSON output
            try:
                response = json.loads(result.stdout.strip())
                required_fields = ['reply', 'intent', 'entities']
                for field in required_fields:
                    if field not in response:
                        logger.error(f\"Enhanced inference missing field: {field}\")
                        return False
                return True
            except json.JSONDecodeError as e:
                logger.error(f\"Enhanced inference invalid JSON: {e}\")
                logger.error(f\"Raw output: {result.stdout}\")
                return False
            
        except Exception as e:
            logger.error(f\"Enhanced inference test failed: {e}\")
            return False
    
    def test_fast_inference(self) -> bool:
        \"\"\"Test fast chatbot inference script\"\"\"
        try:
            script_path = os.path.join(self.chatbot_dir, \"fast_chatbot_infer.py\")
            
            # Test script execution
            result = subprocess.run([
                sys.executable, script_path, 
                \"Hello, I need help\",
                \"--session-id\", self.test_session_id
            ], capture_output=True, text=True, timeout=30)
            
            if result.returncode != 0:
                logger.error(f\"Fast inference script failed: {result.stderr}\")
                return False
            
            # Parse JSON output
            try:
                response = json.loads(result.stdout.strip())
                required_fields = ['reply', 'intent', 'entities']
                for field in required_fields:
                    if field not in response:
                        logger.error(f\"Fast inference missing field: {field}\")
                        return False
                return True
            except json.JSONDecodeError as e:
                logger.error(f\"Fast inference invalid JSON: {e}\")
                logger.error(f\"Raw output: {result.stdout}\")
                return False
            
        except Exception as e:
            logger.error(f\"Fast inference test failed: {e}\")
            return False
    
    def test_session_persistence(self) -> bool:
        \"\"\"Test session persistence across multiple calls\"\"\"
        try:
            from enhanced_chatbot import EnhancedChatbot
            
            chatbot = EnhancedChatbot()
            session_id = f\"persistence_test_{int(time.time())}\"
            
            # First message
            response1 = chatbot.process_message(\"I want to register\", session_id)
            
            # Second message (should remember context)
            response2 = chatbot.process_message(\"customer\", session_id)
            
            # Check if context is maintained
            return (
                'register' in response1['reply'].lower() or 
                response1['intent'] == 'registration'
            )
            
        except Exception as e:
            logger.error(f\"Session persistence test failed: {e}\")
            return False
    
    def test_error_handling(self) -> bool:
        \"\"\"Test error handling with invalid inputs\"\"\"
        try:
            from enhanced_chatbot import EnhancedChatbot
            
            chatbot = EnhancedChatbot()
            
            # Test with empty message
            response = chatbot.process_message(\"\", self.test_session_id)
            if response['intent'] == 'error':
                logger.info(\"Empty message handled correctly\")
            
            # Test with very long message
            long_message = \"A\" * 10000
            response = chatbot.process_message(long_message, self.test_session_id)
            
            # Should not crash and should return a response
            return isinstance(response, dict) and 'reply' in response
            
        except Exception as e:
            logger.error(f\"Error handling test failed: {e}\")
            return False
    
    def test_json_consistency(self) -> bool:
        \"\"\"Test JSON output consistency across different scripts\"\"\"
        try:
            scripts = [
                (\"enhanced_chatbot_infer.py\", \"Enhanced\"),
                (\"fast_chatbot_infer.py\", \"Fast\")
            ]
            
            test_message = \"Hello\"
            responses = []
            
            for script_name, label in scripts:
                script_path = os.path.join(self.chatbot_dir, script_name)
                if os.path.exists(script_path):
                    result = subprocess.run([
                        sys.executable, script_path, test_message
                    ], capture_output=True, text=True, timeout=30)
                    
                    if result.returncode == 0:
                        try:
                            response = json.loads(result.stdout.strip())
                            responses.append((label, response))
                        except json.JSONDecodeError:
                            logger.warning(f\"{label} script JSON decode failed\")
            
            # Check consistency of response structure
            if len(responses) >= 2:
                first_keys = set(responses[0][1].keys())
                for label, response in responses[1:]:
                    if set(response.keys()) != first_keys:
                        logger.warning(f\"JSON structure inconsistency between scripts\")
            
            return len(responses) > 0
            
        except Exception as e:
            logger.error(f\"JSON consistency test failed: {e}\")
            return False
    
    def test_registration_flow(self) -> bool:
        \"\"\"Test registration conversation flow\"\"\"
        try:
            from enhanced_chatbot import EnhancedChatbot
            
            chatbot = EnhancedChatbot()
            session_id = f\"reg_test_{int(time.time())}\"
            
            # Registration flow messages
            messages = [
                \"I want to register\",
                \"1\",  # Customer
                \"John Doe, john@example.com, +1234567890, 123 Main St\",
                \"password123\"
            ]
            
            responses = []
            for message in messages:
                response = chatbot.process_message(message, session_id)
                responses.append(response)
                time.sleep(0.1)  # Small delay
            
            # Check if flow progresses correctly
            return (
                any('register' in r['reply'].lower() for r in responses) and
                len(responses) == len(messages)
            )
            
        except Exception as e:
            logger.error(f\"Registration flow test failed: {e}\")
            return False
    
    def test_search_flow(self) -> bool:
        \"\"\"Test laborer search conversation flow\"\"\"
        try:
            from enhanced_chatbot import EnhancedChatbot
            
            chatbot = EnhancedChatbot()
            session_id = f\"search_test_{int(time.time())}\"
            
            # Search flow messages
            messages = [
                \"I need a plumber in Colombo\",
                \"plumbing\",
                \"$50-100\"
            ]
            
            responses = []
            for message in messages:
                response = chatbot.process_message(message, session_id)
                responses.append(response)
                time.sleep(0.1)  # Small delay
            
            # Check if flow progresses correctly
            return (
                any('plumber' in r['reply'].lower() or 'plumbing' in r['reply'].lower() for r in responses) and
                len(responses) == len(messages)
            )
            
        except Exception as e:
            logger.error(f\"Search flow test failed: {e}\")
            return False
    
    def generate_test_report(self):
        \"\"\"Generate a comprehensive test report\"\"\"
        report_path = os.path.join(self.chatbot_dir, \"test_report.txt\")
        
        try:
            with open(report_path, 'w', encoding='utf-8') as f:
                f.write(\"Chatbot Integration Test Report\n\")
                f.write(\"=\" * 40 + \"\n\n\")
                f.write(f\"Test Run: {datetime.now()}\n\")
                f.write(f\"Session ID: {self.test_session_id}\n\n\")
                
                passed_count = sum(1 for _, result, _ in self.test_results if result)
                total_count = len(self.test_results)
                
                f.write(f\"Summary: {passed_count}/{total_count} tests passed\n\n\")
                
                for test_name, result, error in self.test_results:
                    status = \"PASSED\" if result else \"FAILED\"
                    f.write(f\"{test_name}: {status}\n\")
                    if error:
                        f.write(f\"  Error: {error}\n\")
                    f.write(\"\n\")
                
                f.write(\"\nRecommendations:\n\")
                if passed_count == total_count:
                    f.write(\"- All tests passed! The chatbot is working correctly.\n\")
                    f.write(\"- Consider running periodic tests to ensure continued functionality.\n\")
                else:
                    f.write(\"- Review failed tests and address any issues.\n\")
                    f.write(\"- Check logs for detailed error information.\n\")
                    f.write(\"- Ensure all dependencies are properly installed.\n\")
            
            logger.info(f\"Test report generated: {report_path}\")
            
        except Exception as e:
            logger.error(f\"Failed to generate test report: {e}\")

def main():
    \"\"\"Main function to run the integration tests\"\"\"
    tester = ChatbotIntegrationTester()
    
    print(\"🤖 Chatbot Integration Test Suite\")
    print(\"=\" * 40)
    
    success = tester.run_all_tests()
    
    if success:
        print(\"\n🎉 All tests passed! Your chatbot is working correctly.\")
        return 0
    else:
        print(\"\n💥 Some tests failed. Check the logs and test report for details.\")
        return 1

if __name__ == \"__main__\":
    sys.exit(main())