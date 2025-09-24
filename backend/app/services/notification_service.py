from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Optional
from ..models.notification import Notification, NotificationCreate, NotificationUpdate
from ..models.user import User

class NotificationService:
    @staticmethod
    def create_notification(db: Session, notification: NotificationCreate) -> Notification:
        """Create a new notification"""
        db_notification = Notification(
            user_id=notification.user_id,
            title=notification.title,
            message=notification.message,
            type=notification.type
        )
        db.add(db_notification)
        db.commit()
        db.refresh(db_notification)
        return db_notification
    
    @staticmethod
    def get_user_notifications(
        db: Session, 
        user_id: int, 
        skip: int = 0, 
        limit: int = 50,
        unread_only: bool = False
    ) -> List[Notification]:
        """Get notifications for a specific user"""
        query = db.query(Notification).filter(Notification.user_id == user_id)
        
        if unread_only:
            query = query.filter(Notification.is_read == False)
        
        return query.order_by(desc(Notification.created_at)).offset(skip).limit(limit).all()
    
    @staticmethod
    def get_notification_by_id(db: Session, notification_id: int, user_id: int) -> Optional[Notification]:
        """Get a specific notification by ID for a user"""
        return db.query(Notification).filter(
            Notification.id == notification_id,
            Notification.user_id == user_id
        ).first()
    
    @staticmethod
    def mark_notification_as_read(db: Session, notification_id: int, user_id: int) -> Optional[Notification]:
        """Mark a notification as read"""
        notification = NotificationService.get_notification_by_id(db, notification_id, user_id)
        if notification:
            notification.is_read = True
            db.commit()
            db.refresh(notification)
        return notification
    
    @staticmethod
    def mark_all_notifications_as_read(db: Session, user_id: int) -> int:
        """Mark all notifications as read for a user"""
        count = db.query(Notification).filter(
            Notification.user_id == user_id,
            Notification.is_read == False
        ).update({"is_read": True})
        db.commit()
        return count
    
    @staticmethod
    def delete_notification(db: Session, notification_id: int, user_id: int) -> bool:
        """Delete a notification"""
        notification = NotificationService.get_notification_by_id(db, notification_id, user_id)
        if notification:
            db.delete(notification)
            db.commit()
            return True
        return False
    
    @staticmethod
    def get_unread_count(db: Session, user_id: int) -> int:
        """Get count of unread notifications for a user"""
        return db.query(Notification).filter(
            Notification.user_id == user_id,
            Notification.is_read == False
        ).count()
    
    @staticmethod
    def create_system_notification(db: Session, user_id: int, title: str, message: str, type: str = "info") -> Notification:
        """Create a system notification for a user"""
        notification_data = NotificationCreate(
            user_id=user_id,
            title=title,
            message=message,
            type=type
        )
        return NotificationService.create_notification(db, notification_data)
    
    @staticmethod
    def notify_all_users(db: Session, title: str, message: str, type: str = "info") -> List[Notification]:
        """Create a notification for all active users"""
        users = db.query(User).filter(User.is_active == True).all()
        notifications = []
        
        for user in users:
            notification = NotificationService.create_system_notification(
                db, user.id, title, message, type
            )
            notifications.append(notification)
        
        return notifications