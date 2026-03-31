from app.database import SessionLocal, engine
from app.models.product import Product

print("Testing database insert...")
db = SessionLocal()
try:
    product = Product(
        name="Test Item 123",
        category="Test Category",
        cost_price=10.5,
        selling_price=15.0,
        current_stock=100,
        reorder_level=20,
        supplier="Test Supplier",
        warehouse="Test Warehouse"
    )
    db.add(product)
    db.commit()
    print("Insert succeeded!")
except Exception as e:
    print(f"Insert failed with exception: {type(e).__name__}")
    print(str(e))
finally:
    db.close()
