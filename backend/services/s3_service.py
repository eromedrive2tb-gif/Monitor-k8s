import boto3
from botocore.config import Config
from typing import List, Dict, Optional
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

class S3Service:
    """Service responsible for S3 operations with pagination support"""
    
    def __init__(self, access_key: str, secret_key: str, endpoint: str, region: str, bucket: str):
        self.bucket = bucket
        self.s3_client = boto3.client(
            's3',
            aws_access_key_id=access_key,
            aws_secret_access_key=secret_key,
            endpoint_url=endpoint,
            region_name=region,
            config=Config(signature_version='s3v4')
        )
        logger.info(f"S3Service initialized for bucket: {bucket}")
    
    async def test_connection(self) -> bool:
        """Test if S3 connection is working"""
        try:
            self.s3_client.head_bucket(Bucket=self.bucket)
            logger.info("S3 connection successful")
            return True
        except Exception as e:
            logger.error(f"S3 connection failed: {str(e)}")
            return False
    
    async def list_all_objects(self) -> List[Dict]:
        """List all objects in bucket with pagination"""
        objects = []
        continuation_token = None
        
        try:
            while True:
                if continuation_token:
                    response = self.s3_client.list_objects_v2(
                        Bucket=self.bucket,
                        ContinuationToken=continuation_token
                    )
                else:
                    response = self.s3_client.list_objects_v2(Bucket=self.bucket)
                
                if 'Contents' in response:
                    for obj in response['Contents']:
                        objects.append({
                            'path': obj['Key'],
                            'size': obj['Size'],
                            'timestamp': obj['LastModified'].isoformat() if isinstance(obj['LastModified'], datetime) else str(obj['LastModified'])
                        })
                
                if not response.get('IsTruncated'):
                    break
                    
                continuation_token = response.get('NextContinuationToken')
            
            logger.info(f"Listed {len(objects)} objects from S3")
            return objects
            
        except Exception as e:
            logger.error(f"Error listing S3 objects: {str(e)}")
            raise
