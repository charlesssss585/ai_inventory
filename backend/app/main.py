from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware  # 1. Import Middleware
from app.database import engine, Base
from app.models.product import Product
from app.routers import product
from app.models.sales import Sale
from app.routers import dashboard
from app.routers import predict
from app.routers import reports

app = FastAPI()

# 2. Define your frontend's address
origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:8000",
]

# 3. Add the CORS middleware to your app
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # Allows GET, POST, DELETE, etc.
    allow_headers=["*"],  # Allows all headers
)

# Create database tables
Product.metadata.create_all(bind=engine)
Base.metadata.create_all(bind=engine)

# Include routers
app.include_router(dashboard.router)
app.include_router(product.router)
app.include_router(predict.router)
app.include_router(reports.router)

@app.get("/")
def read_root():
    return {"message": "AI Inventory Backend Running 🚀"}
