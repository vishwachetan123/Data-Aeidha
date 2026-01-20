#!/usr/bin/env python3
"""
Migration script to add new columns to datamarketplace table
"""
import database
from sqlalchemy import text

def migrate():
    try:
        db = database.connect_to_db_with_retry()
        session = database.SessionLocal()
        
        # Add new columns if they don't exist
        alter_statements = [
            "ALTER TABLE datamarketplace ADD COLUMN team VARCHAR(255)",
            "ALTER TABLE datamarketplace ADD COLUMN reason TEXT",
            "ALTER TABLE datamarketplace ADD COLUMN purpose TEXT", 
            "ALTER TABLE datamarketplace ADD COLUMN refresh_rate VARCHAR(100)",
            "ALTER TABLE datamarketplace ADD COLUMN request_comments TEXT"
        ]
        
        for statement in alter_statements:
            try:
                session.execute(text(statement))
                print(f"Executed: {statement}")
            except Exception as e:
                if "Duplicate column name" in str(e):
                    print(f"Column already exists: {statement}")
                else:
                    print(f"Error executing {statement}: {e}")
        
        session.commit()
        session.close()
        print("Migration completed successfully!")
        
    except Exception as e:
        print(f"Migration failed: {e}")

if __name__ == "__main__":
    migrate()
