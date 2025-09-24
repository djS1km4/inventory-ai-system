#!/usr/bin/env python3
"""
Script to create a test user for the inventory system
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import SessionLocal, engine, Base
from app.models.user import User
from app.services.auth_service import AuthService

def create_test_user():
    """Create a test user for development"""
    # Create tables if they don't exist
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # Check if user already exists
        existing_user = db.query(User).filter(User.email == "admin@example.com").first()
        if existing_user:
            print("Test user already exists!")
            print(f"Email: {existing_user.email}")
            print(f"ID: {existing_user.id}")
            return
        
        # Create test user
        hashed_password = AuthService.get_password_hash("password123")
        test_user = User(
            email="admin@example.com",
            hashed_password=hashed_password,
            first_name="Cristian",
            last_name="Garcia",
            phone="+1234567890",
            company="Test Company",
            position="Administrator",
            role="admin",
            is_active=True
        )
        
        db.add(test_user)
        db.commit()
        db.refresh(test_user)
        
        print("Test user created successfully!")
        print(f"Email: {test_user.email}")
        print(f"Password: password123")
        print(f"ID: {test_user.id}")
        print(f"Name: {test_user.first_name} {test_user.last_name}")
        
    except Exception as e:
        print(f"Error creating test user: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    create_test_user()