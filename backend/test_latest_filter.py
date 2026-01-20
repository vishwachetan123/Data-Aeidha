import requests
from datetime import datetime

# Create a test data product with current timestamp
test_data = [{
    "id": 999,
    "title": "Test Latest Filter Product",
    "provider": "Test Provider",
    "category": "Test Data",
    "description": "This is a test product to verify the Latest filter works correctly",
    "rating": 4.5,
    "reviews": 10,
    "dataQualityScore": "A (95%)",
    "dataSource": "Test System",
    "lastRefreshed": datetime.now().isoformat(),
    "refreshFrequency": "Daily",
    "owner": "Test Owner",
    "typeOfData": "Excel",
    "linkToData": "http://test-link.com/test.xlsx",
    "createdAt": datetime.now().isoformat()
}]

try:
    response = requests.post("http://localhost:8000/datamarketplace/bulk", json=test_data)
    print("Response status:", response.status_code)
    print("Response:", response.json())
    
    # Test the API response
    get_response = requests.get("http://localhost:8000/datamarketplace")
    data = get_response.json()
    
    # Find our test record
    test_record = next((item for item in data if item['id'] == 999), None)
    if test_record:
        print("\nTest record found:")
        print(f"  Title: {test_record['title']}")
        print(f"  createdAt: {test_record.get('createdAt')}")
        print(f"  Created date parsed: {datetime.fromisoformat(test_record['createdAt'].replace('Z', '+00:00'))}")
    else:
        print("Test record not found in API response")
        
except Exception as e:
    print(f"Error: {e}")
