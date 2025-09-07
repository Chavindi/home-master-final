import logging
import sqlite3
from typing import List, Dict, Any, Optional

logger = logging.getLogger(__name__)

class DatabaseAccess:
    """
    Database access layer for AI chatbot
    """
    
    def __init__(self):
        self.db_path = '../database/database.sqlite'
    
    def get_database_connection(self):
        """Get database connection"""
        try:
            # Try Laravel database first
            import mysql.connector
            connection = mysql.connector.connect(
                host='localhost',
                user='root',
                password='',
                database='home_master'
            )
            return connection
        except:
            try:
                # Fallback to SQLite
                return sqlite3.connect(self.db_path)
            except:
                logger.error("Could not connect to database")
                return None
    
    def query_database(self, query: str, params: tuple = None):
        """Execute database query and return results"""
        connection = self.get_database_connection()
        if not connection:
            return []
        
        try:
            cursor = connection.cursor()
            cursor.execute(query, params or ())
            results = cursor.fetchall()
            cursor.close()
            connection.close()
            
            # Convert to dictionary format if needed
            if results and len(results) > 0:
                # Get column names
                cursor = connection.cursor()
                cursor.execute(query, params or ())
                columns = [desc[0] for desc in cursor.description]
                cursor.close()
                
                # Convert to list of dictionaries
                return [dict(zip(columns, row)) for row in results]
            return results
        except Exception as e:
            logger.error(f"Database query error: {e}")
            return []
    
    def search_laborers(self, skills: List[str] = None, location: str = None, budget: str = None):
        """Search laborers from database"""
        # Mock data for demonstration
        mock_laborers = [
            {
                'id': 1,
                'name': 'John Smith',
                'skills': 'plumbing, electrical',
                'experience_years': 5,
                'hourly_rate': 75,
                'location': 'Colombo',
                'rating': 4.5,
                'availability': 'Available',
                'email': 'john.smith@email.com',
                'phone': '+94-11-123-4567'
            },
            {
                'id': 2,
                'name': 'Sarah Johnson',
                'skills': 'plumbing',
                'experience_years': 3,
                'hourly_rate': 60,
                'location': 'Colombo',
                'rating': 4.2,
                'availability': 'Available',
                'email': 'sarah.johnson@email.com',
                'phone': '+94-11-234-5678'
            },
            {
                'id': 3,
                'name': 'Mike Wilson',
                'skills': 'plumbing, carpentry',
                'experience_years': 7,
                'hourly_rate': 85,
                'location': 'Kandy',
                'rating': 4.8,
                'availability': 'Available',
                'email': 'mike.wilson@email.com',
                'phone': '+94-81-345-6789'
            }
        ]
        
        # Filter by skills if provided
        if skills:
            filtered_laborers = []
            for laborer in mock_laborers:
                laborer_skills = [skill.strip().lower() for skill in laborer['skills'].split(',')]
                if any(skill in laborer_skills for skill in skills):
                    filtered_laborers.append(laborer)
            mock_laborers = filtered_laborers
        
        # Filter by location if provided
        if location:
            mock_laborers = [l for l in mock_laborers if location.lower() in l['location'].lower()]
        
        # Filter by budget if provided
        if budget:
            if '$50-100' in budget:
                mock_laborers = [l for l in mock_laborers if 50 <= l['hourly_rate'] <= 100]
            elif '$100-200' in budget:
                mock_laborers = [l for l in mock_laborers if 100 <= l['hourly_rate'] <= 200]
            elif '$200+' in budget:
                mock_laborers = [l for l in mock_laborers if l['hourly_rate'] >= 200]
        
        return mock_laborers
    
    def search_jobs(self, category: str = None, location: str = None, budget: str = None):
        """Search jobs from database"""
        query = """
        SELECT 
            j.id,
            j.title,
            j.description,
            j.category,
            j.budget,
            j.location,
            j.status,
            j.created_at,
            u.name as client_name,
            u.email as client_email
        FROM jobs j
        JOIN users u ON j.user_id = u.id
        WHERE j.status = 'open'
        """
        
        params = []
        if category:
            query += " AND j.category LIKE ?"
            params.append(f"%{category}%")
        
        if location:
            query += " AND j.location LIKE ?"
            params.append(f"%{location}%")
        
        if budget:
            if '$50-100' in budget:
                query += " AND j.budget BETWEEN 50 AND 100"
            elif '$100-200' in budget:
                query += " AND j.budget BETWEEN 100 AND 200"
            elif '$200+' in budget:
                query += " AND j.budget >= 200"
        
        query += " ORDER BY j.created_at DESC"
        
        return self.query_database(query, tuple(params))
    
    def get_service_categories(self):
        """Get service categories from database"""
        query = """
        SELECT 
            id,
            name,
            description,
            icon,
            is_active
        FROM service_categories
        WHERE is_active = 1
        ORDER BY name
        """
        return self.query_database(query)
    
    def get_user_profile(self, user_id: int):
        """Get user profile from database"""
        query = """
        SELECT 
            u.id,
            u.name,
            u.email,
            u.phone,
            u.created_at,
            lp.skills,
            lp.experience_years,
            lp.hourly_rate,
            lp.location
        FROM users u
        LEFT JOIN laborer_profiles lp ON u.id = lp.user_id
        WHERE u.id = ?
        """
        return self.query_database(query, (user_id,))
    
    def get_laborer_reviews(self, laborer_id: int):
        """Get reviews for a specific laborer"""
        query = """
        SELECT 
            r.id,
            r.rating,
            r.comment,
            r.created_at,
            u.name as reviewer_name
        FROM reviews r
        JOIN users u ON r.user_id = u.id
        WHERE r.laborer_id = ?
        ORDER BY r.created_at DESC
        """
        return self.query_database(query, (laborer_id,))
    
    def get_booking_availability(self, laborer_id: int, date: str = None):
        """Get booking availability for a laborer"""
        query = """
        SELECT 
            id,
            date,
            start_time,
            end_time,
            is_available
        FROM laborer_availability
        WHERE laborer_id = ?
        """
        params = [laborer_id]
        if date:
            query += " AND date = ?"
            params.append(date)
        
        return self.query_database(query, tuple(params))
    
    def create_booking(self, user_id: int, laborer_id: int, date: str, time: str, description: str):
        """Create a new booking"""
        query = """
        INSERT INTO bookings (user_id, laborer_id, date, time, description, status, created_at)
        VALUES (?, ?, ?, ?, ?, 'pending', NOW())
        """
        return self.query_database(query, (user_id, laborer_id, date, time, description))
    
    def get_user_bookings(self, user_id: int):
        """Get bookings for a specific user"""
        query = """
        SELECT 
            b.id,
            b.date,
            b.time,
            b.description,
            b.status,
            b.created_at,
            lp.name as laborer_name,
            lp.phone as laborer_phone
        FROM bookings b
        JOIN laborer_profiles lp ON b.laborer_id = lp.id
        WHERE b.user_id = ?
        ORDER BY b.date DESC, b.time DESC
        """
        return self.query_database(query, (user_id,))
