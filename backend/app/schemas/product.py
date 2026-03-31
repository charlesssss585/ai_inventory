from pydantic import BaseModel
from typing import Optional


# ─── Base schema shared by Create and Update ───
class ProductBase(BaseModel):
    name: str
    category: Optional[str] = None
    cost_price: Optional[float] = None
    selling_price: Optional[float] = None
    current_stock: Optional[int] = 0
    reorder_level: Optional[int] = 20
    supplier: Optional[str] = None
    warehouse: Optional[str] = None


# ─── Used for POST /products/ ───
class ProductCreate(ProductBase):
    name: str  # name is required


# ─── Used for PUT /products/{id}  (all fields optional so partial updates work) ───
class ProductUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    cost_price: Optional[float] = None
    selling_price: Optional[float] = None
    current_stock: Optional[int] = None
    reorder_level: Optional[int] = None
    supplier: Optional[str] = None
    warehouse: Optional[str] = None


# ─── Used for GET responses — returns ALL fields ───
class ProductResponse(BaseModel):
    id: int
    name: str
    category: Optional[str] = None
    cost_price: Optional[float] = None
    selling_price: Optional[float] = None
    current_stock: Optional[int] = None
    reorder_level: Optional[int] = None
    supplier: Optional[str] = None
    warehouse: Optional[str] = None

    class Config:
        from_attributes = True  # Required for SQLAlchemy → Pydantic conversion