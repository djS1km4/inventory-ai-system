from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func, desc
from typing import List, Dict, Optional
from datetime import datetime, timedelta
from ..database import get_db
from ..models.product import Product
from ..models.inventory import InventoryMovement, CurrentStock
from ..models.prediction import (
    DemandPrediction, StockOptimization, SalesAnalytics,
    DemandPredictionCreate, StockOptimizationBase, SalesAnalyticsBase
)
from ..services.ml_service import (
    DemandForecastingService, StockOptimizationService, ABCAnalysisService
)

router = APIRouter(prefix="/analytics", tags=["analytics"])

# Initialize ML services
demand_service = DemandForecastingService()
optimization_service = StockOptimizationService()
abc_service = ABCAnalysisService()

@router.post("/train-demand-model")
def train_demand_forecasting_model(
    product_id: Optional[int] = None,
    db: Session = Depends(get_db)
):
    """Train demand forecasting model with historical data"""
    try:
        # Get historical movement data
        query = db.query(InventoryMovement).filter(
            InventoryMovement.movement_type == "OUT"
        )
        
        if product_id:
            query = query.filter(InventoryMovement.product_id == product_id)
        
        movements = query.all()
        
        if not movements:
            raise HTTPException(status_code=400, detail="No historical data available")
        
        # Prepare training data
        training_data = []
        for movement in movements:
            training_data.append({
                "date": movement.created_at,
                "quantity": movement.quantity,
                "product_id": movement.product_id
            })
        
        # Train model
        result = demand_service.train_model(training_data)
        
        if "error" in result:
            raise HTTPException(status_code=400, detail=result["error"])
        
        return {
            "message": "Model trained successfully",
            "metrics": {
                "mae": result["mae"],
                "rmse": result["rmse"],
                "feature_importance": result["feature_importance"]
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Training failed: {str(e)}")

@router.get("/demand-forecast/{product_id}")
def get_demand_forecast(
    product_id: int,
    days_ahead: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db)
):
    """Get demand forecast for a specific product"""
    # Verify product exists
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Generate predictions
    predictions = demand_service.predict_demand(product_id, days_ahead)
    
    # Save predictions to database
    for pred in predictions:
        db_prediction = DemandPrediction(
            product_id=product_id,
            prediction_date=datetime.fromisoformat(pred["date"].replace("Z", "+00:00")),
            predicted_demand=pred["predicted_demand"],
            confidence_score=pred["confidence_score"]
        )
        db.add(db_prediction)
    
    db.commit()
    
    return {
        "product_id": product_id,
        "product_name": product.name,
        "forecast_period": f"{days_ahead} days",
        "predictions": predictions
    }

@router.get("/stock-optimization/{product_id}")
def get_stock_optimization(product_id: int, db: Session = Depends(get_db)):
    """Get stock optimization recommendations for a product"""
    # Verify product exists
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    # Get current stock
    current_stock = db.query(CurrentStock).filter(
        CurrentStock.product_id == product_id
    ).first()
    
    # Calculate historical demand statistics
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    recent_movements = db.query(InventoryMovement).filter(
        InventoryMovement.product_id == product_id,
        InventoryMovement.movement_type == "OUT",
        InventoryMovement.created_at >= thirty_days_ago
    ).all()
    
    if not recent_movements:
        # Use default values if no historical data
        avg_demand = 1
        demand_std = 0.3
    else:
        daily_demands = {}
        for movement in recent_movements:
            date_key = movement.created_at.date()
            if date_key not in daily_demands:
                daily_demands[date_key] = 0
            daily_demands[date_key] += movement.quantity
        
        demands = list(daily_demands.values())
        avg_demand = sum(demands) / len(demands) if demands else 1
        demand_std = (sum((x - avg_demand) ** 2 for x in demands) / len(demands)) ** 0.5 if len(demands) > 1 else avg_demand * 0.3
    
    # Prepare optimization data
    optimization_data = {
        "current_stock": current_stock.quantity_on_hand if current_stock else 0,
        "avg_daily_demand": avg_demand,
        "demand_std": demand_std,
        "lead_time_days": 7,  # Default lead time
        "service_level": 0.95,
        "ordering_cost": 50,
        "holding_cost_per_unit": product.price * 0.2  # 20% of product price
    }
    
    # Get optimization recommendations
    optimization_result = optimization_service.optimize_stock_levels(optimization_data)
    
    if "error" in optimization_result:
        raise HTTPException(status_code=400, detail=optimization_result["error"])
    
    # Save optimization to database
    db_optimization = StockOptimization(
        product_id=product_id,
        current_stock=optimization_result["current_stock"],
        recommended_stock=optimization_result["recommended_stock"],
        reorder_point=optimization_result["reorder_point"],
        reorder_quantity=optimization_result["reorder_quantity"],
        optimization_score=optimization_result["optimization_score"]
    )
    db.add(db_optimization)
    db.commit()
    
    return {
        "product_id": product_id,
        "product_name": product.name,
        "optimization": optimization_result
    }

@router.get("/abc-analysis")
def perform_abc_analysis(db: Session = Depends(get_db)):
    """Perform ABC analysis on all products"""
    # Get products with sales data
    products = db.query(Product).all()
    
    products_data = []
    for product in products:
        # Calculate annual demand from recent movements
        year_ago = datetime.utcnow() - timedelta(days=365)
        movements = db.query(InventoryMovement).filter(
            InventoryMovement.product_id == product.id,
            InventoryMovement.movement_type == "OUT",
            InventoryMovement.created_at >= year_ago
        ).all()
        
        annual_demand = sum(m.quantity for m in movements)
        
        # Calculate demand variability
        if movements:
            daily_demands = {}
            for movement in movements:
                date_key = movement.created_at.date()
                if date_key not in daily_demands:
                    daily_demands[date_key] = 0
                daily_demands[date_key] += movement.quantity
            
            demands = list(daily_demands.values())
            avg_demand = sum(demands) / len(demands) if demands else 0
            demand_std = (sum((x - avg_demand) ** 2 for x in demands) / len(demands)) ** 0.5 if len(demands) > 1 else 0
        else:
            avg_demand = 0
            demand_std = 0
        
        products_data.append({
            "id": product.id,
            "name": product.name,
            "sku": product.sku,
            "price": product.price,
            "annual_demand": annual_demand,
            "avg_demand": avg_demand,
            "demand_std": demand_std
        })
    
    # Perform ABC analysis
    abc_results = abc_service.perform_abc_analysis(products_data)
    
    # Perform XYZ analysis
    xyz_results = abc_service.perform_xyz_analysis(products_data)
    
    # Combine results
    combined_results = []
    for i, product in enumerate(abc_results):
        combined_results.append({
            **product,
            "xyz_classification": xyz_results[i]["xyz_classification"]
        })
    
    return {
        "analysis_date": datetime.utcnow().isoformat(),
        "total_products": len(combined_results),
        "results": combined_results
    }

@router.get("/sales-analytics")
def get_sales_analytics(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    db: Session = Depends(get_db)
):
    """Get sales analytics and trends"""
    if not start_date:
        start_date = datetime.utcnow() - timedelta(days=30)
    if not end_date:
        end_date = datetime.utcnow()
    
    # Get sales movements (OUT movements)
    movements = db.query(InventoryMovement).filter(
        InventoryMovement.movement_type == "OUT",
        InventoryMovement.created_at >= start_date,
        InventoryMovement.created_at <= end_date
    ).all()
    
    # Calculate analytics
    total_sales_volume = sum(m.quantity for m in movements)
    
    # Sales by product
    sales_by_product = {}
    for movement in movements:
        if movement.product_id not in sales_by_product:
            sales_by_product[movement.product_id] = 0
        sales_by_product[movement.product_id] += movement.quantity
    
    # Top selling products
    top_products = sorted(sales_by_product.items(), key=lambda x: x[1], reverse=True)[:10]
    
    # Sales by day
    sales_by_day = {}
    for movement in movements:
        date_key = movement.created_at.date().isoformat()
        if date_key not in sales_by_day:
            sales_by_day[date_key] = 0
        sales_by_day[date_key] += movement.quantity
    
    # Get product names for top products
    top_products_with_names = []
    for product_id, quantity in top_products:
        product = db.query(Product).filter(Product.id == product_id).first()
        top_products_with_names.append({
            "product_id": product_id,
            "product_name": product.name if product else "Unknown",
            "quantity_sold": quantity
        })
    
    analytics_data = {
        "period": {
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat()
        },
        "total_sales_volume": total_sales_volume,
        "total_transactions": len(movements),
        "average_transaction_size": total_sales_volume / len(movements) if movements else 0,
        "top_products": top_products_with_names,
        "daily_sales": sales_by_day
    }
    
    # Save analytics to database
    db_analytics = SalesAnalytics(
        period_start=start_date,
        period_end=end_date,
        total_sales_volume=total_sales_volume,
        total_transactions=len(movements),
        average_transaction_size=analytics_data["average_transaction_size"]
    )
    db.add(db_analytics)
    db.commit()
    
    return analytics_data

@router.get("/dashboard-metrics")
def get_dashboard_metrics(db: Session = Depends(get_db)):
    """Get key metrics for dashboard"""
    # Current date ranges
    today = datetime.utcnow().date()
    week_ago = datetime.utcnow() - timedelta(days=7)
    month_ago = datetime.utcnow() - timedelta(days=30)
    
    # Total products
    total_products = db.query(Product).count()
    
    # Total stock value
    stock_value = db.query(
        func.sum(CurrentStock.quantity_on_hand * Product.price)
    ).join(Product).scalar() or 0
    
    # Low stock alerts
    low_stock_count = db.query(CurrentStock).join(Product).filter(
        CurrentStock.quantity_on_hand < Product.minimum_stock
    ).count()
    
    # Recent sales (last 7 days)
    recent_sales = db.query(
        func.sum(InventoryMovement.quantity)
    ).filter(
        InventoryMovement.movement_type == "OUT",
        InventoryMovement.created_at >= week_ago
    ).scalar() or 0
    
    # Monthly sales
    monthly_sales = db.query(
        func.sum(InventoryMovement.quantity)
    ).filter(
        InventoryMovement.movement_type == "OUT",
        InventoryMovement.created_at >= month_ago
    ).scalar() or 0
    
    # Top moving products (last 30 days)
    top_products = db.query(
        InventoryMovement.product_id,
        func.sum(InventoryMovement.quantity).label("total_quantity")
    ).filter(
        InventoryMovement.movement_type == "OUT",
        InventoryMovement.created_at >= month_ago
    ).group_by(InventoryMovement.product_id).order_by(
        desc("total_quantity")
    ).limit(5).all()
    
    top_products_data = []
    for product_id, quantity in top_products:
        product = db.query(Product).filter(Product.id == product_id).first()
        top_products_data.append({
            "product_name": product.name if product else "Unknown",
            "quantity_sold": quantity
        })
    
    return {
        "total_products": total_products,
        "total_stock_value": round(stock_value, 2),
        "low_stock_alerts": low_stock_count,
        "weekly_sales": recent_sales,
        "monthly_sales": monthly_sales,
        "top_products": top_products_data,
        "last_updated": datetime.utcnow().isoformat()
    }

@router.get("/sales")
def get_sales_analytics_simplified(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    db: Session = Depends(get_db)
):
    """Get simplified sales analytics for frontend"""
    if not start_date:
        start_date = datetime.utcnow() - timedelta(days=30)
    if not end_date:
        end_date = datetime.utcnow()
    
    # Get sales movements (OUT movements)
    movements = db.query(InventoryMovement).filter(
        InventoryMovement.movement_type == "OUT",
        InventoryMovement.created_at >= start_date,
        InventoryMovement.created_at <= end_date
    ).all()
    
    # Calculate total sales and revenue
    total_sales = sum(m.quantity for m in movements)
    
    # Get product prices for revenue calculation
    total_revenue = 0
    for movement in movements:
        product = db.query(Product).filter(Product.id == movement.product_id).first()
        if product:
            total_revenue += movement.quantity * product.price
    
    # Calculate average order value
    average_order_value = total_revenue / len(movements) if movements else 0
    
    # Top selling products
    sales_by_product = {}
    revenue_by_product = {}
    for movement in movements:
        product = db.query(Product).filter(Product.id == movement.product_id).first()
        if product:
            if movement.product_id not in sales_by_product:
                sales_by_product[movement.product_id] = {
                    "product_id": movement.product_id,
                    "product_name": product.name,
                    "sku": product.sku,
                    "quantity_sold": 0,
                    "revenue": 0
                }
            sales_by_product[movement.product_id]["quantity_sold"] += movement.quantity
            sales_by_product[movement.product_id]["revenue"] += movement.quantity * product.price
    
    top_selling_products = sorted(sales_by_product.values(), key=lambda x: x["quantity_sold"], reverse=True)[:10]
    
    # Sales by category
    sales_by_category = {}
    for movement in movements:
        product = db.query(Product).filter(Product.id == movement.product_id).first()
        if product and product.category:
            if product.category not in sales_by_category:
                sales_by_category[product.category] = {"category": product.category, "quantity": 0, "revenue": 0}
            sales_by_category[product.category]["quantity"] += movement.quantity
            sales_by_category[product.category]["revenue"] += movement.quantity * product.price
    
    # Sales trends (daily)
    sales_trends = {}
    for movement in movements:
        date_key = movement.created_at.date().isoformat()
        product = db.query(Product).filter(Product.id == movement.product_id).first()
        if date_key not in sales_trends:
            sales_trends[date_key] = {"date": date_key, "sales": 0, "revenue": 0}
        sales_trends[date_key]["sales"] += movement.quantity
        if product:
            sales_trends[date_key]["revenue"] += movement.quantity * product.price
    
    return {
        "total_sales": total_sales,
        "total_revenue": round(total_revenue, 2),
        "average_order_value": round(average_order_value, 2),
        "top_selling_products": top_selling_products,
        "sales_by_category": list(sales_by_category.values()),
        "sales_trends": list(sales_trends.values())
    }

@router.get("/inventory")
def get_inventory_analytics(
    db: Session = Depends(get_db)
):
    """Get inventory analytics"""
    # Total items and value
    stock_query = db.query(CurrentStock).join(Product).all()
    
    total_items = sum(stock.quantity_on_hand for stock in stock_query)
    total_value = sum(stock.quantity_on_hand * stock.product.price for stock in stock_query)
    
    # Calculate turnover rate (simplified)
    # Get movements from last 30 days
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    movements = db.query(InventoryMovement).filter(
        InventoryMovement.movement_type == "OUT",
        InventoryMovement.created_at >= thirty_days_ago
    ).all()
    
    monthly_sales = sum(m.quantity for m in movements)
    turnover_rate = (monthly_sales / total_items * 12) if total_items > 0 else 0  # Annualized
    
    # Average stock level
    average_stock_level = total_items / len(stock_query) if stock_query else 0
    
    # Stock distribution by location
    stock_distribution = {}
    for stock in stock_query:
        location = stock.location or "Default"
        if location not in stock_distribution:
            stock_distribution[location] = {"location": location, "items": 0, "value": 0}
        stock_distribution[location]["items"] += stock.quantity_on_hand
        stock_distribution[location]["value"] += stock.quantity_on_hand * stock.product.price
    
    # Category analysis
    category_analysis = {}
    for stock in stock_query:
        category = stock.product.category or "Uncategorized"
        if category not in category_analysis:
            category_analysis[category] = {
                "category": category,
                "items": 0,
                "value": 0,
                "turnover_rate": 0
            }
        category_analysis[category]["items"] += stock.quantity_on_hand
        category_analysis[category]["value"] += stock.quantity_on_hand * stock.product.price
    
    # Movement analysis
    in_movements = db.query(InventoryMovement).filter(
        InventoryMovement.movement_type == "IN",
        InventoryMovement.created_at >= thirty_days_ago
    ).count()
    
    out_movements = db.query(InventoryMovement).filter(
        InventoryMovement.movement_type == "OUT",
        InventoryMovement.created_at >= thirty_days_ago
    ).count()
    
    movement_analysis = [
        {"movement_type": "IN", "count": in_movements, "total_quantity": sum(m.quantity for m in db.query(InventoryMovement).filter(InventoryMovement.movement_type == "IN", InventoryMovement.created_at >= thirty_days_ago).all())},
        {"movement_type": "OUT", "count": out_movements, "total_quantity": monthly_sales}
    ]
    
    return {
        "total_items": total_items,
        "total_value": round(total_value, 2),
        "turnover_rate": round(turnover_rate, 2),
        "average_stock_level": round(average_stock_level, 2),
        "stock_distribution": list(stock_distribution.values()),
        "category_analysis": list(category_analysis.values()),
        "movement_analysis": movement_analysis
    }

@router.get("/predictive")
def get_predictive_analytics(
    db: Session = Depends(get_db)
):
    """Get predictive analytics"""
    # Get products with historical data
    products = db.query(Product).all()
    
    demand_forecast = []
    reorder_recommendations = []
    
    for product in products[:10]:  # Limit to first 10 products for demo
        # Get historical movements for this product
        movements = db.query(InventoryMovement).filter(
            InventoryMovement.product_id == product.id,
            InventoryMovement.movement_type == "OUT"
        ).all()
        
        if movements:
            # Simple prediction based on average demand
            total_demand = sum(m.quantity for m in movements)
            avg_demand = total_demand / len(movements) if movements else 0
            predicted_demand = avg_demand * 30  # Predict for next 30 days
            
            # Get current stock
            current_stock = db.query(CurrentStock).filter(
                CurrentStock.product_id == product.id
            ).first()
            
            current_quantity = current_stock.quantity_on_hand if current_stock else 0
            
            demand_forecast.append({
                "product_id": product.id,
                "product_name": product.name,
                "predicted_demand": round(predicted_demand, 2),
                "confidence_score": 0.75,  # Mock confidence score
                "recommended_stock": round(predicted_demand * 1.2, 2)  # 20% buffer
            })
            
            # Reorder recommendation if stock is low
            if current_quantity < product.minimum_stock:
                reorder_recommendations.append({
                    "product_id": product.id,
                    "product_name": product.name,
                    "current_stock": current_quantity,
                    "minimum_stock": product.minimum_stock,
                    "recommended_order_quantity": max(product.minimum_stock * 2 - current_quantity, 0),
                    "urgency": "HIGH" if current_quantity == 0 else "MEDIUM",
                    "estimated_stockout_date": (datetime.utcnow() + timedelta(days=7)).isoformat()
                })
    
    return {
        "demand_forecast": demand_forecast,
        "reorder_recommendations": reorder_recommendations,
        "seasonal_trends": [],  # Placeholder for seasonal analysis
        "risk_analysis": {
            "high_risk_products": len([r for r in reorder_recommendations if r["urgency"] == "HIGH"]),
            "medium_risk_products": len([r for r in reorder_recommendations if r["urgency"] == "MEDIUM"]),
            "low_risk_products": len(products) - len(reorder_recommendations)
        }
    }

@router.get("/financial")
def get_financial_analytics(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    db: Session = Depends(get_db)
):
    """Get financial analytics"""
    if not start_date:
        start_date = datetime.utcnow() - timedelta(days=30)
    if not end_date:
        end_date = datetime.utcnow()
    
    # Get all movements in the period
    movements = db.query(InventoryMovement).filter(
        InventoryMovement.created_at >= start_date,
        InventoryMovement.created_at <= end_date
    ).all()
    
    total_revenue = 0
    total_cost = 0
    
    for movement in movements:
        product = db.query(Product).filter(Product.id == movement.product_id).first()
        if product:
            if movement.movement_type == "OUT":
                total_revenue += movement.quantity * product.price
            elif movement.movement_type == "IN":
                total_cost += movement.quantity * (product.cost or product.price * 0.7)  # Assume 70% cost if not specified
    
    gross_profit = total_revenue - total_cost
    profit_margin = (gross_profit / total_revenue * 100) if total_revenue > 0 else 0
    
    # Current inventory value
    current_stock = db.query(CurrentStock).join(Product).all()
    inventory_value = sum(stock.quantity_on_hand * stock.product.price for stock in current_stock)
    inventory_cost = sum(stock.quantity_on_hand * (stock.product.cost or stock.product.price * 0.7) for stock in current_stock)
    
    return {
        "total_revenue": round(total_revenue, 2),
        "total_cost": round(total_cost, 2),
        "gross_profit": round(gross_profit, 2),
        "profit_margin": round(profit_margin, 2),
        "inventory_value": round(inventory_value, 2),
        "inventory_cost": round(inventory_cost, 2),
        "roi": round((gross_profit / total_cost * 100) if total_cost > 0 else 0, 2),
        "period": {
            "start_date": start_date.isoformat(),
            "end_date": end_date.isoformat()
        }
    }

@router.get("/performance")
def get_performance_metrics(
    db: Session = Depends(get_db)
):
    """Get performance metrics"""
    # Get recent performance data (last 30 days)
    thirty_days_ago = datetime.utcnow() - timedelta(days=30)
    
    # Order fulfillment rate (simplified - assume all OUT movements are fulfilled orders)
    total_orders = db.query(InventoryMovement).filter(
        InventoryMovement.movement_type == "OUT",
        InventoryMovement.created_at >= thirty_days_ago
    ).count()
    
    # Inventory accuracy (simplified - assume 95% accuracy)
    inventory_accuracy = 95.0
    
    # Stock turnover
    total_stock = db.query(func.sum(CurrentStock.quantity_on_hand)).scalar() or 0
    total_sales = db.query(func.sum(InventoryMovement.quantity)).filter(
        InventoryMovement.movement_type == "OUT",
        InventoryMovement.created_at >= thirty_days_ago
    ).scalar() or 0
    
    stock_turnover = (total_sales / total_stock * 12) if total_stock > 0 else 0  # Annualized
    
    # Stockout frequency
    stockout_products = db.query(CurrentStock).filter(CurrentStock.quantity_on_hand == 0).count()
    total_products = db.query(Product).count()
    stockout_frequency = (stockout_products / total_products * 100) if total_products > 0 else 0
    
    # Average lead time (mock data)
    average_lead_time = 5.2
    
    return {
        "order_fulfillment_rate": 98.5,  # Mock data
        "inventory_accuracy": inventory_accuracy,
        "stock_turnover": round(stock_turnover, 2),
        "stockout_frequency": round(stockout_frequency, 2),
        "average_lead_time": average_lead_time,
        "on_time_delivery": 94.2,  # Mock data
        "cost_per_order": 12.50,  # Mock data
        "warehouse_utilization": 78.3,  # Mock data
        "last_updated": datetime.utcnow().isoformat()
    }