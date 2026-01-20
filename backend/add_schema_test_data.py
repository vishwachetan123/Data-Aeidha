import database
from models import DataMarketplace
from schemas import DataMarketplaceCreate
from datetime import datetime
import json

# Connect to database first
database.connect_to_db_with_retry()

# Connect to database
db = database.SessionLocal()

try:
    # Sample schema for a retail data product
    retail_schema = {
        "type": "object",
        "properties": {
            "product_id": {"type": "string", "description": "Unique product identifier"},
            "product_name": {"type": "string", "description": "Product name"},
            "category": {"type": "string", "description": "Product category"},
            "price": {"type": "number", "description": "Product price"},
            "sales_volume": {"type": "integer", "description": "Units sold"},
            "date": {"type": "string", "format": "date", "description": "Sales date"}
        },
        "required": ["product_id", "product_name", "category", "price", "sales_volume", "date"]
    }

    # Sample schema for a supply chain data product
    supply_chain_schema = {
        "type": "object",
        "properties": {
            "shipment_id": {"type": "string", "description": "Unique shipment identifier"},
            "origin": {"type": "string", "description": "Shipment origin"},
            "destination": {"type": "string", "description": "Shipment destination"},
            "status": {"type": "string", "enum": ["pending", "in_transit", "delivered"], "description": "Shipment status"},
            "estimated_delivery": {"type": "string", "format": "date", "description": "Estimated delivery date"},
            "tracking_number": {"type": "string", "description": "Tracking number"}
        },
        "required": ["shipment_id", "origin", "destination", "status"]
    }

    # Create test data products with schemas
    test_products = [
        DataMarketplaceCreate(
            id=2001,
            title="Retail Sales Analytics",
            provider="Retail Insights Inc.",
            category="Sales Data",
            description="Comprehensive retail sales data with product-level details and daily sales volumes",
            rating=4.8,
            reviews=156,
            data_quality_score="A+ (95%)",
            data_source="POS Systems, Retail Partners",
            refresh_frequency="Daily",
            owner="Sales Analytics Team",
            type_of_data="Excel",
            link_to_data="https://example.com/retail-sales",
            schema=json.dumps(retail_schema)
        ),
        DataMarketplaceCreate(
            id=2002,
            title="Supply Chain Tracking",
            provider="LogiTech Solutions",
            category="Supply Chain",
            description="Real-time supply chain tracking data with shipment status and delivery information",
            rating=4.6,
            reviews=89,
            data_quality_score="A (92%)",
            data_source="Logistics Partners, IoT Sensors",
            refresh_frequency="Real-time",
            owner="Supply Chain Team",
            type_of_data="DB Link",
            link_to_data="https://example.com/supply-chain-db",
            schema=json.dumps(supply_chain_schema)
        )
    ]

    # Insert the test records
    from crud import insert_bulk
    count = insert_bulk(db, test_products)
    print(f"Inserted {count} test data products with schemas")

    # Verify the insertion
    from sqlalchemy import text
    result = db.execute(text('SELECT id, title, `schema` IS NOT NULL as has_schema FROM datamarketplace WHERE id IN (2001, 2002)'))
    rows = result.fetchall()
    
    print("\nVerification:")
    for row in rows:
        print(f'ID: {row[0]}, Title: {row[1]}, Has Schema: {row[2]}')

finally:
    db.close()
