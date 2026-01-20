import requests
import json

# Test the API to see the actual JSON response
try:
    response = requests.get("http://localhost:8000/datamarketplace")
    data = response.json()
    
    print("Total records:", len(data))
    print("\nFirst record raw JSON:")
    print(json.dumps(data[0], indent=2, default=str))
    
    print("\nAvailable fields in first record:")
    for key in data[0].keys():
        print(f"  {key}: {data[0].get(key)}")
        
except Exception as e:
    print(f"Error: {e}")
