from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Optional
from ..database import get_db
from ..models.location import (
    Location, LocationCreate, LocationUpdate, 
    LocationResponse, LocationSummary
)
from ..models.inventory import CurrentStock
from ..models.product import Product

router = APIRouter(prefix="/locations", tags=["locations"])

@router.get("/", response_model=List[LocationResponse])
def get_locations(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    active_only: bool = Query(True),
    location_type: Optional[str] = Query(None),
    db: Session = Depends(get_db)
):
    """Get all locations with optional filtering"""
    query = db.query(Location)
    
    if active_only:
        query = query.filter(Location.is_active == True)
    
    if location_type:
        query = query.filter(Location.location_type == location_type)
    
    locations = query.offset(skip).limit(limit).all()
    return locations

@router.get("/summary", response_model=List[LocationSummary])
def get_locations_summary(
    active_only: bool = Query(True),
    db: Session = Depends(get_db)
):
    """Get locations with inventory summary"""
    query = db.query(Location)
    
    if active_only:
        query = query.filter(Location.is_active == True)
    
    locations = query.all()
    result = []
    
    for location in locations:
        # Get inventory stats for this location
        stock_query = db.query(CurrentStock).filter(CurrentStock.location == location.code)
        total_products = stock_query.count()
        total_stock = stock_query.with_entities(func.sum(CurrentStock.quantity_on_hand)).scalar() or 0
        
        # Calculate capacity usage if capacity is defined
        capacity_used = None
        if location.capacity and location.capacity > 0:
            # This is a simplified calculation - in reality you'd need product dimensions
            capacity_used = min(100.0, (total_stock / location.capacity) * 100)
        
        result.append(LocationSummary(
            id=location.id,
            code=location.code,
            name=location.name,
            location_type=location.location_type,
            is_active=location.is_active,
            total_products=total_products,
            total_stock=int(total_stock),
            capacity_used=capacity_used
        ))
    
    return result

@router.get("/{location_id}", response_model=LocationResponse)
def get_location(location_id: int, db: Session = Depends(get_db)):
    """Get a specific location by ID"""
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    return location

@router.get("/code/{location_code}", response_model=LocationResponse)
def get_location_by_code(location_code: str, db: Session = Depends(get_db)):
    """Get a specific location by code"""
    location = db.query(Location).filter(Location.code == location_code).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    return location

@router.post("/", response_model=LocationResponse)
def create_location(location_data: LocationCreate, db: Session = Depends(get_db)):
    """Create a new location"""
    # Check if code already exists
    existing = db.query(Location).filter(Location.code == location_data.code).first()
    if existing:
        raise HTTPException(status_code=400, detail="Location code already exists")
    
    location = Location(**location_data.model_dump())
    db.add(location)
    db.commit()
    db.refresh(location)
    return location

@router.put("/{location_id}", response_model=LocationResponse)
def update_location(
    location_id: int, 
    location_data: LocationUpdate, 
    db: Session = Depends(get_db)
):
    """Update an existing location"""
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    
    # Update only provided fields
    update_data = location_data.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(location, field, value)
    
    db.commit()
    db.refresh(location)
    return location

@router.delete("/{location_id}")
def delete_location(location_id: int, db: Session = Depends(get_db)):
    """Delete a location (soft delete by setting is_active=False)"""
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    
    # Check if location has inventory
    has_inventory = db.query(CurrentStock).filter(CurrentStock.location == location.code).first()
    if has_inventory:
        # Soft delete - just deactivate
        location.is_active = False
        db.commit()
        return {"message": "Location deactivated (has inventory)"}
    else:
        # Hard delete if no inventory
        db.delete(location)
        db.commit()
        return {"message": "Location deleted"}

@router.post("/{location_id}/activate")
def activate_location(location_id: int, db: Session = Depends(get_db)):
    """Activate a deactivated location"""
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    
    location.is_active = True
    db.commit()
    return {"message": "Location activated"}

@router.get("/{location_id}/inventory")
def get_location_inventory(
    location_id: int,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    db: Session = Depends(get_db)
):
    """Get inventory for a specific location"""
    location = db.query(Location).filter(Location.id == location_id).first()
    if not location:
        raise HTTPException(status_code=404, detail="Location not found")
    
    inventory = db.query(CurrentStock).join(Product).filter(
        CurrentStock.location == location.code
    ).offset(skip).limit(limit).all()
    
    return inventory