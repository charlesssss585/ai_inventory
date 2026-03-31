from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate, ProductResponse

router = APIRouter(prefix="/products", tags=["Products"])


# ─── Helper: compute risk status from DB model ───────────────────────────────
def compute_risk(product: Product) -> str:
    stock = product.current_stock or 0
    threshold = product.reorder_level or 20
    if stock <= threshold * 0.5:
        return "CRITICAL"
    if stock <= threshold:
        return "LOW"
    return "SAFE"


# ─── GET /products/ ──────────────────────────────────────────────────────────
@router.get("/", response_model=list[ProductResponse])
def get_products(db: Session = Depends(get_db)):
    return db.query(Product).all()


# ─── GET /products/{product_id} ──────────────────────────────────────────────
@router.get("/{product_id}", response_model=ProductResponse)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


# ─── POST /products/ ─────────────────────────────────────────────────────────
@router.post("/", response_model=ProductResponse, status_code=201)
def create_product(payload: ProductCreate, db: Session = Depends(get_db)):
    data = payload.model_dump() if hasattr(payload, "model_dump") else payload.dict()
    new_product = Product(**data)
    db.add(new_product)
    db.commit()
    db.refresh(new_product)
    return new_product


# ─── PUT /products/{product_id} ──────────────────────────────────────────────
@router.put("/{product_id}", response_model=ProductResponse)
def update_product(product_id: int, payload: ProductUpdate, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # Only update fields that were explicitly provided (not None)
    update_data = payload.model_dump(exclude_none=True) if hasattr(payload, "model_dump") else payload.dict(exclude_none=True)
    for field, value in update_data.items():
        setattr(product, field, value)

    db.commit()
    db.refresh(product)
    return product


# ─── DELETE /products/{product_id} ───────────────────────────────────────────
@router.delete("/{product_id}", status_code=204)
def delete_product(product_id: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    db.delete(product)
    db.commit()


# ─── POST /products/sell/{product_id} ────────────────────────────────────────
@router.post("/sell/{product_id}")
def sell_product(product_id: int, amount: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    if (product.current_stock or 0) < amount:
        raise HTTPException(status_code=400, detail="Insufficient stock")

    product.current_stock = (product.current_stock or 0) - amount
    db.commit()
    db.refresh(product)
    return {
        "message": "Sale recorded",
        "remaining_stock": product.current_stock,
        "risk_status": compute_risk(product),
    }


# ─── POST /products/restock/{product_id} ─────────────────────────────────────
@router.post("/restock/{product_id}")
def restock_product(product_id: int, amount: int, db: Session = Depends(get_db)):
    product = db.query(Product).filter(Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    product.current_stock = (product.current_stock or 0) + amount
    db.commit()
    db.refresh(product)
    return {
        "message": "Restock recorded",
        "current_stock": product.current_stock,
        "risk_status": compute_risk(product),
    }
