from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Dict
import uuid
from datetime import datetime, timezone

from services.s3_service import S3Service
from services.rabbitmq_service import RabbitMQService
from services.curation_job import CurationOrchestrator

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')
load_dotenv(ROOT_DIR.parent / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Initialize services
s3_service = S3Service(
    access_key=os.environ['DO_SPACES_KEY'],
    secret_key=os.environ['DO_SPACES_SECRET'],
    endpoint=os.environ['DO_SPACES_ENDPOINT'],
    region=os.environ['DO_SPACES_REGION'],
    bucket=os.environ['DO_SPACES_BUCKET']
)

rabbitmq_service = RabbitMQService(
    host=os.environ['RABBITMQ_HOST'],
    port=int(os.environ['RABBITMQ_PORT']),
    username=os.environ['RABBITMQ_USER'],
    password=os.environ['RABBITMQ_PASS'],
    queue_name=os.environ['RABBITMQ_QUEUE']
)


# Define Models
class StatusCheck(BaseModel):
    model_config = ConfigDict(extra="ignore")  # Ignore MongoDB's _id field
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    client_name: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class StatusCheckCreate(BaseModel):
    client_name: str

# Add your routes to the router instead of directly to app
@api_router.get("/")
async def root():
    return {"message": "Hello World"}

@api_router.post("/status", response_model=StatusCheck)
async def create_status_check(input: StatusCheckCreate):
    status_dict = input.model_dump()
    status_obj = StatusCheck(**status_dict)
    
    # Convert to dict and serialize datetime to ISO string for MongoDB
    doc = status_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    _ = await db.status_checks.insert_one(doc)
    return status_obj

@api_router.get("/status", response_model=List[StatusCheck])
async def get_status_checks():
    # Exclude MongoDB's _id field from the query results
    status_checks = await db.status_checks.find({}, {"_id": 0}).to_list(1000)
    
    # Convert ISO string timestamps back to datetime objects
    for check in status_checks:
        if isinstance(check['timestamp'], str):
            check['timestamp'] = datetime.fromisoformat(check['timestamp'])
    
    return status_checks

# CurationOps API Routes

@api_router.get("/health")
async def check_health():
    """Check health status of S3 and RabbitMQ services"""
    s3_status = await s3_service.test_connection()
    rabbitmq_status = await rabbitmq_service.test_connection()
    
    return {
        "s3": {
            "status": "connected" if s3_status else "disconnected",
            "bucket": os.environ['DO_SPACES_BUCKET']
        },
        "rabbitmq": {
            "status": "connected" if rabbitmq_status else "disconnected",
            "queue": os.environ['RABBITMQ_QUEUE']
        },
        "overall": "healthy" if (s3_status and rabbitmq_status) else "degraded"
    }

@api_router.post("/scan/start")
async def start_curation_scan():
    """Start the curation scanning process"""
    try:
        orchestrator = CurationOrchestrator(s3_service, rabbitmq_service)
        stats = await orchestrator.run_curation_scan()
        
        # Save scan results to MongoDB
        scan_record = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "stats": stats
        }
        await db.scan_history.insert_one(scan_record)
        
        return stats
    except Exception as e:
        logger.error(f"Scan failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/scan/history")
async def get_scan_history():
    """Get recent scan history"""
    history = await db.scan_history.find({}, {"_id": 0}).sort("timestamp", -1).limit(10).to_list(10)
    return history

@api_router.post("/health/test")
async def test_connection_manual():
    """Manual connection test for both services"""
    try:
        s3_status = await s3_service.test_connection()
        rabbitmq_status = await rabbitmq_service.test_connection()
        
        result = {
            "s3": {
                "status": "connected" if s3_status else "disconnected",
                "bucket": os.environ['DO_SPACES_BUCKET'],
                "tested_at": datetime.now(timezone.utc).isoformat()
            },
            "rabbitmq": {
                "status": "connected" if rabbitmq_status else "disconnected",
                "queue": os.environ['RABBITMQ_QUEUE'],
                "tested_at": datetime.now(timezone.utc).isoformat()
            },
            "overall": "healthy" if (s3_status and rabbitmq_status) else "degraded"
        }
        
        logger.info(f"Manual connection test completed: {result['overall']}")
        return result
    except Exception as e:
        logger.error(f"Manual connection test failed: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/queue/stats")
async def get_queue_stats():
    """Get RabbitMQ queue statistics"""
    try:
        message_count = await rabbitmq_service.get_queue_message_count()
        await rabbitmq_service.disconnect()
        
        return {
            "queue_name": os.environ['RABBITMQ_QUEUE'],
            "message_count": message_count,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }
    except Exception as e:
        logger.error(f"Failed to get queue stats: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()