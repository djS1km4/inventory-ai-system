from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Optional
from datetime import datetime, timedelta
from pydantic import BaseModel
from ..database import get_db
from ..models.inventory import (
    InventoryMovement, CurrentStock, 
    InventoryMovementCreate, InventoryMovementResponse,
    CurrentStockResponse, StockSummary
)
from ..models.product import Product

class StockAdjustmentRequest(BaseModel):
    product_id: int
    location: str
    new_quantity: int
    reason: str
    notes: Optional[str] = None

router = APIRouter(prefix="/inventory", tags=["inventory"])

@router.post("/movements", response_model=InventoryMovementResponse)
def create_inventory_movement(
    movement: InventoryMovementCreate, 
    db: Session = Depends(get_db)
):
    """Create a new inventory movement (IN/OUT/TRANSFER)"""
    # Verify product exists
    product = db.query(Product).filter(Product.id == movement.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Create movement record
    db_movement = InventoryMovement(**movement.dict())
    db.add(db_movement)
    
    # Update current stock
    current_stock = db.query(CurrentStock).filter(
        CurrentStock.product_id == movement.product_id,
        CurrentStock.location == movement.location
    ).first()
    
    if not current_stock:
        current_stock = CurrentStock(
            product_id=movement.product_id,
            location=movement.location,
            quantity_on_hand=0,
            quantity_available=0
        )
        db.add(current_stock)
    
    # Update quantity based on movement type
    if movement.movement_type == "IN":
        current_stock.quantity_on_hand += movement.quantity
        current_stock.quantity_available += movement.quantity
    elif movement.movement_type == "OUT":
        if current_stock.quantity_on_hand < movement.quantity:
            raise HTTPException(
                status_code=400, 
                detail="Insufficient stock for this operation"
            )
        current_stock.quantity_on_hand -= movement.quantity
        current_stock.quantity_available -= movement.quantity
    elif movement.movement_type == "TRANSFER":
        # For transfers, this handles the "OUT" part
        # The "IN" part should be handled in a separate call
        if current_stock.quantity_on_hand < movement.quantity:
            raise HTTPException(
                status_code=400, 
                detail="Insufficient stock for transfer"
            )
        current_stock.quantity_on_hand -= movement.quantity
        current_stock.quantity_available -= movement.quantity
    
    current_stock.last_movement_date = datetime.utcnow()
    
    db.commit()
    db.refresh(db_movement)
    return db_movement

@router.get("/movements", response_model=List[InventoryMovementResponse])
def get_inventory_movements(
    product_id: Optional[int] = None,
    location: Optional[str] = None,
    movement_type: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db)
):
    """Get inventory movements with optional filtering"""
    query = db.query(InventoryMovement)
    
    if product_id:
        query = query.filter(InventoryMovement.product_id == product_id)
    
    if location:
        query = query.filter(InventoryMovement.location == location)
    
    if movement_type:
        query = query.filter(InventoryMovement.movement_type == movement_type)
    
    if start_date:
        query = query.filter(InventoryMovement.created_at >= start_date)
    
    if end_date:
        query = query.filter(InventoryMovement.created_at <= end_date)
    
    movements = query.order_by(desc(InventoryMovement.created_at)).offset(skip).limit(limit).all()
    return movements

@router.get("/stock", response_model=List[CurrentStockResponse])
def get_current_stock(
    product_id: Optional[int] = None,
    location: Optional[str] = None,
    low_stock_only: bool = False,
    db: Session = Depends(get_db)
):
    """Get current stock levels"""
    query = db.query(CurrentStock).join(Product)
    
    if product_id:
        query = query.filter(CurrentStock.product_id == product_id)
    
    if location:
        query = query.filter(CurrentStock.location == location)
    
    if low_stock_only:
        query = query.filter(CurrentStock.quantity_on_hand < Product.minimum_stock)
    
    stock_records = query.all()
    return stock_records

@router.get("/stock/summary", response_model=StockSummary)
def get_stock_summary(db: Session = Depends(get_db)):
    """Get overall stock summary"""
    # Total products
    total_products = db.query(Product).count()
    
    # Total stock value
    stock_value_query = db.query(
        func.sum(CurrentStock.quantity_on_hand * Product.price)
    ).join(Product).scalar()
    total_stock_value = stock_value_query or 0
    
    # Low stock products
    low_stock_count = db.query(CurrentStock).join(Product).filter(
        CurrentStock.quantity_on_hand < Product.minimum_stock
    ).count()
    
    # Out of stock products
    out_of_stock_count = db.query(CurrentStock).filter(
        CurrentStock.quantity_on_hand == 0
    ).count()
    
    # Recent movements (last 7 days)
    week_ago = datetime.utcnow() - timedelta(days=7)
    recent_movements = db.query(InventoryMovement).filter(
        InventoryMovement.created_at >= week_ago
    ).count()
    
    return StockSummary(
        total_products=total_products,
        total_stock_value=total_stock_value,
        low_stock_products=low_stock_count,
        out_of_stock_products=out_of_stock_count,
        recent_movements=recent_movements
    )

@router.get("/locations")
def get_locations(db: Session = Depends(get_db)):
    """Get all unique storage locations"""
    locations = db.query(CurrentStock.location).distinct().all()
    return [loc[0] for loc in locations if loc[0]]

@router.post("/transfer")
def transfer_stock(
    product_id: int,
    from_location: str,
    to_location: str,
    quantity: int,
    notes: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Transfer stock between locations"""
    # Verify product exists
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check source stock
    source_stock = db.query(CurrentStock).filter(
        CurrentStock.product_id == product_id,
        CurrentStock.location == from_location
    ).first()
    
    if not source_stock or source_stock.quantity_on_hand < quantity:
        raise HTTPException(
            status_code=400, 
            detail="Insufficient stock at source location"
        )
    
    # Create OUT movement from source
    out_movement = InventoryMovement(
        product_id=product_id,
        movement_type="TRANSFER",
        quantity=quantity,
        location=from_location,
        notes=f"Transfer to {to_location}: {notes}" if notes else f"Transfer to {to_location}"
    )
    db.add(out_movement)
    
    # Create IN movement to destination
    in_movement = InventoryMovement(
        product_id=product_id,
        movement_type="IN",
        quantity=quantity,
        location=to_location,
        notes=f"Transfer from {from_location}: {notes}" if notes else f"Transfer from {from_location}"
    )
    db.add(in_movement)
    
    # Update source stock
    source_stock.quantity_on_hand -= quantity
    source_stock.quantity_available -= quantity
    source_stock.last_movement_date = datetime.utcnow()
    
    # Update or create destination stock
    dest_stock = db.query(CurrentStock).filter(
        CurrentStock.product_id == product_id,
        CurrentStock.location == to_location
    ).first()
    
    if not dest_stock:
        dest_stock = CurrentStock(
            product_id=product_id,
            location=to_location,
            quantity_on_hand=quantity,
            quantity_available=quantity
        )
        db.add(dest_stock)
    else:
        dest_stock.quantity_on_hand += quantity
        dest_stock.quantity_available += quantity
        dest_stock.last_movement_date = datetime.utcnow()
    
    db.commit()
    
    return {
        "message": "Stock transferred successfully",
        "product_id": product_id,
        "from_location": from_location,
        "to_location": to_location,
        "quantity": quantity
    }

@router.post("/adjust")
def adjust_stock(
    adjustment: StockAdjustmentRequest,
    db: Session = Depends(get_db)
):
    """Adjust stock quantity for a product at a specific location"""
    # Verify product exists
    product = db.query(Product).filter(Product.id == adjustment.product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Get current stock
    current_stock = db.query(CurrentStock).filter(
        CurrentStock.product_id == adjustment.product_id,
        CurrentStock.location == adjustment.location
    ).first()
    
    if not current_stock:
        current_stock = CurrentStock(
            product_id=adjustment.product_id,
            location=adjustment.location,
            quantity_on_hand=0,
            quantity_available=0
        )
        db.add(current_stock)
    
    # Calculate the difference
    old_quantity = current_stock.quantity_on_hand
    quantity_difference = adjustment.new_quantity - old_quantity
    
    # Create inventory movement record
    movement_type = "ADJUSTMENT_IN" if quantity_difference > 0 else "ADJUSTMENT_OUT"
    movement = InventoryMovement(
        product_id=adjustment.product_id,
        movement_type=movement_type,
        quantity=abs(quantity_difference),
        location=adjustment.location,
        reference=f"ADJ-{datetime.utcnow().strftime('%Y%m%d%H%M%S')}",
        notes=f"Stock adjustment: {adjustment.reason}. {adjustment.notes or ''}".strip()
    )
    db.add(movement)
    
    # Update current stock
    current_stock.quantity_on_hand = adjustment.new_quantity
    current_stock.quantity_available = adjustment.new_quantity - (current_stock.quantity_reserved or 0)
    current_stock.last_movement_date = datetime.utcnow()
    current_stock.updated_at = datetime.utcnow()
    
    db.commit()
    
    return {
        "message": "Stock adjusted successfully",
        "product_id": adjustment.product_id,
        "location": adjustment.location,
        "old_quantity": old_quantity,
        "new_quantity": adjustment.new_quantity,
        "quantity_difference": quantity_difference,
        "movement_id": movement.id
    }

@router.get("/products/{product_id}")
def get_product_inventory(
    product_id: int,
    location: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Get inventory levels for a specific product"""
    # Verify product exists
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Get inventory levels
    query = db.query(CurrentStock).filter(CurrentStock.product_id == product_id)
    
    if location:
        query = query.filter(CurrentStock.location == location)
    
    inventory_levels = query.all()
    
    # If no inventory records exist, return empty list
    if not inventory_levels:
        return []
    
    # Format response
    result = []
    for level in inventory_levels:
        result.append({
            "product_id": level.product_id,
            "location": level.location,
            "quantity_on_hand": level.quantity_on_hand,
            "quantity_available": level.quantity_available,
            "quantity_reserved": level.quantity_reserved or 0,
            "last_movement_date": level.last_movement_date,
            "updated_at": level.updated_at
        })
    
    return result

@router.get("/alerts")
def get_inventory_alerts(db: Session = Depends(get_db)):
    """Get inventory alerts for low stock and out of stock items"""
    alerts = []
    
    # Get low stock items
    low_stock_items = db.query(CurrentStock).join(Product).filter(
        CurrentStock.quantity_on_hand < Product.minimum_stock,
        CurrentStock.quantity_on_hand > 0
    ).all()
    
    for item in low_stock_items:
        alerts.append({
            "id": f"low_stock_{item.product_id}_{item.location}",
            "product_id": item.product_id,
            "alert_type": "LOW_STOCK",
            "message": f"Low stock alert: {item.product.name} in {item.location} ({item.quantity_on_hand} remaining)",
            "severity": "MEDIUM",
            "is_resolved": False,
            "created_at": item.last_movement_date or datetime.utcnow(),
            "product": {
                "id": item.product.id,
                "name": item.product.name,
                "sku": item.product.sku
            }
        })
    
    # Get out of stock items
    out_of_stock_items = db.query(CurrentStock).join(Product).filter(
        CurrentStock.quantity_on_hand == 0
    ).all()
    
    for item in out_of_stock_items:
        alerts.append({
            "id": f"out_of_stock_{item.product_id}_{item.location}",
            "product_id": item.product_id,
            "alert_type": "OUT_OF_STOCK",
            "message": f"Out of stock: {item.product.name} in {item.location}",
            "severity": "HIGH",
            "is_resolved": False,
            "created_at": item.last_movement_date or datetime.utcnow(),
            "product": {
                "id": item.product.id,
                "name": item.product.name,
                "sku": item.product.sku
            }
        })
    
    return alerts