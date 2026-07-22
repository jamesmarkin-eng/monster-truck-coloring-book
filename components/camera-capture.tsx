"use client"

import { useState, useRef, useCallback } from "react"
import { Camera, X, Check, Loader2, ImageIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface CameraCaptureProps {
  onImageCaptured: (imageUrl: string) => void
  onClose: () => void
}

export function CameraCapture({ onImageCaptured, onClose }: CameraCaptureProps) {
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 10 * 1024 * 1024) {
      setError("Photo is too big! Please use a smaller image (under 10MB).")
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      setCapturedImage(event.target?.result as string)
      setError(null)
    }
    reader.onerror = () => {
      setError("Could not read that photo. Please try another one!")
    }
    reader.readAsDataURL(file)
  }, [])

  const handleConfirm = async () => {
    if (!capturedImage) return

    setIsProcessing(true)
    setError(null)

    try {
      const response = await fetch("/api/convert-to-coloring", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageData: capturedImage }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to convert image")
      }

      onImageCaptured(data.imageUrl)
    } catch {
      setError("Oops! Could not make a coloring page. Try again!")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleRetake = () => {
    setCapturedImage(null)
    setError(null)
  }

  const openCamera = () => {
    fileInputRef.current?.click()
  }

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      {/* Header */}
      <header className="flex items-center justify-between px-5 pt-12 pb-4">
        <button
          onClick={onClose}
          className={cn(
            "flex items-center justify-center",
            "w-11 h-11 rounded-full press-pop",
            "bg-card text-foreground border-4 border-foreground shadow-pop",
            "min-h-[44px] min-w-[44px]"
          )}
          aria-label="Close camera"
        >
          <X className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-extrabold text-foreground uppercase tracking-tight">Scan Your Toy</h1>
        <div className="w-11" />
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col items-center justify-center px-5 gap-6">
        {isProcessing ? (
          <div className="flex flex-col items-center gap-5">
            <div className="w-28 h-28 rounded-full bg-accent border-4 border-foreground shadow-pop-lg flex items-center justify-center">
              <Loader2 className="w-14 h-14 text-accent-foreground animate-spin" />
            </div>
            <div className="text-center">
              <p className="text-2xl font-extrabold text-foreground">Making your page...</p>
              <p className="text-sm font-semibold text-muted-foreground mt-2">AI is working its magic!</p>
            </div>
          </div>
        ) : capturedImage ? (
          <>
            {/* Preview */}
            <div className="w-full max-w-sm aspect-square bg-card rounded-3xl border-4 border-foreground shadow-pop-lg overflow-hidden">
              <img
                src={capturedImage || "/placeholder.svg"}
                alt="Captured monster truck"
                className="w-full h-full object-cover"
              />
            </div>

            {error && (
              <p className="text-destructive font-bold text-center text-sm px-4">{error}</p>
            )}

            {/* Action buttons */}
            <div className="flex gap-3 w-full max-w-sm">
              <button
                onClick={handleRetake}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2",
                  "px-5 py-4 rounded-2xl press-pop",
                  "bg-card text-foreground border-4 border-foreground shadow-pop",
                  "font-extrabold",
                  "min-h-[56px]"
                )}
              >
                <Camera className="w-5 h-5" />
                Retake
              </button>
              <button
                onClick={handleConfirm}
                className={cn(
                  "flex-1 flex items-center justify-center gap-2",
                  "px-5 py-4 rounded-2xl press-pop",
                  "bg-primary text-primary-foreground border-4 border-foreground shadow-pop",
                  "font-extrabold",
                  "min-h-[56px]"
                )}
              >
                <Check className="w-5 h-5" />
                Go!
              </button>
            </div>
          </>
        ) : (
          <>
            {/* Camera prompt */}
            <div
              onClick={openCamera}
              className={cn(
                "w-full max-w-sm aspect-square press-pop",
                "bg-card rounded-3xl border-4 border-dashed border-foreground shadow-pop-lg",
                "flex flex-col items-center justify-center gap-4",
                "cursor-pointer"
              )}
            >
              <div className="w-24 h-24 rounded-full bg-primary border-4 border-foreground shadow-pop flex items-center justify-center">
                <Camera className="w-12 h-12 text-primary-foreground" />
              </div>
              <div className="text-center px-8">
                <p className="text-xl font-extrabold text-foreground">Take a Photo</p>
                <p className="text-sm font-semibold text-muted-foreground mt-1">
                  Point your camera at a monster truck toy
                </p>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileSelect}
              className="hidden"
            />

            <button
              onClick={() => {
                if (fileInputRef.current) {
                  fileInputRef.current.removeAttribute("capture")
                  fileInputRef.current.click()
                  fileInputRef.current.setAttribute("capture", "environment")
                }
              }}
              className={cn(
                "flex items-center justify-center gap-2",
                "px-6 py-4 rounded-2xl press-pop",
                "bg-secondary text-secondary-foreground border-4 border-foreground shadow-pop",
                "font-extrabold",
                "min-h-[56px]"
              )}
            >
              <ImageIcon className="w-5 h-5" />
              Choose from Photos
            </button>
          </>
        )}
      </main>
    </div>
  )
}
