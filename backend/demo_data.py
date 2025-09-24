#!/usr/bin/env python3
"""
Datos de demostración completos para Decorativa
Incluye productos, ubicaciones, movimientos y notificaciones realistas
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
from app.models.location import Location
from app.models.inventory import InventoryMovement, CurrentStock
from app.models.notification import Notification

def create_demo_locations(db: Session):
    """Crear ubicaciones de demostración"""
    demo_locations = [
        {
            "code": "MAIN_WAREHOUSE",
            "name": "Almacén Principal",
            "description": "Almacén central de distribución",
            "address": "Calle 100 #15-20, Bogotá, Colombia",
            "location_type": "WAREHOUSE",
            "capacity": 5000.0,
            "manager_name": "Carlos Rodríguez",
            "manager_email": "carlos.rodriguez@decorativa.com",
            "phone": "+57 1 234-5678",
            "is_active": True
        },
        {
            "code": "STORE_CENTRO",
            "name": "Tienda Centro",
            "description": "Tienda en el centro de la ciudad",
            "address": "Carrera 7 #32-45, Bogotá, Colombia",
            "location_type": "STORE",
            "capacity": 800.0,
            "manager_name": "Ana María López",
            "manager_email": "ana.lopez@decorativa.com",
            "phone": "+57 1 345-6789",
            "is_active": True
        },
        {
            "code": "STORE_NORTE",
            "name": "Sucursal Norte",
            "description": "Sucursal zona norte",
            "address": "Calle 170 #45-30, Bogotá, Colombia",
            "location_type": "STORE",
            "capacity": 600.0,
            "manager_name": "Luis Fernando García",
            "manager_email": "luis.garcia@decorativa.com",
            "phone": "+57 1 456-7890",
            "is_active": True
        },
        {
            "code": "DIST_MEDELLIN",
            "name": "Almacén Medellín",
            "description": "Centro de distribución Medellín",
            "address": "Carrera 65 #8-15, Medellín, Colombia",
            "location_type": "DISTRIBUTION_CENTER",
            "capacity": 3000.0,
            "manager_name": "María Elena Vargas",
            "manager_email": "maria.vargas@decorativa.com",
            "phone": "+57 4 567-8901",
            "is_active": True
        }
    ]
    
    created_locations = []
    for location_data in demo_locations:
        existing = db.query(Location).filter(Location.code == location_data["code"]).first()
        if not existing:
            location = Location(**location_data)
            db.add(location)
            db.flush()
            created_locations.append(location)
            print(f"📍 Ubicación creada: {location.name}")
        else:
            created_locations.append(existing)
            print(f"📍 Ubicación ya existe: {existing.name}")
    
    db.commit()
    return created_locations

def create_demo_products(db: Session):
    """Crear productos de demostración más realistas"""
    demo_products = [
        # Tecnología
        {
            "name": "MacBook Pro 14\" M3",
            "description": "Laptop profesional Apple con chip M3, 16GB RAM, 512GB SSD",
            "sku": "APPLE-MBP-14-M3-001",
            "category": "Laptops",
            "price": 8500000.0,
            "cost": 7200000.0,
            "supplier": "Apple Colombia",
            "minimum_stock": 3,
            "maximum_stock": 25,
            "reorder_point": 8
        },
        {
            "name": "iPhone 15 Pro 256GB",
            "description": "Smartphone Apple iPhone 15 Pro con 256GB de almacenamiento",
            "sku": "APPLE-IP15-PRO-256",
            "category": "Smartphones",
            "price": 5200000.0,
            "cost": 4400000.0,
            "supplier": "Apple Colombia",
            "minimum_stock": 5,
            "maximum_stock": 40,
            "reorder_point": 12
        },
        {
            "name": "Samsung Galaxy S24 Ultra",
            "description": "Smartphone Samsung Galaxy S24 Ultra 512GB",
            "sku": "SAMSUNG-S24-ULTRA-512",
            "category": "Smartphones", 
            "price": 4800000.0,
            "cost": 4000000.0,
            "supplier": "Samsung Colombia",
            "minimum_stock": 8,
            "maximum_stock": 50,
            "reorder_point": 15
        },
        {
            "name": "iPad Air 11\" M2",
            "description": "Tablet Apple iPad Air con chip M2, 256GB WiFi",
            "sku": "APPLE-IPAD-AIR-M2-256",
            "category": "Tablets",
            "price": 3200000.0,
            "cost": 2700000.0,
            "supplier": "Apple Colombia",
            "minimum_stock": 6,
            "maximum_stock": 30,
            "reorder_point": 10
        },
        
        # Accesorios Premium
        {
            "name": "AirPods Pro 2da Gen",
            "description": "Audífonos inalámbricos Apple con cancelación de ruido",
            "sku": "APPLE-AIRPODS-PRO-2",
            "category": "Audio",
            "price": 1200000.0,
            "cost": 950000.0,
            "supplier": "Apple Colombia",
            "minimum_stock": 15,
            "maximum_stock": 80,
            "reorder_point": 25
        },
        {
            "name": "Sony WH-1000XM5",
            "description": "Audífonos inalámbricos Sony con cancelación de ruido premium",
            "sku": "SONY-WH1000XM5-BK",
            "category": "Audio",
            "price": 1500000.0,
            "cost": 1200000.0,
            "supplier": "Sony Colombia",
            "minimum_stock": 10,
            "maximum_stock": 60,
            "reorder_point": 20
        },
        {
            "name": "Magic Keyboard para iPad",
            "description": "Teclado magnético Apple para iPad Air/Pro",
            "sku": "APPLE-MAGIC-KB-IPAD",
            "category": "Accesorios",
            "price": 1400000.0,
            "cost": 1100000.0,
            "supplier": "Apple Colombia",
            "minimum_stock": 8,
            "maximum_stock": 40,
            "reorder_point": 15
        },
        
        # Gaming
        {
            "name": "PlayStation 5 Slim",
            "description": "Consola Sony PlayStation 5 modelo Slim 1TB",
            "sku": "SONY-PS5-SLIM-1TB",
            "category": "Gaming",
            "price": 2800000.0,
            "cost": 2300000.0,
            "supplier": "Sony Colombia",
            "minimum_stock": 4,
            "maximum_stock": 20,
            "reorder_point": 8
        },
        {
            "name": "Nintendo Switch OLED",
            "description": "Consola Nintendo Switch modelo OLED",
            "sku": "NINTENDO-SWITCH-OLED",
            "category": "Gaming",
            "price": 1800000.0,
            "cost": 1500000.0,
            "supplier": "Nintendo Colombia",
            "minimum_stock": 6,
            "maximum_stock": 35,
            "reorder_point": 12
        },
        
        # Smart Home
        {
            "name": "Apple TV 4K 128GB",
            "description": "Reproductor multimedia Apple TV 4K con 128GB",
            "sku": "APPLE-TV-4K-128",
            "category": "Smart Home",
            "price": 850000.0,
            "cost": 700000.0,
            "supplier": "Apple Colombia",
            "minimum_stock": 12,
            "maximum_stock": 50,
            "reorder_point": 20
        },
        {
            "name": "Echo Dot 5ta Gen",
            "description": "Altavoz inteligente Amazon Echo Dot con Alexa",
            "sku": "AMAZON-ECHO-DOT-5",
            "category": "Smart Home",
            "price": 280000.0,
            "cost": 220000.0,
            "supplier": "Amazon",
            "minimum_stock": 25,
            "maximum_stock": 100,
            "reorder_point": 40
        },
        
        # Accesorios Diversos
        {
            "name": "Cargador MagSafe 15W",
            "description": "Cargador inalámbrico Apple MagSafe 15W",
            "sku": "APPLE-MAGSAFE-15W",
            "category": "Cargadores",
            "price": 220000.0,
            "cost": 180000.0,
            "supplier": "Apple Colombia",
            "minimum_stock": 30,
            "maximum_stock": 120,
            "reorder_point": 50
        }
    ]
    
    created_products = []
    for product_data in demo_products:
        existing = db.query(Product).filter(Product.sku == product_data["sku"]).first()
        if not existing:
            product = Product(**product_data)
            db.add(product)
            db.flush()
            created_products.append(product)
            print(f"📦 Producto creado: {product.name}")
        else:
            created_products.append(existing)
            print(f"📦 Producto ya existe: {existing.name}")
    
    db.commit()
    return created_products

def create_demo_inventory(db: Session, products: list, locations: list):
    """Crear inventario de demostración realista"""
    print("📊 Creando inventario de demostración...")
    
    for product in products:
        for location in locations:
            # Determinar stock base según el tipo de ubicación
            if "Almacén" in location.name:
                # Almacenes tienen más stock
                base_stock = random.randint(
                    int(product.minimum_stock * 2), 
                    int(product.maximum_stock * 0.8)
                )
            else:
                # Tiendas tienen menos stock
                base_stock = random.randint(
                    product.minimum_stock, 
                    int(product.maximum_stock * 0.4)
                )
            
            # Crear movimiento inicial
            initial_movement = InventoryMovement(
                product_id=product.id,
                location=location.code,
                movement_type='in',
                quantity=base_stock,
                unit_cost=product.cost,
                total_cost=base_stock * product.cost,
                reference="STOCK_INICIAL",
                notes=f"Stock inicial para {location.name}",
                created_at=datetime.now() - timedelta(days=30)
            )
            db.add(initial_movement)
            
            # Crear stock actual
            current_stock = CurrentStock(
                product_id=product.id,
                location=location.code,
                quantity_on_hand=base_stock,
                quantity_reserved=0,
                quantity_available=base_stock,
                average_cost=product.cost,
                last_movement_date=datetime.now() - timedelta(days=30)
            )
            db.add(current_stock)
            
            # Crear algunos movimientos adicionales aleatorios
            for i in range(random.randint(3, 8)):
                days_ago = random.randint(1, 29)
                movement_type = random.choice(['in', 'out', 'adjustment'])
                
                if movement_type == 'in':
                    quantity = random.randint(5, 20)
                    reference = f"COMPRA-{random.randint(1000, 9999)}"
                    notes = "Reposición de inventario"
                elif movement_type == 'out':
                    quantity = -random.randint(1, min(10, base_stock // 2))
                    reference = f"VENTA-{random.randint(1000, 9999)}"
                    notes = "Venta a cliente"
                else:  # adjustment
                    quantity = random.randint(-5, 5)
                    reference = f"AJUSTE-{random.randint(1000, 9999)}"
                    notes = "Ajuste de inventario"
                
                movement = InventoryMovement(
                    product_id=product.id,
                    location=location.code,
                    movement_type=movement_type,
                    quantity=abs(quantity),
                    unit_cost=product.cost,
                    total_cost=abs(quantity) * product.cost,
                    reference=reference,
                    notes=notes,
                    created_at=datetime.now() - timedelta(days=days_ago)
                )
                db.add(movement)
                
                # Actualizar stock actual
                current_stock.quantity_on_hand += quantity
                current_stock.quantity_available = current_stock.quantity_on_hand - current_stock.quantity_reserved
                current_stock.last_movement_date = movement.created_at
    
    db.commit()
    print("✅ Inventario de demostración creado")

def create_demo_notifications(db: Session):
    """Crear notificaciones de demostración"""
    demo_notifications = [
        {
            "title": "Stock Bajo - iPhone 15 Pro",
            "message": "El iPhone 15 Pro 256GB tiene stock bajo en Tienda Centro (3 unidades restantes)",
            "type": "warning",
            "is_read": False,
            "created_at": datetime.now() - timedelta(hours=2)
        },
        {
            "title": "Nueva Compra Registrada",
            "message": "Se registró una nueva compra de 50 unidades de AirPods Pro 2da Gen",
            "type": "info",
            "is_read": False,
            "created_at": datetime.now() - timedelta(hours=5)
        },
        {
            "title": "Reorden Necesario",
            "message": "PlayStation 5 Slim necesita reorden en Almacén Principal",
            "type": "warning",
            "is_read": True,
            "created_at": datetime.now() - timedelta(days=1)
        },
        {
            "title": "Venta Importante",
            "message": "Venta de 5 MacBook Pro 14\" M3 por valor de $42,500,000",
            "type": "success",
            "is_read": True,
            "created_at": datetime.now() - timedelta(days=2)
        },
        {
            "title": "Nuevo Usuario Registrado",
            "message": "Se registró un nuevo usuario: María González (Vendedor)",
            "type": "info",
            "is_read": False,
            "created_at": datetime.now() - timedelta(hours=8)
        }
    ]
    
    for notification_data in demo_notifications:
        notification = Notification(**notification_data)
        db.add(notification)
        print(f"🔔 Notificación creada: {notification.title}")
    
    db.commit()

def main():
    """Función principal para crear todos los datos de demo"""
    print("🎨 Iniciando creación de datos de demostración para Decorativa...")
    print("=" * 60)
    
    # Crear sesión de base de datos
    db = SessionLocal()
    
    try:
        # Crear ubicaciones
        print("\n1. Creando ubicaciones...")
        locations = create_demo_locations(db)
        
        # Crear productos
        print("\n2. Creando productos...")
        products = create_demo_products(db)
        
        # Crear inventario
        print("\n3. Creando inventario...")
        create_demo_inventory(db, products, locations)
        
        # Crear notificaciones
        print("\n4. Creando notificaciones...")
        create_demo_notifications(db)
        
        print("\n" + "=" * 60)
        print("🎉 ¡Datos de demostración creados exitosamente!")
        print("\nResumen:")
        print(f"📍 Ubicaciones: {len(locations)}")
        print(f"📦 Productos: {len(products)}")
        print(f"📊 Inventario distribuido en todas las ubicaciones")
        print(f"🔔 Notificaciones de ejemplo creadas")
        print("\n¡Decorativa está listo para la demostración! 🚀")
        
    except Exception as e:
        print(f"❌ Error creando datos de demo: {e}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    main()