from sqlalchemy import create_engine, text, inspect
from database import DB_URL, connect_to_db_with_retry

def check_table_structure():
    """Check the actual structure of the datamarketplace table."""
    connect_to_db_with_retry()
    
    engine = create_engine(DB_URL)
    inspector = inspect(engine)
    
    # Get columns from the table
    columns = inspector.get_columns('datamarketplace')
    
    print("Table structure:")
    for column in columns:
        print(f"  {column['name']}: {column['type']} - Nullable: {column['nullable']}")
    
    # Check if created_at column exists
    created_at_exists = any(col['name'] == 'created_at' for col in columns)
    print(f"\ncreated_at column exists: {created_at_exists}")

if __name__ == "__main__":
    check_table_structure()
