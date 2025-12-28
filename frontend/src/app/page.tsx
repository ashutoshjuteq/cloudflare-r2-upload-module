'use client'

import R2FileUploader from '../components/R2FileUploader'
import { useState } from 'react'

export default function Home() {
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null)

  return (
    <div className="min-h-screen grid grid-rows-[20px_1fr_20px] items-center justify-items-center p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)]">
      <main className="flex flex-col gap-8 row-start-2 items-center sm:items-start w-full max-w-2xl">

        <div className="w-full space-y-4">
          <h1 className="text-3xl font-bold text-center">R2 Universal Loader</h1>
          <p className="text-center text-zinc-500">
            Upload any image to the generic "uploads" folder, or specify a custom folder.
          </p>

          <div className="border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 bg-zinc-50 dark:bg-zinc-900/50">
            <h2 className="text-lg font-semibold mb-4">Demo Upload</h2>

            <R2FileUploader
              folder="assets"
              onUploadComplete={(url) => setUploadedUrl(url)}
            />

            {uploadedUrl && (
              <div className="mt-6 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-100 dark:border-green-900">
                <p className="text-sm font-medium text-green-800 dark:text-green-300 mb-2">Upload Successful!</p>
                <a
                  href={uploadedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-green-600 dark:text-green-400 hover:underline break-all"
                >
                  {uploadedUrl}
                </a>
                <div className="mt-2 relative h-32 w-full rouded-md overflow-hidden bg-black/5">
                  <img src={uploadedUrl} alt="Preview" className="h-full w-full object-contain" />
                </div>
              </div>
            )}
          </div>
        </div>

      </main>
    </div>
  )
}
