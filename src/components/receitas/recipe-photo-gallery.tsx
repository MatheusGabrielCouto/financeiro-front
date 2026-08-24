"use client"

import { ChangeEvent, useRef, useState } from "react"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { IconTrash } from "@/components/icons"
import { RecipePhotoCropDialog } from "@/components/receitas/recipe-photo-crop-dialog"
import type { RecipePhoto } from "@/lib/types"

type RecipePhotoGalleryProps = {
  recipeId: string
  photos: RecipePhoto[]
  coverPhotoId: string | null
}

type PendingCrop = {
  imageSrc: string
  fileName: string
}

export const RecipePhotoGallery = ({
  recipeId,
  photos,
  coverPhotoId,
}: RecipePhotoGalleryProps) => {
  const router = useRouter()
  const inputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [caption, setCaption] = useState("")
  const [editingCaptionId, setEditingCaptionId] = useState<string | null>(null)
  const [editingCaption, setEditingCaption] = useState("")
  const [pendingCrop, setPendingCrop] = useState<PendingCrop | null>(null)

  const uploadFile = async (file: File) => {
    setIsUploading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("file", file)
      if (caption.trim()) formData.append("caption", caption.trim())

      const response = await fetch(`/api/recipe-photo/${recipeId}`, {
        method: "POST",
        body: formData,
      })

      if (!response.ok) {
        const data = await response.json().catch(() => ({}))
        setError(typeof data.message === "string" ? data.message : "Erro ao enviar foto")
        return
      }

      router.refresh()
      setCaption("")
    } finally {
      setIsUploading(false)
      if (inputRef.current) inputRef.current.value = ""
    }
  }

  const handleFilePick = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    const imageSrc = URL.createObjectURL(file)
    setPendingCrop({
      imageSrc,
      fileName: file.name,
    })
    setError(null)
  }

  const handleCancelCrop = () => {
    if (pendingCrop) URL.revokeObjectURL(pendingCrop.imageSrc)
    setPendingCrop(null)
    if (inputRef.current) inputRef.current.value = ""
  }

  const handleConfirmCrop = async (file: File) => {
    if (pendingCrop) URL.revokeObjectURL(pendingCrop.imageSrc)
    setPendingCrop(null)
    await uploadFile(file)
  }

  const handleDelete = async (photoId: string) => {
    setError(null)
    try {
      const response = await fetch(`/api/proxy/recipe/${recipeId}/photo/${photoId}`, {
        method: "DELETE",
      })
      if (!response.ok) {
        setError("Erro ao remover foto")
        return
      }
      router.refresh()
    } catch {
      setError("Erro ao remover foto")
    }
  }

  const handleSetCover = async (photoId: string) => {
    setError(null)
    try {
      const response = await fetch(`/api/proxy/recipe/${recipeId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ coverPhotoId: photoId }),
      })
      if (!response.ok) {
        setError("Erro ao definir capa")
        return
      }
      router.refresh()
    } catch {
      setError("Erro ao definir capa")
    }
  }

  const handleSaveCaption = async (photoId: string) => {
    setError(null)
    try {
      const response = await fetch(`/api/proxy/recipe/${recipeId}/photo/${photoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption: editingCaption.trim() }),
      })
      if (!response.ok) {
        setError("Erro ao salvar legenda")
        return
      }
      setEditingCaptionId(null)
      router.refresh()
    } catch {
      setError("Erro ao salvar legenda")
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-base font-semibold">
            Fotos do prato
          </h2>
          <p className="mt-1 text-sm text-muted">
            Ajuste o enquadramento antes de enviar — o centro da capa fica sob seu controle
          </p>
        </div>
        <label className="interactive-lift cursor-pointer rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover">
          {isUploading ? "Enviando..." : "Adicionar foto"}
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={handleFilePick}
            disabled={isUploading || Boolean(pendingCrop)}
            aria-label="Escolher foto da receita"
          />
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-sm font-medium">Legenda da próxima foto</span>
        <input
          value={caption}
          onChange={(event) => setCaption(event.target.value)}
          className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm outline-none ring-accent focus:ring-2"
          placeholder="Opcional — ex.: Primeira vez que fiz"
          aria-label="Legenda da próxima foto"
        />
      </label>

      {error ? <p className="text-sm text-danger">{error}</p> : null}

      {photos.length === 0 ? (
        <div className="panel-soft rounded-xl px-4 py-10 text-center">
          <p className="text-sm font-medium">Nenhuma foto ainda</p>
          <p className="mt-1 text-xs text-muted">
            Envie fotos para acompanhar seus pratos
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((photo) => (
            <article key={photo.id} className="panel-soft overflow-hidden rounded-xl">
              <div className="relative aspect-[4/3]">
                <Image
                  src={photo.url}
                  alt={photo.caption || "Foto da receita"}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 33vw"
                  unoptimized
                />
                {coverPhotoId === photo.id ? (
                  <span className="absolute left-2 top-2 rounded-md bg-accent px-2 py-0.5 text-xs font-semibold text-white">
                    Capa
                  </span>
                ) : null}
              </div>
              <div className="space-y-2 p-3">
                {editingCaptionId === photo.id ? (
                  <div className="space-y-2">
                    <input
                      value={editingCaption}
                      onChange={(event) => setEditingCaption(event.target.value)}
                      className="w-full rounded-lg border border-border px-2 py-1.5 text-xs"
                      aria-label="Legenda da foto"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleSaveCaption(photo.id)}
                        className="rounded-lg bg-accent px-2.5 py-1 text-xs font-semibold text-white"
                      >
                        Salvar
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingCaptionId(null)}
                        className="rounded-lg border border-border px-2.5 py-1 text-xs font-semibold"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted">{photo.caption || "Sem legenda"}</p>
                )}
                <div className="flex flex-wrap gap-2">
                {coverPhotoId !== photo.id ? (
                  <button
                    type="button"
                    onClick={() => handleSetCover(photo.id)}
                    className="rounded-lg border border-border px-2.5 py-1 text-xs font-semibold"
                    aria-label="Definir como capa"
                    tabIndex={0}
                  >
                    Usar como capa
                  </button>
                ) : null}
                {editingCaptionId !== photo.id ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCaptionId(photo.id)
                      setEditingCaption(photo.caption)
                    }}
                    className="rounded-lg border border-border px-2.5 py-1 text-xs font-semibold"
                  >
                    Legenda
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => handleDelete(photo.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-semibold text-danger"
                  aria-label="Remover foto"
                  tabIndex={0}
                >
                  <IconTrash className="h-3.5 w-3.5" />
                  Remover
                </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {pendingCrop ? (
        <RecipePhotoCropDialog
          open
          imageSrc={pendingCrop.imageSrc}
          fileName={pendingCrop.fileName}
          onCancel={handleCancelCrop}
          onConfirm={handleConfirmCrop}
        />
      ) : null}
    </div>
  )
}
