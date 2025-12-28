'use client'
import React, { useRef, useState, useCallback } from 'react'
import { UploadCloud, X, File, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

type R2FileUploaderProps = {
  onUploadComplete?: (publicUrl: string, objectKey: string) => void
  folder?: string
  allowedTypes?: string[]
  maxSizeMB?: number
  className?: string
}

export default function R2FileUploader({
  onUploadComplete,
  folder = 'assets',
  allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  maxSizeMB = 5,
  className,
}: R2FileUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)

  const resetStatus = () => {
    setError(null)
    setSuccess(false)
    setFileName(null)
  }

  const handleFile = async (file: File) => {
    resetStatus()
    
    // Validate type
    if (!allowedTypes.includes(file.type)) {
      setError(`Invalid file type. Allowed: ${allowedTypes.map(t => t.split('/')[1]).join(', ')}`)
      return
    }

    // Validate size
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`File size exceeds ${maxSizeMB}MB`)
      return
    }

    setFileName(file.name)
    setIsUploading(true)

    try {
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

      //Get Presigned URL
      const response = await fetch(`${API_URL}/api/upload/presigned-url`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          folder: folder,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to get upload URL')
      }

      const { uploadUrl, publicUrl, objectKey } = await response.json()

      //Upload to R2
      const uploadResponse = await fetch(uploadUrl, {
        method: 'PUT',
        body: file,
        headers: {
          'Content-Type': file.type,
        },
      })

      if (!uploadResponse.ok) {
        throw new Error('Upload to storage failed')
      }

      setSuccess(true)
      if (onUploadComplete) {
        onUploadComplete(publicUrl || objectKey, objectKey)
      }

    } catch (err: any) {
      console.error('Upload Error:', err)
      setError(err.message || 'Something went wrong')
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault()
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  return (
    <div className={cn("w-full max-w-md mx-auto", className)}>
      <div
        className={cn(
          "relative border-2 border-dashed rounded-xl p-8 transition-all duration-200 ease-in-out text-center cursor-pointer overflow-hidden",
          dragActive ? "border-blue-500 bg-blue-50/10" : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-600",
          isUploading ? "opacity-50 pointer-events-none" : "",
          "bg-white dark:bg-zinc-900 group"
        )}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept={allowedTypes.join(',')}
          onChange={handleChange}
        />

        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="p-4 rounded-full bg-zinc-100 dark:bg-zinc-800 transition-colors group-hover:bg-blue-50 dark:group-hover:bg-blue-900/20">
             {isUploading ? (
                <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
             ) : success ? (
                <CheckCircle className="w-8 h-8 text-green-500" />
             ) : error ? (
                <AlertCircle className="w-8 h-8 text-red-500" />
             ) : (
                <UploadCloud className="w-8 h-8 text-zinc-500 dark:text-zinc-400 group-hover:text-blue-500 transition-colors" />
             )}
          </div>
          
          <div className="space-y-1">
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              {isUploading ? 'Uploading...' : success ? 'Upload Complete' : 'Click to upload or drag and drop'}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {fileName ? fileName : `Supported formats: ${allowedTypes.map(t => t.split('/')[1].toUpperCase()).join(', ')}`}
            </p>
          </div>
        </div>

        {error && (
            <div className="absolute inset-x-0 bottom-0 p-2 bg-red-50 dark:bg-red-900/20 border-t border-red-100 dark:border-red-900/50">
                <p className="text-xs text-red-600 dark:text-red-400 font-medium flex items-center justify-center gap-1">
                    <X className="w-3 h-3" /> {error}
                </p>
            </div>
        )}
      </div>
    </div>
  )
}
