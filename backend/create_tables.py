import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import connect_to_db_with_retry
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base
from models import DataMarketplace

def create_tables():
    """Create all tables in the database."""
    connect_to_db_with_retry()
    
    # Import after connection to get the global engine
    from database import engine
    Base = declarative_base()
    
    print(f"Engine: {engine}")
    if engine is not None:
        Base.metadata.create_all(bind=engine)
        print("Tables created successfully!")
    else:
        print("Engine is None, cannot create tables")

if __name__ == "__main__":
    create_tables()
