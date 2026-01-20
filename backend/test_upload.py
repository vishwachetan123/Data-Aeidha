import requests
import sys

try:
    # Test the health of the backend
    print("Testing backend connection...")
    response = requests.get("http://127.0.0.1:8000/datamarketplace", timeout=5)
    print(f"✓ Backend is responding! Status: {response.status_code}")
    
    # Test the presigned URL generation
    print("\nTesting presigned URL generation...")
    response = requests.post("http://127.0.0.1:8000/generate-upload-url?file_name=test.xlsx", timeout=10)
    print(f"Status Code: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        print(f"✓ Presigned URL generated successfully!")
        print(f"URL: {data.get('url', 'N/A')}")
        print(f"Fields: {list(data.get('fields', {}).keys())}")
    else:
        print(f"✗ Error: {response.text}")
        
except requests.exceptions.Timeout:
    print("✗ Request timed out - backend might be hanging")
    sys.exit(1)
except requests.exceptions.ConnectionError:
    print("✗ Could not connect to backend - is it running?")
    sys.exit(1)
except Exception as e:
    print(f"✗ Error: {e}")
    sys.exit(1)
