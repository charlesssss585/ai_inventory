from sqlalchemy import Column, Integer, String, Float
from app.database import Base


class Product(Base):
    __tablename__ = "products"
    

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    category=Column(String)
    cost_price = Column(Float)
    selling_price=Column(Float)
    current_stock = Column(Integer)
    supplier = Column(String)
    warehouse = Column(String)
    reorder_level = Column(Integer, default=20)