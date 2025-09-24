#!/usr/bin/env python3
"""
Script para agregar datos de prueba al sistema de inventario
"""

import sys
import os
from datetime import datetime, timedelta
import random

# Agregar el directorio del proyecto al path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from app.database import SessionLocal, engine
from app.models.product import Product
from app.models.inventory import InventoryMovement, CurrentStock

def create_sample_products(db: Session):
    """Crear productos de muestra"""
    sample_products = [
        {
            "name": "Laptop Dell Inspiron 15",
            "description": "Laptop para uso profesional con procesador Intel i5",
            "sku": "DELL-INS-15-001",
            "category": "Electrónicos",
            "price": 2500000.0,  # COP
            "cost": 2000000.0,
            "supplier": "Dell Colombia",
            "minimum_stock": 5,
            "maximum_stock": 50,
            "reorder_point": 10
        },
        {
            "name": "Mouse Inalámbrico Logitech",
            "description": "Mouse inalámbrico ergonómico",
            "sku": "LOG-MX-001",
            "category": "Accesorios",
            "price": 150000.0,
            "cost": 100000.0,
            "supplier": "Logitech",
            "minimum_stock": 20,
            "maximum_stock": 200,
            "reorder_point": 30
        },
        {
            "name": "Teclado Mecánico RGB",
            "description": "Teclado mecánico con iluminación RGB",
            "sku": "KB-RGB-001",
            "category": "Accesorios",
            "price": 300000.0,
            "cost": 200000.0,
            "supplier": "Corsair",
            "minimum_stock": 15,
            "maximum_stock": 100,
            "reorder_point": 25
        },
        {
            "name": "Monitor 24 pulgadas",
            "description": "Monitor Full HD de 24 pulgadas",
            "sku": "MON-24-001",
            "category": "Electrónicos",
            "price": 800000.0,
            "cost": 600000.0,
            "supplier": "Samsung",
            "minimum_stock": 10,
            "maximum_stock": 80,
            "reorder_point": 15
        },
        {
            "name": "Silla Ergonómica",
            "description": "Silla de oficina ergonómica con soporte lumbar",
            "sku": "CHAIR-ERG-001",
            "category": "Muebles",
            "price": 450000.0,
            "cost": 300000.0,
            "supplier": "Herman Miller",
            "minimum_stock": 8,
            "maximum_stock": 40,
            "reorder_point": 12
        },
        {
            "name": "Impresora Láser",
            "description": "Impresora láser monocromática",
            "sku": "PRINT-LAS-001",
            "category": "Electrónicos",
            "price": 600000.0,
            "cost": 450000.0,
            "supplier": "HP",
            "minimum_stock": 5,
            "maximum_stock": 30,
            "reorder_point": 8
        },
        {
            "name": "Disco Duro Externo 1TB",
            "description": "Disco duro externo USB 3.0 de 1TB",
            "sku": "HDD-EXT-1TB",
            "category": "Almacenamiento",
            "price": 250000.0,
            "cost": 180000.0,
            "supplier": "Western Digital",
            "minimum_stock": 25,
            "maximum_stock": 150,
            "reorder_point": 40
        },
        {
            "name": "Webcam HD",
            "description": "Cámara web HD 1080p",
            "sku": "CAM-HD-001",
            "category": "Accesorios",
            "price": 200000.0,
            "cost": 140000.0,
            "supplier": "Logitech",
            "minimum_stock": 15,
            "maximum_stock": 100,
            "reorder_point": 25
        }
    ]
    
    created_products = []
    for product_data in sample_products:
        # Verificar si el producto ya existe
        existing = db.query(Product).filter(Product.sku == product_data["sku"]).first()
        if not existing:
            product = Product(**product_data)
            db.add(product)
            db.flush()  # Para obtener el ID
            created_products.append(product)
            print(f"Producto creado: {product.name}")
        else:
            created_products.append(existing)
            print(f"Producto ya existe: {existing.name}")
    
    db.commit()
    return created_products

def create_inventory_movements(db: Session, products: list):
    """Crear movimientos de inventario de muestra"""
    movement_types = ['in', 'out', 'adjustment']
    
    for product in products:
        # Crear stock inicial
        initial_stock = random.randint(product.minimum_stock, product.maximum_stock)
        
        # Movimiento inicial de entrada
        initial_movement = InventoryMovement(
            product_id=product.id,
            movement_type='in',
            quantity=initial_stock,
            unit_cost=product.cost,
            total_cost=initial_stock * product.cost,
            reference='INITIAL_STOCK',
            notes='Stock inicial del sistema',
            created_by='system'
        )
        db.add(initial_movement)
        
        # Crear movimientos aleatorios de los últimos 30 días
        for i in range(random.randint(5, 15)):
            days_ago = random.randint(1, 30)
            movement_date = datetime.now() - timedelta(days=days_ago)
            
            movement_type = random.choice(movement_types)
            if movement_type == 'in':
                quantity = random.randint(5, 50)
                unit_cost = product.cost * random.uniform(0.9, 1.1)  # Variación del 10%
            elif movement_type == 'out':
                quantity = -random.randint(1, 20)
                unit_cost = product.cost
            else:  # adjustment
                quantity = random.randint(-10, 10)
                unit_cost = product.cost
            
            movement = InventoryMovement(
                product_id=product.id,
                movement_type=movement_type,
                quantity=quantity,
                unit_cost=unit_cost,
                total_cost=quantity * unit_cost if unit_cost else 0,
                reference=f'REF-{random.randint(1000, 9999)}',
                notes=f'Movimiento de {movement_type}',
                created_by='admin'
            )
            db.add(movement)
    
    db.commit()
    print("Movimientos de inventario creados")

def update_current_stock(db: Session, products: list):
    """Actualizar el stock actual basado en los movimientos"""
    for product in products:
        # Calcular stock actual basado en movimientos
        movements = db.query(InventoryMovement).filter(
            InventoryMovement.product_id == product.id
        ).all()
        
        total_quantity = sum(movement.quantity for movement in movements)
        total_cost = sum(movement.total_cost or 0 for movement in movements if movement.quantity > 0)
        total_in_quantity = sum(movement.quantity for movement in movements if movement.quantity > 0)
        
        average_cost = total_cost / total_in_quantity if total_in_quantity > 0 else product.cost
        
        # Verificar si ya existe registro de stock
        current_stock = db.query(CurrentStock).filter(
            CurrentStock.product_id == product.id
        ).first()
        
        if current_stock:
            current_stock.quantity_on_hand = max(0, total_quantity)
            current_stock.quantity_available = max(0, total_quantity)
            current_stock.average_cost = average_cost
            current_stock.last_movement_date = datetime.now()
        else:
            current_stock = CurrentStock(
                product_id=product.id,
                location="MAIN_WAREHOUSE",
                quantity_on_hand=max(0, total_quantity),
                quantity_reserved=0,
                quantity_available=max(0, total_quantity),
                average_cost=average_cost,
                last_movement_date=datetime.now()
            )
            db.add(current_stock)
    
    db.commit()
    print("Stock actual actualizado")

def main():
    """Función principal para ejecutar el seeding"""
    print("Iniciando creación de datos de prueba...")
    
    # Crear las tablas si no existen
    from app.models import product, inventory
    from app.database import Base
    Base.metadata.create_all(bind=engine)
    
    # Crear sesión de base de datos
    db = SessionLocal()
    
    try:
        # Crear productos de muestra
        products = create_sample_products(db)
        
        # Crear movimientos de inventario
        create_inventory_movements(db, products)
        
        # Actualizar stock actual
        update_current_stock(db, products)
        
        print("✅ Datos de prueba creados exitosamente!")
        print(f"📦 {len(products)} productos creados")
        
    except Exception as e:
        print(f"❌ Error al crear datos de prueba: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    main()