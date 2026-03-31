from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.product import Product
from sqlalchemy import func

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/overview")
def get_dashboard_overview(db: Session = Depends(get_db)):

    total_products = db.query(Product).count()

    total_stock_value = db.query(
        func.sum(Product.price * Product.quantity)
    ).scalar() or 0

    low_stock_items = db.query(Product).filter(Product.quantity < 5).count()

    # Simple health score logic
    health_score = 100 - (low_stock_items * 5)
    if health_score < 0:
        health_score = 0

    return {
        "totalProducts": total_products,
        "totalStockValue": total_stock_value,
        "highRiskItems": low_stock_items,
        "healthScore": health_score
    }