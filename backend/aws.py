import boto3
from botocore.exceptions import ClientError, NoCredentialsError
from botocore.config import Config
from config import settings

s3_endpoint_url = "http://localhost:4566" if settings.dev_mode else None

# Configure boto3 with timeouts
boto_config = Config(
    signature_version='s3v4',
    connect_timeout=5,
    read_timeout=10,
    retries={'max_attempts': 2}
)

s3_client = boto3.client(
    's3',
    aws_access_key_id=settings.aws_access_key_id,
    aws_secret_access_key=settings.aws_secret_access_key,
    region_name=settings.aws_region,
    endpoint_url=s3_endpoint_url,
    config=boto_config
)

def ensure_bucket_exists(bucket_name: str):
    """Ensure the S3 bucket exists, create it if it doesn't."""
    try:
        s3_client.head_bucket(Bucket=bucket_name)
        print(f"Bucket '{bucket_name}' already exists")
    except ClientError as e:
        error_code = e.response['Error']['Code']
        if error_code == '404':
            # Bucket doesn't exist, create it
            try:
                s3_client.create_bucket(Bucket=bucket_name)
                print(f"Created bucket '{bucket_name}'")
                
                # Set CORS configuration
                cors_configuration = {
                    'CORSRules': [
                        {
                            'AllowedHeaders': ['*'],
                            'AllowedMethods': ['GET', 'POST', 'PUT', 'DELETE', 'HEAD'],
                            'AllowedOrigins': ['*'],  # Allow all origins in dev mode
                            'ExposeHeaders': ['ETag'],
                            'MaxAgeSeconds': 3000
                        }
                    ]
                }
                s3_client.put_bucket_cors(
                    Bucket=bucket_name,
                    CORSConfiguration=cors_configuration
                )
                print(f"CORS configured for bucket '{bucket_name}'")
            except Exception as create_error:
                print(f"Error creating bucket: {create_error}")
                raise
        else:
            raise

def create_presigned_upload_url(bucket_name: str, object_name: str, expiration: int = 3600):
    """Generate a pre-signed URL to upload a file to S3."""
    try:
        # Ensure bucket exists before generating presigned URL
        ensure_bucket_exists(bucket_name)
        
        response = s3_client.generate_presigned_post(
            Bucket=bucket_name,
            Key=object_name,
            ExpiresIn=expiration
        )
        return response
    except NoCredentialsError:
        return {"error": "AWS credentials not available."}
    except Exception as e:
        return {"error": str(e)}
