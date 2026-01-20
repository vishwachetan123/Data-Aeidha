import requests

# Test CORS from admin portal perspective
headers = {
    'Origin': 'http://localhost:5175',
    'Access-Control-Request-Method': 'POST',
}

# Test preflight request
print("Testing CORS for admin portal (port 5175)...")
try:
    response = requests.options(
        'http://127.0.0.1:8000/generate-upload-url',
        headers=headers
    )
    print(f"Status Code: {response.status_code}")
    print(f"CORS Headers: {dict(response.headers)}")
    
    if 'access-control-allow-origin' in response.headers:
        print(f"✓ CORS Allowed Origin: {response.headers['access-control-allow-origin']}")
    else:
        print("✗ No CORS headers found")
        
except Exception as e:
    print(f"Error: {e}")

# Test actual GET request
print("\nTesting GET request...")
try:
    response = requests.get(
        'http://127.0.0.1:8000/datamarketplace',
        headers={'Origin': 'http://localhost:5175'}
    )
    print(f"Status Code: {response.status_code}")
    if 'access-control-allow-origin' in response.headers:
        print(f"✓ CORS working! Origin: {response.headers['access-control-allow-origin']}")
    else:
        print("✗ CORS not configured properly")
except Exception as e:
    print(f"Error: {e}")
