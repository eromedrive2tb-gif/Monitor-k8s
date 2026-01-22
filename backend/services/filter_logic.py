from typing import Dict
import os
import logging

logger = logging.getLogger(__name__)

VALID_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.webp', '.bmp'}
EXCLUDE_PATTERN = 'banner'

class FilterLogic:
    """Business logic for filtering objects"""
    
    @staticmethod
    def is_valid_file(obj: Dict) -> tuple[bool, str]:
        """Check if object meets criteria for processing
        
        Returns:
            tuple[bool, str]: (is_valid, reason)
        """
        path = obj.get('path', '')
        
        # Ignore directories (keys ending with /)
        if path.endswith('/'):
            return False, 'directory'
        
        # Check for banner exclusion (case-insensitive)
        if EXCLUDE_PATTERN.lower() in path.lower():
            return False, 'contains_banner'
        
        # Check file extension
        _, ext = os.path.splitext(path)
        if ext.lower() not in VALID_EXTENSIONS:
            return False, 'invalid_extension'
        
        return True, 'valid'
    
    @staticmethod
    def format_message(obj: Dict) -> Dict:
        """Format object data for queue message"""
        return {
            'path': obj['path'],
            'size': obj['size'],
            'timestamp': obj['timestamp']
        }
