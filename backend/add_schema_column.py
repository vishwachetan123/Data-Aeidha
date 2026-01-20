import database
from sqlalchemy import text

# Connect to database first
database.connect_to_db_with_retry()

# Connect to database
db = database.SessionLocal()

try:
    # Add schema column to the existing table
    print("Adding schema column to datamarketplace table...")
    db.execute(text("""
        ALTER TABLE datamarketplace 
        ADD COLUMN `schema` TEXT 
        AFTER link_to_data
    """))
    db.commit()
    print("Schema column added successfully!")
    
    # Verify the column was added
    result = db.execute(text("DESCRIBE datamarketplace"))
    columns = result.fetchall()
    print("\nTable structure:")
    for column in columns:
        print(f"{column[0]}: {column[1]}")
        
finally:
    db.close()
