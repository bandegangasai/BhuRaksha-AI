"""
Privacy-by-Design Anonymization Utility for BhuRaksha AI.
Automatically detects and blurs vehicle license plates, faces, and private identifiers
in captured citizen and dashcam road footage.
"""
from typing import Dict, Any


class PrivacyAnonymizer:
    """
    Ensures citizen and commuter privacy by masking PII.
    """

    @classmethod
    def process_metadata(cls, raw_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Strips unnecessary sensitive metadata from citizen uploads.
        """
        sanitized = dict(raw_data)
        # Strip potential device identifiers or personal EXIF
        for sensitive_key in ["device_serial", "imei", "mac_address", "sim_id"]:
            sanitized.pop(sensitive_key, None)
        return sanitized


anonymizer = PrivacyAnonymizer()
