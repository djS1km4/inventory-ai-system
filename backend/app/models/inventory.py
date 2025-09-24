from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class InventoryMovement(Base):
    __tablename__ = "inventory_movements"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    movement_type = Column(String(50), nullable=False)  # 'in', 'out', 'adjustment'
    quantity = Column(Integer, nullable=False)
    location = Column(String(100), default="MAIN_WAREHOUSE")
    unit_cost = Column(Float)
    total_cost = Column(Float)
    reference = Column(String(255))  # Purchase order, sale order, etc.
    notes = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    created_by = Column(String(255))

    # Relationship
    product = relationship("Product")

class CurrentStock(Base):
    __tablename__ = "current_stock"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    location = Column(String(100), default="MAIN_WAREHOUSE")
    quantity_on_hand = Column(Integer, default=0)
    quantity_reserved = Column(Integer, default=0)
    quantity_available = Column(Integer, default=0)
    average_cost = Column(Float, default=0.0)
    last_movement_date = Column(DateTime(timezone=True))
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationship
    product = relationship("Product")

# Pydantic models for API
class InventoryMovementBase(BaseModel):
    product_id: int
    movement_type: str
    quantity: int
    location: str = "MAIN_WAREHOUSE"
    unit_cost: Optional[float] = None
    reference: Optional[str] = None
    notes: Optional[str] = None
    created_by: Optional[str] = None

class InventoryMovementCreate(InventoryMovementBase):
    pass

class InventoryMovementResponse(InventoryMovementBase):
    id: int
    total_cost: Optional[float] = None
    created_at: datetime

    class Config:
        from_attributes = True

class CurrentStockBase(BaseModel):
    product_id: int
    location: str = "MAIN_WAREHOUSE"
    quantity_on_hand: int
    quantity_reserved: int = 0
    quantity_available: int
    average_cost: float = 0.0

class CurrentStockResponse(CurrentStockBase):
    id: int
    last_movement_date: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class StockSummary(BaseModel):
    total_products: int
    total_value: float
    low_stock_items: int
    out_of_stock_items: int
    categories: List[dict]