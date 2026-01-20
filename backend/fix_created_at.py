from sqlalchemy import create_engine, text
from database import DB_URL, connect_to_db_with_retry

def check_and_fix_created_at():
    """Check and fix created_at values in the database."""
    connect_to_db_with_retry()
    
    engine = create_engine(DB_URL)
    
    with engine.connect() as connection:
        # Check current created_at values
        result = connection.execute(text("SELECT id, title, created_at FROM datamarketplace ORDER BY id LIMIT 5"))
        rows = result.fetchall()
        
        print("Current created_at values:")
        for row in rows:
            print(f"  ID {row[0]}: {row[1]} -> {row[2]}")
        
        # Update NULL created_at values to current timestamp for existing records
        print("\nUpdating NULL created_at values...")
        update_result = connection.execute(text("""
            UPDATE datamarketplace 
            SET created_at = NOW() 
            WHERE created_at IS NULL
        """))
        connection.commit()
        
        print(f"Updated {update_result.rowcount} records")
        
        # Verify the update
        result = connection.execute(text("SELECT id, title, created_at FROM datamarketplace ORDER BY id LIMIT 5"))
        rows = result.fetchall()
        
        print("\nUpdated created_at values:")
        for row in rows:
            print(f"  ID {row[0]}: {row[1]} -> {row[2]}")

if __name__ == "__main__":
    check_and_fix_created_at()
