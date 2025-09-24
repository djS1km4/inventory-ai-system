from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Float
from sqlalchemy.sql import func
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from ..database import Base

class Location(Base):
    __tablename__ = "locations"
    
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(50), unique=True, index=True, nullable=False)  # e.g., "MAIN_WAREHOUSE"
    name = Column(String(100), nullable=False)  # e.g., "Main Warehouse"
    description = Column(Text, nullable=True)
    address = Column(Text, nullable=True)
    capacity = Column(Float, nullable=True)  # Storage capacity in cubic meters
    is_active = Column(Boolean, default=True, nullable=False)
    location_type = Column(String(50), default="WAREHOUSE")  # WAREHOUSE, STORE, DISTRIBUTION_CENTER
    manager_name = Column(String(100), nullable=True)
    manager_email = Column(String(100), nullable=True)
    phone = Column(String(20), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

# Pydantic models for API
class LocationBase(BaseModel):
    code: str
    name: str
    description: Optional[str] = None
    address: Optional[str] = None
    capacity: Optional[float] = None
    is_active: bool = True
    location_type: str = "WAREHOUSE"
    manager_name: Optional[str] = None
    manager_email: Optional[str] = None
    phone: Optional[str] = None

class LocationCreate(LocationBase):
    pass

class LocationUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    address: Optional[str] = None
    capacity: Optional[float] = None
    is_active: Optional[bool] = None
    location_type: Optional[str] = None
    manager_name: Optional[str] = None
    manager_email: Optional[str] = None
    phone: Optional[str] = None

class LocationResponse(LocationBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

class LocationSummary(BaseModel):
    id: int
    code: str
    name: str
    location_type: str
    is_active: bool
    total_products: int
    total_stock: int
    capacity_used: Optional[float] = None
    
    class Config:
        from_attributes = True