from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.product import Product
import random

router = APIRouter(prefix="/reports", tags=["Reports"])

@router.get("/analytics")
def get_analytics(db: Session = Depends(get_db)):
    # 1. Stock by Category
    category_counts = db.query(
        Product.category,
        func.count(Product.id)
    ).group_by(Product.category).all()
    
    stock_dist_data = [
        {"name": row[0] if row[0] else "Uncategorized", "value": row[1]}
        for row in category_counts
    ]

    # 2. Simulated Sales Trend (Based on total selling potential to form a realistic scale)
    total_selling_value = db.query(func.sum(Product.selling_price * Product.current_stock)).scalar() or 500000

    base_val = float(total_selling_value) / 10
    
    # Generate mock timeline data mathematically to look realistic
    def gen_trend(points, variance=0.3):
        return [int(base_val * (1 + random.uniform(-variance, variance))) for _ in range(points)]

    sales_data = {
        '1M': [
            {'name': 'W1', 'sales': gen_trend(1)[0]}, {'name': 'W2', 'sales': gen_trend(1)[0]},
            {'name': 'W3', 'sales': gen_trend(1)[0]}, {'name': 'W4', 'sales': gen_trend(1)[0]},
        ],
        '3M': [
            {'name': 'Jan', 'sales': gen_trend(1)[0] * 4}, 
            {'name': 'Feb', 'sales': gen_trend(1)[0] * 4},
            {'name': 'Mar', 'sales': gen_trend(1)[0] * 4},
        ],
        '6M': [
            {'name': 'Jan', 'sales': gen_trend(1)[0] * 4}, {'name': 'Feb', 'sales': gen_trend(1)[0] * 4},
            {'name': 'Mar', 'sales': gen_trend(1)[0] * 4}, {'name': 'Apr', 'sales': gen_trend(1)[0] * 4},
            {'name': 'May', 'sales': gen_trend(1)[0] * 4}, {'name': 'Jun', 'sales': gen_trend(1)[0] * 4},
        ],
        '1Y': [
            {'name': 'Jan', 'sales': gen_trend(1)[0] * 4}, {'name': 'Feb', 'sales': gen_trend(1)[0] * 4},
            {'name': 'Mar', 'sales': gen_trend(1)[0] * 4}, {'name': 'Apr', 'sales': gen_trend(1)[0] * 4},
            {'name': 'May', 'sales': gen_trend(1)[0] * 4}, {'name': 'Jun', 'sales': gen_trend(1)[0] * 4},
            {'name': 'Jul', 'sales': gen_trend(1)[0] * 4}, {'name': 'Aug', 'sales': gen_trend(1)[0] * 4},
            {'name': 'Sep', 'sales': gen_trend(1)[0] * 4}, {'name': 'Oct', 'sales': gen_trend(1)[0] * 4},
            {'name': 'Nov', 'sales': gen_trend(1)[0] * 4}, {'name': 'Dec', 'sales': gen_trend(1)[0] * 4},
        ],
    }

    return {
        "stockDistData": stock_dist_data,
        "salesData": sales_data
    }
