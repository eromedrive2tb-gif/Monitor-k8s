from typing import Dict, List
import logging
from .s3_service import S3Service
from .rabbitmq_service import RabbitMQService
from .filter_logic import FilterLogic

logger = logging.getLogger(__name__)

class CurationOrchestrator:
    """Main orchestrator for curation process"""
    
    def __init__(self, s3_service: S3Service, rabbitmq_service: RabbitMQService):
        self.s3_service = s3_service
        self.rabbitmq_service = rabbitmq_service
        self.filter_logic = FilterLogic()
    
    async def run_curation_scan(self) -> Dict:
        """Execute full curation scan process"""
        stats = {
            'total_scanned': 0,
            'images_sent': 0,
            'files_ignored': 0,
            'ignored_reasons': {
                'directory': 0,
                'contains_banner': 0,
                'invalid_extension': 0
            },
            'errors': 0,
            'status': 'idle'
        }
        
        try:
            logger.info("Starting curation scan...")
            stats['status'] = 'running'
            
            # Connect to RabbitMQ
            await self.rabbitmq_service.connect()
            
            # List all objects from S3
            objects = await self.s3_service.list_all_objects()
            stats['total_scanned'] = len(objects)
            
            # Process each object
            for obj in objects:
                is_valid, reason = self.filter_logic.is_valid_file(obj)
                
                if is_valid:
                    # Format and publish message
                    message = self.filter_logic.format_message(obj)
                    success = await self.rabbitmq_service.publish_message(message)
                    
                    if success:
                        stats['images_sent'] += 1
                    else:
                        stats['errors'] += 1
                else:
                    stats['files_ignored'] += 1
                    if reason in stats['ignored_reasons']:
                        stats['ignored_reasons'][reason] += 1
            
            # Disconnect from RabbitMQ
            await self.rabbitmq_service.disconnect()
            
            stats['status'] = 'completed'
            logger.info(f"Curation scan completed. Sent: {stats['images_sent']}, Ignored: {stats['files_ignored']}")
            
        except Exception as e:
            stats['status'] = 'error'
            stats['error_message'] = str(e)
            logger.error(f"Curation scan failed: {str(e)}")
        
        return stats
