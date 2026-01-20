from sqlalchemy import create_engine, text
from database import DB_URL, connect_to_db_with_retry
from datetime import datetime, timedelta
import random

def update_random_dates():
    """Update all data products with random dates over the past year."""
    connect_to_db_with_retry()
    
    engine = create_engine(DB_URL)
    
    with engine.connect() as connection:
        # Get all current records
        result = connection.execute(text("SELECT id, title FROM datamarketplace ORDER BY id"))
        records = result.fetchall()
        
        print(f"Found {len(records)} records to update")
        
        # Generate random dates over the past year
        now = datetime.now()
        one_year_ago = now - timedelta(days=365)
        
        updated_count = 0
        for record in records:
            # Generate random date between one year ago and now
            random_days = random.randint(0, 365)
            random_hours = random.randint(0, 23)
            random_minutes = random.randint(0, 59)
            
            random_date = one_year_ago + timedelta(
                days=random_days, 
                hours=random_hours, 
                minutes=random_minutes
            )
            
            # Update the record
            update_result = connection.execute(text("""
                UPDATE datamarketplace 
                SET created_at = :created_date,
                    last_refreshed = :refresh_date
                WHERE id = :id
            """), {
                'created_date': random_date,
                'refresh_date': random_date + timedelta(days=random.randint(1, 30)),
                'id': record[0]
            })
            
            updated_count += 1
            print(f"Updated ID {record[0]}: {record[1][:50]}... -> {random_date.strftime('%Y-%m-%d %H:%M')}")
        
        connection.commit()
        print(f"\nSuccessfully updated {updated_count} records with random dates")
        
        # Show distribution
        print("\nDate distribution:")
        result = connection.execute(text("""
            SELECT 
                CASE 
                    WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 'Latest (7 days)'
                    WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 'Recent (30 days)'
                    WHEN created_at >= DATE_SUB(NOW(), INTERVAL 90 DAY) THEN 'This Quarter'
                    WHEN created_at >= DATE_SUB(NOW(), INTERVAL 365 DAY) THEN 'This Year'
                    ELSE 'Older'
                END as period,
                COUNT(*) as count
            FROM datamarketplace
            GROUP BY 
                CASE 
                    WHEN created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY) THEN 'Latest (7 days)'
                    WHEN created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY) THEN 'Recent (30 days)'
                    WHEN created_at >= DATE_SUB(NOW(), INTERVAL 90 DAY) THEN 'This Quarter'
                    WHEN created_at >= DATE_SUB(NOW(), INTERVAL 365 DAY) THEN 'This Year'
                    ELSE 'Older'
                END
            ORDER BY MIN(created_at) DESC
        """))
        
        for row in result.fetchall():
            print(f"  {row[0]}: {row[1]} records")

if __name__ == "__main__":
    update_random_dates()
