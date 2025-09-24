from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.database import Base
from pydantic import BaseModel
from datetime import datetime
from typing import Optional, Dict, Any, List

class DemandPrediction(Base):
    __tablename__ = "demand_predictions"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    prediction_date = Column(DateTime(timezone=True), nullable=False)
    predicted_demand = Column(Float, nullable=False)
    confidence_score = Column(Float, nullable=False)
    prediction_period = Column(String(50), nullable=False)  # 'daily', 'weekly', 'monthly'
    model_version = Column(String(100))
    features_used = Column(JSON)  # Store feature importance and values
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationship
    product = relationship("Product")

class StockOptimization(Base):
    __tablename__ = "stock_optimizations"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    current_stock = Column(Integer, nullable=False)
    recommended_stock = Column(Integer, nullable=False)
    reorder_quantity = Column(Integer, nullable=False)
    safety_stock = Column(Integer, nullable=False)
    lead_time_days = Column(Integer, default=7)
    service_level = Column(Float, default=0.95)
    carrying_cost = Column(Float)
    stockout_cost = Column(Float)
    optimization_score = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationship
    product = relationship("Product")

class SalesAnalytics(Base):
    __tablename__ = "sales_analytics"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    analysis_date = Column(DateTime(timezone=True), nullable=False)
    sales_velocity = Column(Float)  # Units per day
    turnover_rate = Column(Float)
    seasonality_factor = Column(Float)
    trend_direction = Column(String(20))  # 'increasing', 'decreasing', 'stable'
    abc_classification = Column(String(1))  # A, B, or C
    xyz_classification = Column(String(1))  # X, Y, or Z (demand variability)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationship
    product = relationship("Product")

# Pydantic models for API
class DemandPredictionBase(BaseModel):
    product_id: int
    prediction_date: datetime
    predicted_demand: float
    confidence_score: float
    prediction_period: str
    model_version: Optional[str] = None
    features_used: Optional[Dict[str, Any]] = None

class DemandPredictionCreate(DemandPredictionBase):
    pass

class DemandPredictionResponse(DemandPredictionBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class StockOptimizationBase(BaseModel):
    product_id: int
    current_stock: int
    recommended_stock: int
    reorder_quantity: int
    safety_stock: int
    lead_time_days: int = 7
    service_level: float = 0.95
    carrying_cost: Optional[float] = None
    stockout_cost: Optional[float] = None
    optimization_score: Optional[float] = None

class StockOptimizationResponse(StockOptimizationBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class SalesAnalyticsBase(BaseModel):
    product_id: int
    analysis_date: datetime
    sales_velocity: Optional[float] = None
    turnover_rate: Optional[float] = None
    seasonality_factor: Optional[float] = None
    trend_direction: Optional[str] = None
    abc_classification: Optional[str] = None
    xyz_classification: Optional[str] = None

class SalesAnalyticsResponse(SalesAnalyticsBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class PredictionSummary(BaseModel):
    total_predictions: int
    high_confidence_predictions: int
    products_needing_restock: List[dict]
    optimization_opportunities: List[dict]