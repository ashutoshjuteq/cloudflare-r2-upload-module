# R2 Bucket Upload Module

A complete, full-stack module for uploading files to [Cloudflare R2](https://www.cloudflare.com/developer-platform/r2/) using Pre-Signed URLs. This project features a FastAPI backend and a Next.js frontend with a modern, drag-and-drop file uploader.

## Features

-   **Secure Uploads**: Uses Pre-Signed URLs so R2 credentials never leave your backend.
-   **Generic Storage**: Upload to any folder using the `folder` parameter (default: `assets`).
-   **Modern UI**: React component with drag-and-drop, progress indication, and file validation.
-   **Full Stack**: Ready-to-use Backend (FastAPI) and Frontend (Next.js).

## Tech Stack

-   **Backend**: Python, FastAPI, Boto3
-   **Frontend**: TypeScript, Next.js, Tailwind CSS, Lucide React
-   **Storage**: Cloudflare R2 (S3 Compatible)

## Prerequisites

-   Time: ~5 minutes
-   **Node.js**: v18+ installed
-   **Python**: v3.8+ installed
-   **Cloudflare Account**: With an R2 bucket and API keys created.

---

## 🚀 Getting Started

### 1. Backend Setup

The backend handles the generation of secure Upload URLs.

1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```

2.  Install dependencies:
    ```bash
    pip install fastapi uvicorn boto3 python-dotenv pydantic
    ```

3.  Configure Environment Variables:
    Create a `.env` file in the `backend` folder with your R2 credentials:
    ```env
    CLOUDFLARE_R2_ACCOUNT_ID=your_account_id
    CLOUDFLARE_R2_ACCESS_KEY_ID=your_access_key_id
    CLOUDFLARE_R2_SECRET_ACCESS_KEY=your_secret_access_key
    CLOUDFLARE_R2_BUCKET_NAME=your_bucket_name
    CLOUDFLARE_R2_PUBLIC_DOMAIN=https://your-public-domain.com
    ```
    *(Note: `CLOUDFLARE_R2_PUBLIC_DOMAIN` is optional but recommended if you have a public domain connected to your bucket.)*

4.  Start the Server:
    ```bash
    python -m uvicorn main:app --reload
    ```
    The API will be available at `http://localhost:8000`.

### 2. Frontend Setup

The frontend provides the UI to select and upload files.

1.  Navigate to the frontend directory:
    ```bash
    cd frontend
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Start the Development Server:
    ```bash
    npm run dev
    ```
    The app will basically run on `http://localhost:3000`.

---

## 📖 Usage

### Using the Component

Import the `R2FileUploader` component into any page or component in your Next.js app.

```tsx
import R2FileUploader from '@/components/R2FileUploader';

export default function MyPage() {
  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold mb-4">Upload Image</h1>
      
      <R2FileUploader 
        folder="profile-pictures" 
        onUploadComplete={(url, key) => {
          console.log("File available at:", url);
          alert("Upload Complete!");
        }}
      />
    </div>
  );
}
```

### Component Props

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `folder` | `string` | `'assets'` | Target folder in the R2 bucket. |
| `onUploadComplete` | `(url: string, key: string) => void` | `undefined` | Callback fired after successful upload. |
| `allowedTypes` | `string[]` | `['image/jpeg', ...]` | Array of allowed MIME types. |
| `maxSizeMB` | `number` | `5` | Maximum file size in MB. |
| `className` | `string` | `undefined` | Additional CSS classes. |

---

## 🔌 API Reference

### `POST /api/upload/presigned-url`

Generates a time-limited URL for uploading a file directly to R2.

**Request Body:**
```json
{
  "filename": "image.png",
  "contentType": "image/png",
  "folder": "uploads"
}
```

**Response:**
```json
{
  "status": "success",
  "uploadUrl": "https://<account>.r2.cloudflarestorage.com/...",
  "publicUrl": "https://img.yourdomain.com/uploads/...",
  "objectKey": "uploads/2024-01-01/uuid-image.png"
}
```

---

## 🛠 Troubleshooting

-   **"Cloudflare R2 credentials not fully configured"**: Ensure your `.env` file in the `backend` folder is correct and contains no trailing spaces.
-   **CORS Errors**: If accessing from a different domain, ensure `main.py` has the correct `allow_origins` configured.
-   **Upload Failed**: Check if your R2 token has `Object Read & Write` permissions.
