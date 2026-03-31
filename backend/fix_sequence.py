from app.database import engine
from sqlalchemy import text

print("Fixing PostgreSQL sequence for products table...")
try:
    with engine.begin() as conn:
        conn.execute(text("SELECT setval(pg_get_serial_sequence('products', 'id'), coalesce(max(id), 1), max(id) IS NOT null) FROM products;"))
        print("Sequence updated successfully!")
except Exception as e:
    print(f"Failed to update sequence: {e}")
