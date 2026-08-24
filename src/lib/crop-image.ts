export type PixelCrop = {
  x: number
  y: number
  width: number
  height: number
}

const loadImage = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    image.addEventListener("load", () => resolve(image))
    image.addEventListener("error", (error) => reject(error))
    image.crossOrigin = "anonymous"
    image.src = src
  })

export const getCroppedImageBlob = async (
  imageSrc: string,
  crop: PixelCrop,
  mimeType = "image/jpeg",
  quality = 0.92
): Promise<Blob> => {
  const image = await loadImage(imageSrc)
  const canvas = document.createElement("canvas")
  const width = Math.max(1, Math.round(crop.width))
  const height = Math.max(1, Math.round(crop.height))
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext("2d")
  if (!context) {
    throw new Error("Não foi possível processar a imagem")
  }

  context.drawImage(
    image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    0,
    0,
    width,
    height
  )

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Não foi possível gerar a imagem cortada"))
          return
        }
        resolve(blob)
      },
      mimeType,
      quality
    )
  })
}
