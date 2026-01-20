from sqlalchemy import create_engine, text
from database import DB_URL, connect_to_db_with_retry

def add_created_at_column():
    """Add created_at column to existing datamarketplace table."""
    connect_to_db_with_retry()
    
    engine = create_engine(DB_URL)
    
    with engine.connect() as connection:
        # Add created_at column if it doesn't exist
        alter_sql = """
        ALTER TABLE datamarketplace 
        ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL;
        """
        
        try:
            connection.execute(text(alter_sql))
            connection.commit()
            print("created_at column added successfully!")
        except Exception as e:
            if "Duplicate column name" in str(e):
                print("created_at column already exists!")
            else:
                print(f"Error adding column: {e}")

if __name__ == "__main__":
    add_created_at_column()
