"""
Configuration file for the Enhanced Home Master Chatbot
"""

import os
from typing import Dict, Any

class ChatbotConfig:
    """Configuration class for the enhanced chatbot"""
    
    def __init__(self):
        # API Configuration
        self.API_URL = os.getenv('API_URL', 'http://localhost:8000')
        self.API_TIMEOUT = int(os.getenv('API_TIMEOUT', '10'))
        
        # Model Configuration
        self.MODEL_PATH = os.getenv('MODEL_PATH', None)
        self.MODEL_NAME = os.getenv('MODEL_NAME', 'microsoft/DialoGPT-medium')
        self.MAX_LENGTH = int(os.getenv('MAX_LENGTH', '150'))
        self.TEMPERATURE = float(os.getenv('TEMPERATURE', '0.7'))
        self.DO_SAMPLE = os.getenv('DO_SAMPLE', 'true').lower() == 'true'
        
        # Session Configuration
        self.SESSION_TIMEOUT = int(os.getenv('SESSION_TIMEOUT', '3600'))  # 1 hour
        self.MAX_SESSION_SIZE = int(os.getenv('MAX_SESSION_SIZE', '1000'))
        
        # Logging Configuration
        self.LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')
        self.LOG_FILE = os.getenv('LOG_FILE', 'chatbot.log')
        
        # Search Configuration
        self.MAX_SEARCH_RESULTS = int(os.getenv('MAX_SEARCH_RESULTS', '10'))
        self.SEARCH_RADIUS_KM = float(os.getenv('SEARCH_RADIUS_KM', '50.0'))
        
        # Response Configuration
        self.ENABLE_EMOJIS = os.getenv('ENABLE_EMOJIS', 'true').lower() == 'true'
        self.RESPONSE_LANGUAGE = os.getenv('RESPONSE_LANGUAGE', 'en')
        
        # Security Configuration
        self.ENABLE_RATE_LIMITING = os.getenv('ENABLE_RATE_LIMITING', 'true').lower() == 'true'
        self.RATE_LIMIT_PER_MINUTE = int(os.getenv('RATE_LIMIT_PER_MINUTE', '60'))
        
        # Fallback Configuration
        self.ENABLE_FALLBACK = os.getenv('ENABLE_FALLBACK', 'true').lower() == 'true'
        self.FALLBACK_RESPONSES = [
            "I'm sorry, I didn't understand that. Could you please rephrase?",
            "I'm having trouble processing your request. Please try again.",
            "I'm not sure how to help with that. Can you provide more details?",
            "Let me connect you with our support team for better assistance."
        ]
        
        # Intent Classification Thresholds
        self.INTENT_CONFIDENCE_THRESHOLD = float(os.getenv('INTENT_CONFIDENCE_THRESHOLD', '0.6'))
        self.ENTITY_CONFIDENCE_THRESHOLD = float(os.getenv('ENTITY_CONFIDENCE_THRESHOLD', '0.5'))
        
        # Registration Configuration
        self.REGISTRATION_ENABLED = os.getenv('REGISTRATION_ENABLED', 'true').lower() == 'true'
        self.REQUIRE_EMAIL_VERIFICATION = os.getenv('REQUIRE_EMAIL_VERIFICATION', 'true').lower() == 'true'
        self.REQUIRE_PHONE_VERIFICATION = os.getenv('REQUIRE_PHONE_VERIFICATION', 'true').lower() == 'true'
        
        # Search Configuration
        self.SEARCH_ENABLED = os.getenv('SEARCH_ENABLED', 'true').lower() == 'true'
        self.LOCATION_SEARCH_ENABLED = os.getenv('LOCATION_SEARCH_ENABLED', 'true').lower() == 'true'
        self.SKILL_SEARCH_ENABLED = os.getenv('SKILL_SEARCH_ENABLED', 'true').lower() == 'true'
        
        # Performance Configuration
        self.ENABLE_CACHING = os.getenv('ENABLE_CACHING', 'true').lower() == 'true'
        self.CACHE_TTL = int(os.getenv('CACHE_TTL', '300'))  # 5 minutes
        self.ENABLE_ASYNC = os.getenv('ENABLE_ASYNC', 'true').lower() == 'true'
        
        # Monitoring Configuration
        self.ENABLE_METRICS = os.getenv('ENABLE_METRICS', 'true').lower() == 'true'
        self.METRICS_INTERVAL = int(os.getenv('METRICS_INTERVAL', '60'))  # 1 minute
        
    def to_dict(self) -> Dict[str, Any]:
        """Convert configuration to dictionary"""
        return {
            'api_url': self.API_URL,
            'api_timeout': self.API_TIMEOUT,
            'model_path': self.MODEL_PATH,
            'model_name': self.MODEL_NAME,
            'max_length': self.MAX_LENGTH,
            'temperature': self.TEMPERATURE,
            'do_sample': self.DO_SAMPLE,
            'session_timeout': self.SESSION_TIMEOUT,
            'max_session_size': self.MAX_SESSION_SIZE,
            'log_level': self.LOG_LEVEL,
            'log_file': self.LOG_FILE,
            'max_search_results': self.MAX_SEARCH_RESULTS,
            'search_radius_km': self.SEARCH_RADIUS_KM,
            'enable_emojis': self.ENABLE_EMOJIS,
            'response_language': self.RESPONSE_LANGUAGE,
            'enable_rate_limiting': self.ENABLE_RATE_LIMITING,
            'rate_limit_per_minute': self.RATE_LIMIT_PER_MINUTE,
            'enable_fallback': self.ENABLE_FALLBACK,
            'intent_confidence_threshold': self.INTENT_CONFIDENCE_THRESHOLD,
            'entity_confidence_threshold': self.ENTITY_CONFIDENCE_THRESHOLD,
            'registration_enabled': self.REGISTRATION_ENABLED,
            'require_email_verification': self.REQUIRE_EMAIL_VERIFICATION,
            'require_phone_verification': self.REQUIRE_PHONE_VERIFICATION,
            'search_enabled': self.SEARCH_ENABLED,
            'location_search_enabled': self.LOCATION_SEARCH_ENABLED,
            'skill_search_enabled': self.SKILL_SEARCH_ENABLED,
            'enable_caching': self.ENABLE_CACHING,
            'cache_ttl': self.CACHE_TTL,
            'enable_async': self.ENABLE_ASYNC,
            'enable_metrics': self.ENABLE_METRICS,
            'metrics_interval': self.METRICS_INTERVAL,
        }
    
    def validate(self) -> bool:
        """Validate configuration settings"""
        errors = []
        
        if not self.API_URL:
            errors.append("API_URL is required")
        
        if self.API_TIMEOUT <= 0:
            errors.append("API_TIMEOUT must be positive")
        
        if self.MAX_LENGTH <= 0:
            errors.append("MAX_LENGTH must be positive")
        
        if not 0 <= self.TEMPERATURE <= 2:
            errors.append("TEMPERATURE must be between 0 and 2")
        
        if self.SESSION_TIMEOUT <= 0:
            errors.append("SESSION_TIMEOUT must be positive")
        
        if self.MAX_SEARCH_RESULTS <= 0:
            errors.append("MAX_SEARCH_RESULTS must be positive")
        
        if self.SEARCH_RADIUS_KM <= 0:
            errors.append("SEARCH_RADIUS_KM must be positive")
        
        if self.RATE_LIMIT_PER_MINUTE <= 0:
            errors.append("RATE_LIMIT_PER_MINUTE must be positive")
        
        if not 0 <= self.INTENT_CONFIDENCE_THRESHOLD <= 1:
            errors.append("INTENT_CONFIDENCE_THRESHOLD must be between 0 and 1")
        
        if not 0 <= self.ENTITY_CONFIDENCE_THRESHOLD <= 1:
            errors.append("ENTITY_CONFIDENCE_THRESHOLD must be between 0 and 1")
        
        if errors:
            print("Configuration validation errors:")
            for error in errors:
                print(f"  - {error}")
            return False
        
        return True

# Global configuration instance
config = ChatbotConfig()

# Environment-specific configurations
class DevelopmentConfig(ChatbotConfig):
    """Development environment configuration"""
    def __init__(self):
        super().__init__()
        self.LOG_LEVEL = 'DEBUG'
        self.ENABLE_METRICS = False
        self.ENABLE_RATE_LIMITING = False

class ProductionConfig(ChatbotConfig):
    """Production environment configuration"""
    def __init__(self):
        super().__init__()
        self.LOG_LEVEL = 'WARNING'
        self.ENABLE_DEBUG = False
        self.ENABLE_METRICS = True
        self.ENABLE_RATE_LIMITING = True

class TestingConfig(ChatbotConfig):
    """Testing environment configuration"""
    def __init__(self):
        super().__init__()
        self.LOG_LEVEL = 'ERROR'
        self.ENABLE_METRICS = False
        self.ENABLE_RATE_LIMITING = False
        self.API_URL = 'http://localhost:8000'

# Configuration factory
def get_config(environment: str = None) -> ChatbotConfig:
    """Get configuration for specified environment"""
    if not environment:
        environment = os.getenv('ENVIRONMENT', 'development')
    
    configs = {
        'development': DevelopmentConfig,
        'production': ProductionConfig,
        'testing': TestingConfig,
    }
    
    config_class = configs.get(environment.lower(), ChatbotConfig)
    return config_class()

# Default configuration
if __name__ == "__main__":
    # Print current configuration
    current_config = get_config()
    print("Current Chatbot Configuration:")
    print("=" * 40)
    for key, value in current_config.to_dict().items():
        print(f"{key}: {value}")
    
    # Validate configuration
    if current_config.validate():
        print("\n✅ Configuration is valid")
    else:
        print("\n❌ Configuration has errors")
