from sqlalchemy import Column, Integer, String, Float, DateTime, Text, Boolean
from sqlalchemy.sql import func
from app.database import Base
from pydantic import BaseModel
from datetime import datetime
from typing import Optional

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text)
    sku = Column(String(100), unique=True, nullable=False, index=True)
    category = Column(String(100), nullable=False, index=True)
    price = Column(Float, nullable=False)
    cost = Column(Float, nullable=False)
    supplier = Column(String(255))
    minimum_stock = Column(Integer, default=10)
    maximum_stock = Column(Integer, default=1000)
    reorder_point = Column(Integer, default=20)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

# Pydantic models for API
class ProductBase(BaseModel):
    name: str
    description: Optional[str] = None
    sku: str
    category: str
    price: float
    cost: float
    supplier: Optional[str] = None
    minimum_stock: int = 10
    maximum_stock: int = 1000
    reorder_point: int = 20
    is_active: bool = True

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    price: Optional[float] = None
    cost: Optional[float] = None
    supplier: Optional[str] = None
    minimum_stock: Optional[int] = None
    maximum_stock: Optional[int] = None
    reorder_point: Optional[int] = None
    is_active: Optional[bool] = None

class ProductResponse(ProductBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True