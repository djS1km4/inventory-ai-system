from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import time
from ..database import get_db
from ..models.product import Product, ProductCreate, ProductUpdate, ProductResponse
from ..models.inventory import CurrentStock

router = APIRouter(prefix="/products", tags=["products"])

@router.post("/", response_model=ProductResponse)
def create_product(product: ProductCreate, db: Session = Depends(get_db)):
    """Create a new product"""
    # Check if SKU already exists
    existing_product = db.query(Product).filter(Product.sku == product.sku).first()
    if existing_product:
        raise HTTPException(status_code=400, detail="SKU already exists")
    
    db_product = Product(**product.dict())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    
    # Create initial stock record
    initial_stock = CurrentStock(
        product_id=db_product.id,
        location="MAIN_WAREHOUSE",
        quantity_on_hand=0,
        quantity_reserved=0,
        quantity_available=0
    )
    db.add(initial_stock)
    db.commit()
    
    return db_product

@router.get("/", response_model=List[ProductResponse])
def get_products(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    category: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Get all products with optional filtering"""
    query = db.query(Product).filter(~Product.name.like("_CATEGORY_PLACEHOLDER_%"))
    
    if category:
        query = query.filter(Product.category == category)
    
    if search:
        query = query.filter(
            Product.name.ilike(f"%{search}%") | 
            Product.sku.ilike(f"%{search}%")
        )
    
    products = query.offset(skip).limit(limit).all()
    return products

@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    """Get a specific product by ID"""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@router.put("/{product_id}", response_model=ProductResponse)
def update_product(
    product_id: int, 
    product_update: ProductUpdate, 
    db: Session = Depends(get_db)
):
    """Update a product"""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check if new SKU already exists (if SKU is being updated)
    if product_update.sku and product_update.sku != product.sku:
        existing_product = db.query(Product).filter(Product.sku == product_update.sku).first()
        if existing_product:
            raise HTTPException(status_code=400, detail="SKU already exists")
    
    # Update fields
    update_data = product_update.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(product, field, value)
    
    db.commit()
    db.refresh(product)
    return product

@router.delete("/{product_id}")
def delete_product(product_id: int, db: Session = Depends(get_db)):
    """Delete a product"""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Check if product has stock
    stock = db.query(CurrentStock).filter(CurrentStock.product_id == product_id).first()
    if stock and stock.quantity_on_hand > 0:
        raise HTTPException(
            status_code=400, 
            detail="Cannot delete product with existing stock"
        )
    
    db.delete(product)
    db.commit()
    return {"message": "Product deleted successfully"}

@router.get("/{product_id}/stock")
def get_product_stock(product_id: int, db: Session = Depends(get_db)):
    """Get current stock for a product"""
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    stock = db.query(CurrentStock).filter(CurrentStock.product_id == product_id).all()
    
    total_stock = sum(s.quantity_on_hand for s in stock)
    stock_by_location = {s.location: s.quantity_on_hand for s in stock}
    
    return {
        "product_id": product_id,
        "total_stock": total_stock,
        "stock_by_location": stock_by_location,
        "low_stock_alert": total_stock < product.minimum_stock
    }

@router.get("/categories/list")
def get_categories(db: Session = Depends(get_db)):
    """Get all unique product categories"""
    categories = db.query(Product.category).distinct().all()
    return [cat[0] for cat in categories if cat[0]]

@router.post("/categories")
def create_category(category_name: str, db: Session = Depends(get_db)):
    """Create a new category"""
    # Check if category already exists
    existing_category = db.query(Product).filter(Product.category == category_name).first()
    if existing_category:
        raise HTTPException(status_code=400, detail="Category already exists")
    
    # Create a placeholder product to establish the category
    placeholder_product = Product(
        name=f"_CATEGORY_PLACEHOLDER_{category_name}",
        sku=f"CAT_{category_name.upper().replace(' ', '_')}_{int(time.time())}",
        category=category_name,
        description=f"Placeholder for category {category_name}",
        price=0.0,
        cost=0.0,
        is_active=False  # Make it inactive so it doesn't appear in regular product lists
    )
    
    db.add(placeholder_product)
    db.commit()
    db.refresh(placeholder_product)
    
    return {"message": f"Category '{category_name}' created successfully", "category": category_name}