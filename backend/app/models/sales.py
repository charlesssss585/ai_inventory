from sqlalchemy import Column, Integer, ForeignKey, Date

from app.database import Base



class Sale(Base):

    __tablename__ = "sales"



    id = Column(Integer, primary_key=True, index=True)

    product_id = Column(Integer)

    quantity_sold = Column(Integer)

    sale_date = Column(Date) 