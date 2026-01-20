import requests
from datetime import datetime, timedelta

# Test creating a new data product with current timestamp
test_data = [{
    "id": 1000,
    "title": "New Test Product for Latest Filter",
    "provider": "Test Provider",
    "category": "Test Data",
    "description": "This product should appear in Latest filter since it's created now",
    "rating": 4.7,
    "reviews": 5,
    "dataQualityScore": "A (97%)",
    "dataSource": "Test System",
    "lastRefreshed": datetime.now().isoformat(),
    "refreshFrequency": "Daily",
    "owner": "Test Owner",
    "typeOfData": "Excel",
    "linkToData": "http://test-link.com/new-test.xlsx"
    # Note: Not setting createdAt - it should default to current time
}]

try:
    print("Creating new data product...")
    response = requests.post("http://localhost:8000/datamarketplace/bulk", json=test_data)
    print("Response status:", response.status_code)
    print("Response:", response.json())
    
    # Check what was actually saved
    print("\nChecking saved record...")
    get_response = requests.get("http://localhost:8000/datamarketplace")
    data = get_response.json()
    
    # Find our test record
    test_record = next((item for item in data if item['id'] == 1000), None)
    if test_record:
        print(f"✅ Test record found!")
        print(f"  Title: {test_record['title']}")
        print(f"  createdAt: {test_record.get('createdAt')}")
        
        # Check if it would appear in "Latest" filter (last 7 days)
        created_date = datetime.fromisoformat(test_record['createdAt'].replace('Z', '+00:00'))
        now = datetime.now()
        week_ago = now - timedelta(days=7)
        
        print(f"  Created: {created_date}")
        print(f"  Week ago: {week_ago}")
        print(f"  Should appear in Latest: {created_date >= week_ago}")
    else:
        print("❌ Test record not found")
        
except Exception as e:
    print(f"Error: {e}")
