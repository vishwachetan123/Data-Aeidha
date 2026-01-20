from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import database
import models, schemas, crud, aws
from config import settings

database.connect_to_db_with_retry()
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI()

origins = [
    "http://localhost",
    "http://localhost:3000",
    "http://localhost:5173", # Main app Vite port
    "http://127.0.0.1:3000",
    "http://127.0.0.1:5173", # Main app Vite port
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/datamarketplace", response_model=list[schemas.DataMarketplace])
def read_data(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    items = crud.get_datamarketplace_items(db, skip=skip, limit=limit)
    return items

@app.post("/generate-upload-url")
def generate_upload_url(file_name: str):
    url_data = aws.create_presigned_upload_url(settings.s3_bucket_name, file_name)
    if "error" in url_data:
        raise HTTPException(status_code=500, detail=url_data["error"])
    return url_data

@app.post("/datamarketplace/bulk")
def upload_data(
    data: list[schemas.DataMarketplaceCreate],
    db: Session = Depends(get_db)
):
    count = crud.insert_bulk(db, data)
    return {"message": f"{count} records inserted"}

@app.delete("/datamarketplace/{item_id}")
def delete_data(item_id: int, db: Session = Depends(get_db)):
    success = crud.delete_datamarketplace_item(db, item_id)
    if success:
        return {"message": f"Item {item_id} deleted successfully"}
    else:
        raise HTTPException(status_code=404, detail="Item not found")

@app.get("/datamarketplace/{item_id}/sample")
def get_sample_data(item_id: int, db: Session = Depends(get_db)):
    item = crud.get_datamarketplace_item(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    
    # Generate sample data based on the item's category or type
    if item.type_of_data == "Excel" or "Excel" in (item.title or ""):
        sample_data = [
            {"Product_ID": "PRD001", "Product_Name": "Sample Product A", "Category": "Electronics", "Price": 299.99, "Stock": 150},
            {"Product_ID": "PRD002", "Product_Name": "Sample Product B", "Category": "Electronics", "Price": 199.99, "Stock": 200},
            {"Product_ID": "PRD003", "Product_Name": "Sample Product C", "Category": "Accessories", "Price": 49.99, "Stock": 500},
        ]
    elif "Customer" in (item.title or "") or "Customer" in (item.category or ""):
        sample_data = [
            {"Customer_ID": "CUST001", "Name": "John Doe", "Email": "john@example.com", "Segment": "Premium", "Join_Date": "2023-01-15"},
            {"Customer_ID": "CUST002", "Name": "Jane Smith", "Email": "jane@example.com", "Segment": "Standard", "Join_Date": "2023-02-20"},
            {"Customer_ID": "CUST003", "Name": "Bob Johnson", "Email": "bob@example.com", "Segment": "Premium", "Join_Date": "2023-03-10"},
        ]
    else:
        # Default sample data
        sample_data = [
            {"id": 1, "name": "Sample Record 1", "value": 100, "category": "A"},
            {"id": 2, "name": "Sample Record 2", "value": 200, "category": "B"},
            {"id": 3, "name": "Sample Record 3", "value": 150, "category": "A"},
        ]
    
    return {
        "sample_data": sample_data,
        "metadata": {
            "team": item.team,
            "reason": item.reason,
            "purpose": item.purpose,
            "refresh_rate": item.refresh_rate,
            "request_comments": item.request_comments
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
