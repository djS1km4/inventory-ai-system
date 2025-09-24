import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestRegressor
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error
from datetime import datetime, timedelta
from typing import Dict, List, Tuple, Optional
import joblib
import os

class DemandForecastingService:
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.feature_columns = [
            'day_of_week', 'month', 'quarter', 'is_weekend',
            'moving_avg_7', 'moving_avg_30', 'trend', 'seasonality'
        ]
        
    def prepare_features(self, data: pd.DataFrame) -> pd.DataFrame:
        """Prepare features for demand forecasting"""
        df = data.copy()
        
        # Ensure date column is datetime
        if 'date' in df.columns:
            df['date'] = pd.to_datetime(df['date'])
            df = df.set_index('date')
        
        # Time-based features
        df['day_of_week'] = df.index.dayofweek
        df['month'] = df.index.month
        df['quarter'] = df.index.quarter
        df['is_weekend'] = (df.index.dayofweek >= 5).astype(int)
        
        # Moving averages
        df['moving_avg_7'] = df['quantity'].rolling(window=7, min_periods=1).mean()
        df['moving_avg_30'] = df['quantity'].rolling(window=30, min_periods=1).mean()
        
        # Trend (simple linear trend)
        df['trend'] = range(len(df))
        
        # Simple seasonality (monthly pattern)
        df['seasonality'] = np.sin(2 * np.pi * df.index.dayofyear / 365.25)
        
        return df
    
    def train_model(self, historical_data: List[Dict]) -> Dict:
        """Train demand forecasting model"""
        try:
            # Convert to DataFrame
            df = pd.DataFrame(historical_data)
            
            # Prepare features
            df = self.prepare_features(df)
            
            # Remove rows with NaN values
            df = df.dropna()
            
            if len(df) < 10:
                return {"error": "Insufficient data for training (minimum 10 records required)"}
            
            # Prepare features and target
            X = df[self.feature_columns]
            y = df['quantity']
            
            # Scale features
            X_scaled = self.scaler.fit_transform(X)
            
            # Split data
            X_train, X_test, y_train, y_test = train_test_split(
                X_scaled, y, test_size=0.2, random_state=42
            )
            
            # Train model
            self.model = RandomForestRegressor(
                n_estimators=100,
                max_depth=10,
                random_state=42
            )
            self.model.fit(X_train, y_train)
            
            # Evaluate model
            y_pred = self.model.predict(X_test)
            mae = mean_absolute_error(y_test, y_pred)
            rmse = np.sqrt(mean_squared_error(y_test, y_pred))
            
            return {
                "status": "success",
                "mae": mae,
                "rmse": rmse,
                "feature_importance": dict(zip(self.feature_columns, self.model.feature_importances_))
            }
            
        except Exception as e:
            return {"error": f"Training failed: {str(e)}"}
    
    def predict_demand(self, product_id: int, days_ahead: int = 30) -> List[Dict]:
        """Predict demand for the next N days"""
        if self.model is None:
            return []
        
        predictions = []
        base_date = datetime.now()
        
        for i in range(days_ahead):
            pred_date = base_date + timedelta(days=i)
            
            # Create feature vector for prediction
            features = {
                'day_of_week': pred_date.weekday(),
                'month': pred_date.month,
                'quarter': (pred_date.month - 1) // 3 + 1,
                'is_weekend': 1 if pred_date.weekday() >= 5 else 0,
                'moving_avg_7': 10,  # Default values - in real scenario, use recent data
                'moving_avg_30': 10,
                'trend': i,
                'seasonality': np.sin(2 * np.pi * pred_date.timetuple().tm_yday / 365.25)
            }
            
            # Convert to array and scale
            feature_array = np.array([[features[col] for col in self.feature_columns]])
            feature_scaled = self.scaler.transform(feature_array)
            
            # Make prediction
            predicted_demand = self.model.predict(feature_scaled)[0]
            confidence = min(0.95, max(0.5, 1 - (i / days_ahead) * 0.3))  # Decreasing confidence
            
            predictions.append({
                "date": pred_date.isoformat(),
                "predicted_demand": max(0, predicted_demand),
                "confidence_score": confidence
            })
        
        return predictions

class StockOptimizationService:
    def __init__(self):
        pass
    
    def calculate_safety_stock(self, avg_demand: float, lead_time: int, 
                             demand_std: float, service_level: float = 0.95) -> int:
        """Calculate safety stock using statistical method"""
        from scipy.stats import norm
        
        # Z-score for service level
        z_score = norm.ppf(service_level)
        
        # Safety stock formula
        safety_stock = z_score * demand_std * np.sqrt(lead_time)
        
        return max(0, int(safety_stock))
    
    def calculate_reorder_point(self, avg_demand: float, lead_time: int, 
                              safety_stock: int) -> int:
        """Calculate reorder point"""
        return int(avg_demand * lead_time + safety_stock)
    
    def calculate_economic_order_quantity(self, annual_demand: float, 
                                        ordering_cost: float, 
                                        holding_cost: float) -> int:
        """Calculate Economic Order Quantity (EOQ)"""
        if holding_cost <= 0:
            return int(annual_demand / 12)  # Monthly demand as fallback
        
        eoq = np.sqrt((2 * annual_demand * ordering_cost) / holding_cost)
        return max(1, int(eoq))
    
    def optimize_stock_levels(self, product_data: Dict) -> Dict:
        """Optimize stock levels for a product"""
        try:
            # Extract data
            current_stock = product_data.get('current_stock', 0)
            avg_demand = product_data.get('avg_daily_demand', 1)
            demand_std = product_data.get('demand_std', avg_demand * 0.3)
            lead_time = product_data.get('lead_time_days', 7)
            service_level = product_data.get('service_level', 0.95)
            annual_demand = avg_demand * 365
            ordering_cost = product_data.get('ordering_cost', 50)
            holding_cost = product_data.get('holding_cost_per_unit', 2)
            
            # Calculate optimal values
            safety_stock = self.calculate_safety_stock(
                avg_demand, lead_time, demand_std, service_level
            )
            
            reorder_point = self.calculate_reorder_point(
                avg_demand, lead_time, safety_stock
            )
            
            eoq = self.calculate_economic_order_quantity(
                annual_demand, ordering_cost, holding_cost
            )
            
            # Calculate recommended stock level
            recommended_stock = reorder_point + eoq
            
            # Calculate optimization score (0-100)
            current_efficiency = 1 / (1 + abs(current_stock - recommended_stock) / recommended_stock)
            optimization_score = current_efficiency * 100
            
            return {
                "current_stock": current_stock,
                "recommended_stock": recommended_stock,
                "reorder_point": reorder_point,
                "reorder_quantity": eoq,
                "safety_stock": safety_stock,
                "optimization_score": optimization_score,
                "status": "success"
            }
            
        except Exception as e:
            return {"error": f"Optimization failed: {str(e)}"}

class ABCAnalysisService:
    def __init__(self):
        pass
    
    def perform_abc_analysis(self, products_data: List[Dict]) -> List[Dict]:
        """Perform ABC analysis on products"""
        df = pd.DataFrame(products_data)
        
        # Calculate annual value (price * annual_demand)
        df['annual_value'] = df['price'] * df['annual_demand']
        
        # Sort by annual value
        df = df.sort_values('annual_value', ascending=False)
        
        # Calculate cumulative percentage
        df['cumulative_value'] = df['annual_value'].cumsum()
        total_value = df['annual_value'].sum()
        df['cumulative_percentage'] = (df['cumulative_value'] / total_value) * 100
        
        # Assign ABC classification
        def assign_abc_class(cum_pct):
            if cum_pct <= 80:
                return 'A'
            elif cum_pct <= 95:
                return 'B'
            else:
                return 'C'
        
        df['abc_classification'] = df['cumulative_percentage'].apply(assign_abc_class)
        
        return df.to_dict('records')
    
    def perform_xyz_analysis(self, products_data: List[Dict]) -> List[Dict]:
        """Perform XYZ analysis based on demand variability"""
        df = pd.DataFrame(products_data)
        
        # Calculate coefficient of variation
        df['cv'] = df['demand_std'] / df['avg_demand']
        
        # Assign XYZ classification
        def assign_xyz_class(cv):
            if cv <= 0.5:
                return 'X'  # Low variability
            elif cv <= 1.0:
                return 'Y'  # Medium variability
            else:
                return 'Z'  # High variability
        
        df['xyz_classification'] = df['cv'].apply(assign_xyz_class)
        
        return df.to_dict('records')