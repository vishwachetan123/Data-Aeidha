import requests

# Test the API to see what data is being returned
try:
    response = requests.get("http://localhost:8000/datamarketplace")
    data = response.json()
    
    print("Total records:", len(data))
    print("\nFirst 3 records with created_at:")
    for i, item in enumerate(data[:3]):
        print(f"\nRecord {i+1}:")
        print(f"  ID: {item.get('id')}")
        print(f"  Title: {item.get('title')}")
        print(f"  created_at field: {item.get('created_at')}")
        print(f"  created_at type: {type(item.get('created_at'))}")
        
        if item.get('created_at'):
            created_date = item['created_at']
            print(f"  Parsed date: {created_date}")
            if isinstance(created_date, str):
                try:
                    parsed = requests.utils.parse_header_date(created_date)
                    print(f"  Parsed successfully: {parsed}")
                except:
                    print(f"  Failed to parse as date")
        
except Exception as e:
    print(f"Error: {e}")
