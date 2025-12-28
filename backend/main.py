import os
import uuid
import logging
from datetime import datetime
from typing import Optional
import boto3
from botocore.config import Config
from fastapi import FastAPI, Depends, HTTPException
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load environment variables from .env file
dotenv_path = os.path.join(os.path.dirname(__file__), '.env')
loaded = load_dotenv(dotenv_path)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

logger.info(f"Loading .env from: {dotenv_path}")
logger.info(f"Dotenv loaded: {loaded}")
logger.info(f"CWD: {os.getcwd()}")
logger.info(f"R2 Account ID present: {bool(os.getenv('CLOUDFLARE_R2_ACCOUNT_ID'))}")

app = FastAPI()

# Enable CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000","http://localhost:3001","http://localhost:3002"], # In production, replace with specific origins
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mock Auth for general usage 
def require_auth():
    return {"user_id": "test_user"}

class User:
    pass

class PresignedUrlRequest(BaseModel):
    filename: str
    contentType: str
    folder: Optional[str] = "uploads"


@app.post("/api/upload/presigned-url")
async def get_upload_url(
    request: PresignedUrlRequest,
    user: User = Depends(require_auth)
):
    """
    Generate a presigned URL for direct upload to Cloudflare R2.
    Ensures unique filenames using UUID and current date.
    """
    try:

        account_id = os.getenv("CLOUDFLARE_R2_ACCOUNT_ID")
        access_key_id = os.getenv("CLOUDFLARE_R2_ACCESS_KEY_ID")
        secret_access_key = os.getenv("CLOUDFLARE_R2_SECRET_ACCESS_KEY")
        bucket_name = os.getenv("CLOUDFLARE_R2_BUCKET_NAME")
        public_domain = os.getenv("CLOUDFLARE_R2_PUBLIC_DOMAIN", "").rstrip("/")
        
        if not all([account_id, access_key_id, secret_access_key, bucket_name]):
            logger.error("Cloudflare R2 credentials not fully configured")
            return JSONResponse(status_code=500, content={"error": "Cloudflare R2 credentials not fully configured"})

        # Sanitize folder name to prevent directory traversal or invalid characters
        # Allow alphanumeric, underscores, hyphens, and slashes
        safe_folder = "".join([c for c in request.folder if c.isalnum() or c in "_-/"]).strip("/")
        if not safe_folder:
            safe_folder = "uploads"

        logger.info(f"R2 Upload Request - folder: {safe_folder}, file: {request.filename}")

        
        # Generate unique filename to prevent overwriting
        # Organized by folder: {safe_folder}/{YYYY-MM-DD}/{unique_id}-{filename}
        date_str = datetime.now().strftime("%Y-%m-%d")
        unique_id = str(uuid.uuid4())[:8]
        # Clean filename: replace unsafe characters with underscores
        safe_filename = "".join([c if c.isalnum() or c in "._-" else "_" for c in request.filename])
        
        object_key = f"{safe_folder}/{date_str}/{unique_id}-{safe_filename}"

        # Initialize S3 client for R2
        # Use signature_version s3v4 as required by R2
        r2 = boto3.client(
            "s3",
            endpoint_url=f"https://{account_id}.r2.cloudflarestorage.com",
            aws_access_key_id=access_key_id,
            aws_secret_access_key=secret_access_key,
            config=Config(signature_version="s3v4"),
            region_name="auto"
        )

        # Generate the presigned URL for PUT operation
        upload_url = r2.generate_presigned_url(
            "put_object",
            Params={
                "Bucket": bucket_name,
                "Key": object_key,
                "ContentType": request.contentType
            },
            ExpiresIn=3600 # URL valid for 1 hour
        )


        public_url = f"{public_domain}/{object_key}" if public_domain else None

        logger.info(f"Generated R2 presigned URL for key: {object_key}")

        return {
            "status": "success",
            "uploadUrl": upload_url,
            "publicUrl": public_url,
            "objectKey": object_key
        }

    except Exception as e:
        import traceback
        logger.error(f"Error generating presigned URL: {traceback.format_exc()}")
        return JSONResponse(status_code=500, content={"error": str(e)})