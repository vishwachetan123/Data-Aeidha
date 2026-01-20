import database
from models import DataMarketplace
from sqlalchemy import text

# Connect to database first
database.connect_to_db_with_retry()

# Connect to database
db = database.SessionLocal()

try:
    # Check current data with timestamps
    result = db.execute(text('SELECT id, title, created_at, last_refreshed FROM datamarketplace ORDER BY id DESC LIMIT 5'))
    rows = result.fetchall()

    print('Current data in database:')
    for row in rows:
        print(f'ID: {row[0]}, Title: {row[1]}, Created: {row[2]}, Refreshed: {row[3]}')
        
    # Check database server time
    result = db.execute(text('SELECT NOW() as current_time'))
    current_time = result.fetchone()
    print(f'\nDatabase server time: {current_time[0]}')
    
finally:
    db.close()
