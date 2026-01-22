import pika
import json
import logging
from typing import Dict

logger = logging.getLogger(__name__)

class RabbitMQService:
    """Service responsible for RabbitMQ operations"""
    
    def __init__(self, host: str, port: int, username: str, password: str, queue_name: str):
        self.host = host
        self.port = port
        self.username = username
        self.password = password
        self.queue_name = queue_name
        self.connection = None
        self.channel = None
        logger.info(f"RabbitMQService initialized for queue: {queue_name}")
    
    async def connect(self):
        """Establish connection to RabbitMQ"""
        try:
            credentials = pika.PlainCredentials(self.username, self.password)
            parameters = pika.ConnectionParameters(
                host=self.host,
                port=self.port,
                credentials=credentials,
                heartbeat=600,
                blocked_connection_timeout=300
            )
            
            self.connection = pika.BlockingConnection(parameters)
            self.channel = self.connection.channel()
            
            # Declare durable queue
            self.channel.queue_declare(queue=self.queue_name, durable=True)
            
            logger.info(f"Connected to RabbitMQ at {self.host}:{self.port}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to connect to RabbitMQ: {str(e)}")
            raise
    
    async def test_connection(self) -> bool:
        """Test if RabbitMQ connection is working"""
        try:
            await self.connect()
            await self.disconnect()
            return True
        except Exception as e:
            logger.error(f"RabbitMQ connection test failed: {str(e)}")
            return False
    
    async def publish_message(self, message: Dict) -> bool:
        """Publish persistent message to queue"""
        try:
            if not self.channel:
                await self.connect()
            
            self.channel.basic_publish(
                exchange='',
                routing_key=self.queue_name,
                body=json.dumps(message),
                properties=pika.BasicProperties(
                    delivery_mode=2,  # Make message persistent
                )
            )
            
            return True
            
        except Exception as e:
            logger.error(f"Failed to publish message: {str(e)}")
            return False
    
    async def get_queue_message_count(self) -> int:
        """Get the number of messages currently in the queue"""
        try:
            if not self.channel:
                await self.connect()
            
            # Declare queue passively to get stats without modifying it
            queue_state = self.channel.queue_declare(queue=self.queue_name, durable=True, passive=False)
            message_count = queue_state.method.message_count
            
            logger.info(f"Queue '{self.queue_name}' has {message_count} messages")
            return message_count
            
        except Exception as e:
            logger.error(f"Failed to get queue message count: {str(e)}")
            return 0
    
    async def disconnect(self):
        """Close RabbitMQ connection"""
        try:
            if self.channel:
                self.channel.close()
            if self.connection:
                self.connection.close()
            logger.info("Disconnected from RabbitMQ")
        except Exception as e:
            logger.error(f"Error disconnecting from RabbitMQ: {str(e)}")
