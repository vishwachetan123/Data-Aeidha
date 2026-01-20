from sqlalchemy import Column, Integer, String, Text, DateTime, DECIMAL
from sqlalchemy.sql import func, text
from database import Base

class DataMarketplace(Base):
    __tablename__ = "datamarketplace"

    id = Column(Integer, primary_key=True)
    title = Column(String(255))
    provider = Column(String(255))
    category = Column(String(100))
    description = Column(Text)
    rating = Column(DECIMAL(3,1))
    reviews = Column(Integer)
    data_quality_score = Column(String(50))
    data_source = Column(String(255))
    created_at = Column(DateTime, server_default=text('CURRENT_TIMESTAMP'), nullable=False)
    last_refreshed = Column(DateTime, server_default=text('CURRENT_TIMESTAMP'), onupdate=text('CURRENT_TIMESTAMP'), nullable=False)
    refresh_frequency = Column(String(50))
    owner = Column(String(255))
    type_of_data = Column(String(50))  # e.g., 'Excel', 'DB Link'
    link_to_data = Column(String(1024)) # URL to S3 or DB
    schema = Column(Text) # JSON schema of the data product
    team = Column(String(255)) # Team responsible for the data
    reason = Column(Text) # Reason for data creation/request
    purpose = Column(Text) # Purpose of the data product
    refresh_rate = Column(String(100)) # Data refresh rate
    request_comments = Column(Text) # Comments about the data request
