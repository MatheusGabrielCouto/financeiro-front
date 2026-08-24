"use client"

import { useEffect, useId, useState } from "react"
import { createPortal } from "react-dom"
import Cropper, { type Area } from "react-easy-crop"
import "react-easy-crop/react-easy-crop.css"
import { IconClose } from "@/components/icons"
import { getCroppedImageBlob } from "@/lib/crop-image"

type RecipePhotoCropDialogProps = {
  imageSrc: string
  fileName: string
  open: boolean
  onCancel: () => void
  onConfirm: (file: File) => void
}

const ASPECT = 4 / 3

export const RecipePhotoCropDialog = ({
  imageSrc,
  fileName,
  open,
  onCancel,
  onConfirm,
}: RecipePhotoCropDialogProps) => {
  const titleId = useId()
  const [mounted, setMounted] = useState(false)
  const [crop, setCrop] = useState({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!open) return

    setCrop({ x: 0, y: 0 })
    setZoom(1)
    setCroppedAreaPixels(null)
    setError(null)
    setIsProcessing(false)

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  useEffect(() => {
    if (!open) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isProcessing) onCancel()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [open, onCancel, isProcessing])

  const handleCropComplete = (_: Area, pixels: Area) => {
    setCroppedAreaPixels(pixels)
  }

  const handleConfirm = async () => {
    if (!croppedAreaPixels || isProcessing) return

    setIsProcessing(true)
    setError(null)

    try {
      const blob = await getCroppedImageBlob(imageSrc, croppedAreaPixels)
      const baseName = fileName.replace(/\.[^.]+$/, "") || "receita"
      const file = new File([blob], `${baseName}.jpg`, { type: "image/jpeg" })
      onConfirm(file)
    } catch {
      setError("Não foi possível cortar a imagem")
      setIsProcessing(false)
    }
  }

  if (!mounted || !open) return null

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 p-0 sm:items-center sm:p-4"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isProcessing) onCancel()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[min(92vh,40rem)] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-border bg-surface shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-border/70 px-5 py-4">
          <div>
            <h2
              id={titleId}
              className="font-[family-name:var(--font-display)] text-lg font-semibold"
            >
              Ajustar foto
            </h2>
            <p className="mt-1 text-sm text-muted">
              Arraste e use o zoom para centralizar o que importa na capa.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted transition hover:bg-accent-soft/40 hover:text-foreground disabled:opacity-50"
            aria-label="Fechar ajuste de foto"
          >
            <IconClose className="h-4 w-4" />
          </button>
        </div>

        <div className="relative h-72 bg-slate-950 sm:h-80">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={ASPECT}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={handleCropComplete}
            showGrid
            objectFit="contain"
          />
        </div>

        <div className="space-y-4 px-5 py-4">
          <label className="block space-y-2">
            <span className="flex items-center justify-between text-sm font-medium">
              Zoom
              <span className="tabular-nums text-muted">{zoom.toFixed(1)}x</span>
            </span>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(event) => setZoom(Number(event.target.value))}
              className="w-full accent-[var(--accent)]"
              aria-label="Zoom da foto"
            />
          </label>

          <p className="text-xs text-muted">
            A área destacada (4∶3) é o que aparece na capa e nos cards.
          </p>

          {error ? <p className="text-sm text-danger">{error}</p> : null}

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={isProcessing}
              className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm font-semibold transition hover:bg-accent-soft/40 disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isProcessing || !croppedAreaPixels}
              className="rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover disabled:opacity-50"
            >
              {isProcessing ? "Preparando…" : "Usar este recorte"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  )
}
