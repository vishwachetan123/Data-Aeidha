from sqlalchemy import create_engine, text
from database import DB_URL, connect_to_db_with_retry

def cleanup_test_data():
    """Remove the test record we created."""
    connect_to_db_with_retry()
    
    engine = create_engine(DB_URL)
    
    with engine.connect() as connection:
        # Delete the test record
        result = connection.execute(text("DELETE FROM datamarketplace WHERE id = 1000"))
        connection.commit()
        
        print(f"Deleted {result.rowcount} test records")

if __name__ == "__main__":
    cleanup_test_data()
