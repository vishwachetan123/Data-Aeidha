import boto3
import json

# Configure boto3 to use LocalStack
s3_client = boto3.client(
    's3',
    endpoint_url='http://localhost:4566',
    aws_access_key_id='test',
    aws_secret_access_key='test',
    region_name='us-east-1'
)

bucket_name = 'my-local-bucket'

try:
    # Create the bucket
    s3_client.create_bucket(Bucket=bucket_name)
    print(f"✓ Bucket '{bucket_name}' created successfully")
    
    # Configure CORS for the bucket
    cors_configuration = {
        'CORSRules': [
            {
                'AllowedHeaders': ['*'],
                'AllowedMethods': ['GET', 'POST', 'PUT', 'DELETE', 'HEAD'],
                'AllowedOrigins': ['http://localhost:5173', 'http://127.0.0.1:5173'],
                'ExposeHeaders': ['ETag'],
                'MaxAgeSeconds': 3000
            }
        ]
    }
    
    s3_client.put_bucket_cors(
        Bucket=bucket_name,
        CORSConfiguration=cors_configuration
    )
    print(f"✓ CORS configured for bucket '{bucket_name}'")
    
    # Set bucket policy to allow public read access
    bucket_policy = {
        "Version": "2012-10-17",
        "Statement": [
            {
                "Sid": "PublicReadGetObject",
                "Effect": "Allow",
                "Principal": "*",
                "Action": "s3:GetObject",
                "Resource": f"arn:aws:s3:::{bucket_name}/*"
            }
        ]
    }
    
    s3_client.put_bucket_policy(
        Bucket=bucket_name,
        Policy=json.dumps(bucket_policy)
    )
    print(f"✓ Bucket policy configured for '{bucket_name}'")
    
    # List buckets to verify
    response = s3_client.list_buckets()
    print("\nAvailable buckets:")
    for bucket in response['Buckets']:
        print(f"  - {bucket['Name']}")
    
    print("\n✓ LocalStack S3 setup completed successfully!")
    
except Exception as e:
    print(f"✗ Error setting up LocalStack: {e}")
