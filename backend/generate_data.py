import random
from sqlalchemy.orm import Session
from app.database import SessionLocal
from app.models.product import Product

db: Session = SessionLocal()

categories = ["Electronics", "Grocery", "Clothing", "Furniture"]
suppliers = ["Supplier_A", "Supplier_B", "Supplier_C"]
warehouses = ["Warehouse_1", "Warehouse_2", "Warehouse_3"]

for i in range(1000):
    product = Product(
        name=f"Product_{i}",
        category=random.choice(categories),
        cost_price=random.randint(100, 1000),
        selling_price=random.randint(200, 1500),
        quantity=random.randint(0, 500),
        supplier=random.choice(suppliers),
        warehouse=random.choice(warehouses),
        reorder_level=random.randint(5,25)
    )
    db.add(product)

db.commit()
db.close()

print("1000 products inserted successfully.")