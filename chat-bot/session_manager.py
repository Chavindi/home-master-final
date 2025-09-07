"""
Centralized Session Manager for Chatbot
Handles session creation, storage, retrieval, and cleanup
"""

import json
import os
import logging
from datetime import datetime, timedelta
from typing import Dict, Any, Optional
import fcntl
import time

logger = logging.getLogger(__name__)

class SessionManager:
    """Centralized session management with file locking and error handling"""
    
    def __init__(self, session_dir: str = "sessions"):
        self.session_dir = session_dir
        self.session_timeout = timedelta(hours=24)  # Sessions expire after 24 hours
        os.makedirs(self.session_dir, exist_ok=True)
        
    def get_session_file_path(self, session_id: str) -> str:
        """Get the file path for a session"""
        safe_session_id = "".join(c for c in session_id if c.isalnum() or c in "_-")
        return os.path.join(self.session_dir, f"{safe_session_id}.json")
    
    def load_session(self, session_id: str) -> Dict[str, Any]:
        """Load session data with file locking and error handling"""
        if not session_id:
            return {}
            
        session_file = self.get_session_file_path(session_id)
        
        if not os.path.exists(session_file):
            return self.create_new_session(session_id)
        
        try:
            with open(session_file, 'r', encoding='utf-8') as f:
                # Try to acquire file lock (non-blocking)
                try:
                    fcntl.flock(f.fileno(), fcntl.LOCK_SH | fcntl.LOCK_NB)
                except (OSError, IOError):
                    # If we can't lock, wait a bit and try again
                    time.sleep(0.1)
                    try:
                        fcntl.flock(f.fileno(), fcntl.LOCK_SH | fcntl.LOCK_NB)
                    except (OSError, IOError):
                        logger.warning(f"Could not lock session file for reading: {session_file}")
                        return self.create_new_session(session_id)
                
                try:
                    session_data = json.load(f)
                    
                    # Check if session is expired
                    if 'last_activity' in session_data:
                        last_activity = datetime.fromisoformat(session_data['last_activity'])
                        if datetime.now() - last_activity > self.session_timeout:
                            logger.info(f"Session {session_id} expired, creating new session")
                            return self.create_new_session(session_id)
                    
                    # Update last activity
                    session_data['last_activity'] = datetime.now().isoformat()
                    return session_data
                    
                except json.JSONDecodeError as e:
                    logger.error(f"Invalid JSON in session file {session_file}: {e}")
                    return self.create_new_session(session_id)
                finally:
                    try:
                        fcntl.flock(f.fileno(), fcntl.LOCK_UN)
                    except (OSError, IOError):
                        pass
                        
        except (IOError, OSError) as e:
            logger.error(f"Error reading session file {session_file}: {e}")
            return self.create_new_session(session_id)
    
    def save_session(self, session_id: str, session_data: Dict[str, Any]) -> bool:
        """Save session data with file locking and error handling"""
        if not session_id:
            return False
            
        session_file = self.get_session_file_path(session_id)
        session_data['last_activity'] = datetime.now().isoformat()
        session_data['session_id'] = session_id
        
        try:
            # Create temporary file first
            temp_file = session_file + '.tmp'
            
            with open(temp_file, 'w', encoding='utf-8') as f:
                # Acquire exclusive lock
                try:
                    fcntl.flock(f.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
                except (OSError, IOError):
                    time.sleep(0.1)
                    try:
                        fcntl.flock(f.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
                    except (OSError, IOError):
                        logger.warning(f"Could not lock temp file for writing: {temp_file}")
                        return False
                
                try:
                    json.dump(session_data, f, indent=2, ensure_ascii=False)
                    f.flush()
                    os.fsync(f.fileno())
                finally:
                    try:
                        fcntl.flock(f.fileno(), fcntl.LOCK_UN)
                    except (OSError, IOError):
                        pass
            
            # Atomically replace the original file
            if os.path.exists(session_file):
                os.replace(temp_file, session_file)
            else:
                os.rename(temp_file, session_file)
            
            return True
            
        except (IOError, OSError, json.JSONEncodeError) as e:
            logger.error(f"Error saving session file {session_file}: {e}")
            # Clean up temp file if it exists
            try:
                if os.path.exists(temp_file):
                    os.remove(temp_file)
            except:
                pass
            return False
    
    def create_new_session(self, session_id: str) -> Dict[str, Any]:
        """Create a new session with default values"""
        session_data = {
            'session_id': session_id,
            'created_at': datetime.now().isoformat(),
            'last_activity': datetime.now().isoformat(),
            'context': {},
            'conversation_history': [],
            'user_data': {},
            'flow_state': 'initial',
            'entities': {},
            'last_intent': None,
            'message_count': 0
        }
        
        self.save_session(session_id, session_data)
        return session_data
    
    def update_session_context(self, session_id: str, context_updates: Dict[str, Any]) -> bool:
        """Update specific context fields in a session"""
        session_data = self.load_session(session_id)
        
        if 'context' not in session_data:
            session_data['context'] = {}
        
        session_data['context'].update(context_updates)
        session_data['message_count'] = session_data.get('message_count', 0) + 1
        
        return self.save_session(session_id, session_data)
    
    def add_conversation_turn(self, session_id: str, user_message: str, bot_response: str, intent: str = None, entities: Dict = None) -> bool:
        """Add a conversation turn to the session history"""
        session_data = self.load_session(session_id)
        
        if 'conversation_history' not in session_data:
            session_data['conversation_history'] = []
        
        turn = {
            'timestamp': datetime.now().isoformat(),
            'user_message': user_message,
            'bot_response': bot_response,
            'intent': intent,
            'entities': entities or {}
        }
        
        session_data['conversation_history'].append(turn)
        
        # Keep only last 50 turns to prevent excessive file size
        if len(session_data['conversation_history']) > 50:
            session_data['conversation_history'] = session_data['conversation_history'][-50:]
        
        if intent:
            session_data['last_intent'] = intent
        if entities:
            session_data['entities'].update(entities)
        
        return self.save_session(session_id, session_data)
    
    def clear_expired_sessions(self) -> int:
        """Clear expired sessions and return count of cleared sessions"""
        cleared_count = 0
        
        try:
            for filename in os.listdir(self.session_dir):
                if filename.endswith('.json'):
                    session_file = os.path.join(self.session_dir, filename)
                    try:
                        with open(session_file, 'r', encoding='utf-8') as f:
                            session_data = json.load(f)
                            
                        if 'last_activity' in session_data:
                            last_activity = datetime.fromisoformat(session_data['last_activity'])
                            if datetime.now() - last_activity > self.session_timeout:
                                os.remove(session_file)
                                cleared_count += 1
                                logger.info(f"Cleared expired session: {filename}")
                                
                    except (json.JSONDecodeError, IOError, ValueError) as e:
                        logger.warning(f"Error processing session file {filename}: {e}")
                        # Remove corrupted files
                        try:
                            os.remove(session_file)
                            cleared_count += 1
                        except:
                            pass
                            
        except OSError as e:
            logger.error(f"Error accessing session directory: {e}")
        
        return cleared_count
    
    def get_session_stats(self) -> Dict[str, Any]:
        """Get statistics about current sessions"""
        stats = {
            'total_sessions': 0,
            'active_sessions': 0,
            'expired_sessions': 0,
            'total_size_mb': 0
        }
        
        try:
            total_size = 0
            for filename in os.listdir(self.session_dir):
                if filename.endswith('.json'):
                    session_file = os.path.join(self.session_dir, filename)
                    try:
                        file_size = os.path.getsize(session_file)
                        total_size += file_size
                        stats['total_sessions'] += 1
                        
                        with open(session_file, 'r', encoding='utf-8') as f:
                            session_data = json.load(f)
                            
                        if 'last_activity' in session_data:
                            last_activity = datetime.fromisoformat(session_data['last_activity'])
                            if datetime.now() - last_activity <= self.session_timeout:
                                stats['active_sessions'] += 1
                            else:
                                stats['expired_sessions'] += 1
                                
                    except (json.JSONDecodeError, IOError, ValueError):
                        stats['expired_sessions'] += 1
            
            stats['total_size_mb'] = round(total_size / (1024 * 1024), 2)
            
        except OSError as e:
            logger.error(f"Error getting session stats: {e}")
        
        return stats

# Global session manager instance
session_manager = SessionManager()