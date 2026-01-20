import database
from models import DataMarketplace
from schemas import DataMarketplaceCreate
from datetime import datetime
import json
from sqlalchemy import text

# Connect to database first
database.connect_to_db_with_retry()

# Connect to database
db = database.SessionLocal()

try:
    # Get existing data products and add schemas to them
    result = db.execute(text("SELECT id, title, category FROM datamarketplace WHERE id < 100"))
    existing_products = result.fetchall()
    
    print(f"Found {len(existing_products)} existing products to update with schemas")
    
    # Define schemas for different product types
    schemas = {
        "Sales": {
            "type": "object",
            "properties": {
                "product_id": {"type": "string", "description": "Unique product identifier"},
                "product_name": {"type": "string", "description": "Product name"},
                "category": {"type": "string", "description": "Product category"},
                "pack_size": {"type": "string", "description": "Package size"},
                "price": {"type": "number", "description": "Product price"},
                "promotion_price": {"type": "number", "description": "Promotional price"},
                "effective_date": {"type": "string", "format": "date", "description": "Price effective date"}
            },
            "required": ["product_id", "product_name", "category", "price", "effective_date"]
        },
        "Supply Chain": {
            "type": "object",
            "properties": {
                "product_id": {"type": "string", "description": "Product identifier"},
                "warehouse_id": {"type": "string", "description": "Warehouse location"},
                "inventory_level": {"type": "integer", "description": "Current inventory"},
                "reorder_point": {"type": "integer", "description": "Reorder threshold"},
                "lead_time_days": {"type": "integer", "description": "Supply chain lead time"},
                "last_updated": {"type": "string", "format": "datetime", "description": "Last inventory update"}
            },
            "required": ["product_id", "warehouse_id", "inventory_level"]
        },
        "Customer": {
            "type": "object",
            "properties": {
                "customer_id": {"type": "string", "description": "Customer identifier"},
                "customer_name": {"type": "string", "description": "Customer name"},
                "segment": {"type": "string", "description": "Customer segment"},
                "region": {"type": "string", "description": "Geographic region"},
                "purchase_frequency": {"type": "string", "description": "Purchase frequency"},
                "total_spend": {"type": "number", "description": "Total spending"},
                "loyalty_tier": {"type": "string", "enum": ["Bronze", "Silver", "Gold", "Platinum"], "description": "Loyalty program tier"}
            },
            "required": ["customer_id", "customer_name", "segment"]
        },
        "Market": {
            "type": "object",
            "properties": {
                "market_id": {"type": "string", "description": "Market identifier"},
                "market_name": {"type": "string", "description": "Market name"},
                "country": {"type": "string", "description": "Country code"},
                "currency": {"type": "string", "description": "Local currency"},
                "population": {"type": "integer", "description": "Market population"},
                "gdp_per_capita": {"type": "number", "description": "GDP per capita"},
                "market_size": {"type": "string", "description": "Market size category"}
            },
            "required": ["market_id", "market_name", "country"]
        }
    }
    
    # Update each existing product with an appropriate schema
    updated_count = 0
    for product in existing_products:
        product_id, title, category = product
        
        # Determine schema based on category
        if "Sales" in category or "Price" in category:
            schema = schemas["Sales"]
        elif "Supply" in category or "Inventory" in category:
            schema = schemas["Supply Chain"]
        elif "Customer" in category or "Household" in category:
            schema = schemas["Customer"]
        elif "Market" in category or "Geography" in category:
            schema = schemas["Market"]
        else:
            # Default to sales schema for unknown categories
            schema = schemas["Sales"]
        
        # Update the product with schema
        db.execute(text("""
            UPDATE datamarketplace 
            SET `schema` = :schema 
            WHERE id = :product_id
        """), {"schema": json.dumps(schema), "product_id": product_id})
        
        updated_count += 1
        print(f"Updated: {title} (ID: {product_id})")
    
    db.commit()
    print(f"\nSuccessfully updated {updated_count} products with schemas!")
    
    # Verify the updates
    result = db.execute(text("""
        SELECT id, title, `schema` IS NOT NULL as has_schema 
        FROM datamarketplace 
        WHERE id < 100 
        ORDER BY id
    """))
    rows = result.fetchall()
    
    print("\nVerification:")
    for row in rows:
        print(f'ID: {row[0]}, Title: {row[1]}, Has Schema: {row[2]}')

finally:
    db.close()
