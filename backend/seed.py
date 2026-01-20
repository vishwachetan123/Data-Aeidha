import json
import requests

# Define the path to your data file and the API endpoint
DATA_FILE_PATH = '..\src\data\marketplace_data.json'
API_ENDPOINT = 'http://127.0.0.1:8000/datamarketplace/bulk'

def seed_database():
    """
    Reads data from a JSON file, transforms it, and posts it to the bulk API endpoint.
    """
    try:
        # Read the JSON data from the file
        with open(DATA_FILE_PATH, 'r') as f:
            data = json.load(f)

        # Transform the data
        transformed_data = []
        for item in data:
            item['typeOfData'] = 'Excel'  # Set the type as 'Excel'
            item['linkToData'] = f"http://dummy-link.com/{item.get('title', 'data').replace(' ', '_').lower()}.xlsx"  # Create a dummy link
            transformed_data.append(item)

        # Send the data to the API
        print(f"Sending {len(transformed_data)} records to the database...")
        response = requests.post(API_ENDPOINT, json=transformed_data)

        # Check the response
        if response.status_code == 200:
            print("Data successfully uploaded!")
            print(response.json())
        else:
            print(f"Error uploading data: {response.status_code}")
            print(response.text)

    except FileNotFoundError:
        print(f"Error: The file '{DATA_FILE_PATH}' was not found.")
    except Exception as e:
        print(f"An unexpected error occurred: {e}")

if __name__ == "__main__":
    seed_database()
