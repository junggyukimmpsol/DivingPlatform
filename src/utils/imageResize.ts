export interface CompressImageOptions {
  maxEdge?: number
  maxBytes?: number
  initialQuality?: number
  fallbackMaxBytes?: number
}

export interface CompressImageResult {
  file: File
  originalBytes: number
  compressedBytes: number
  wasResized: boolean
}

export const formatFileSize = (bytes: number): string => {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0KB'
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
  }
  return `${Math.max(1, Math.round(bytes / 1024))}KB`
}

const loadImageElement = (file: File): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('이미지를 불러오지 못했습니다.'))
    }
    img.src = url
  })

const canvasToJpegBlob = (canvas: HTMLCanvasElement, quality: number): Promise<Blob> =>
  new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('이미지 변환에 실패했습니다.'))
          return
        }
        resolve(blob)
      },
      'image/jpeg',
      quality,
    )
  })

const drawToCanvas = (
  source: CanvasImageSource,
  srcWidth: number,
  srcHeight: number,
  targetEdge: number,
): HTMLCanvasElement => {
  const scale = Math.min(1, targetEdge / Math.max(srcWidth, srcHeight))
  const width = Math.max(1, Math.round(srcWidth * scale))
  const height = Math.max(1, Math.round(srcHeight * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('브라우저에서 이미지 압축을 준비하지 못했습니다.')
  }
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(source, 0, 0, width, height)
  return canvas
}

/**
 * Automatically downsizes and compresses user-selected photos client-side
 * so smartphone/GoPro originals (5–15MB+) upload smoothly without size rejections.
 */
export const compressImageForUpload = async (
  file: File,
  options: CompressImageOptions = {},
): Promise<CompressImageResult> => {
  const maxEdge = options.maxEdge ?? 1600
  const maxBytes = options.maxBytes ?? 1.5 * 1024 * 1024
  const initialQuality = options.initialQuality ?? 0.85
  const fallbackMaxBytes = options.fallbackMaxBytes ?? 10 * 1024 * 1024

  const isImageByType = file.type.startsWith('image/')
  const isImageByExt = /\.(jpe?g|png|webp|gif|heic|heif|bmp|avif)$/i.test(file.name)
  if (!isImageByType && !isImageByExt) {
    throw new Error('이미지 파일만 업로드할 수 있습니다.')
  }

  // Decode using createImageBitmap when available (handles EXIF orientation cleanly),
  // falling back to HTMLImageElement for broader browser compatibility.
  let source: ImageBitmap | HTMLImageElement | null = null
  let srcWidth = 0
  let srcHeight = 0

  try {
    if (typeof createImageBitmap === 'function') {
      const bitmap = await createImageBitmap(file)
      source = bitmap
      srcWidth = bitmap.width
      srcHeight = bitmap.height
    } else {
      const img = await loadImageElement(file)
      source = img
      srcWidth = img.naturalWidth || img.width
      srcHeight = img.naturalHeight || img.height
    }
  } catch {
    try {
      const img = await loadImageElement(file)
      source = img
      srcWidth = img.naturalWidth || img.width
      srcHeight = img.naturalHeight || img.height
    } catch {
      // Browser cannot decode (e.g. HEIC on desktop Chrome): allow original if within fallback limit
      if (file.size <= fallbackMaxBytes) {
        return {
          file,
          originalBytes: file.size,
          compressedBytes: file.size,
          wasResized: false,
        }
      }
      throw new Error('이 사진 형식은 자동 압축을 지원하지 않습니다. JPG/PNG 사진으로 올려주세요.')
    }
  }

  try {
    const isAlreadyCompact =
      file.size <= 450 * 1024 &&
      Math.max(srcWidth, srcHeight) <= maxEdge &&
      (file.type === 'image/jpeg' || file.type === 'image/webp')

    if (isAlreadyCompact) {
      return {
        file,
        originalBytes: file.size,
        compressedBytes: file.size,
        wasResized: false,
      }
    }

    const edgeSteps = [maxEdge, Math.round(maxEdge * 0.75), Math.round(maxEdge * 0.55)]
    const qualitySteps = [initialQuality, 0.74, 0.62, 0.5]

    let bestBlob: Blob | null = null

    for (const edge of edgeSteps) {
      const canvas = drawToCanvas(source, srcWidth, srcHeight, edge)
      for (const quality of qualitySteps) {
        const blob = await canvasToJpegBlob(canvas, quality)
        if (!bestBlob || blob.size < bestBlob.size) {
          bestBlob = blob
        }
        if (blob.size <= maxBytes) {
          const baseName = file.name.replace(/\.[^.]+$/, '') || 'dive-photo'
          const compressedFile = new File([blob], `${baseName}.jpg`, {
            type: 'image/jpeg',
            lastModified: Date.now(),
          })
          return {
            file: compressedFile,
            originalBytes: file.size,
            compressedBytes: compressedFile.size,
            wasResized: true,
          }
        }
      }
    }

    if (bestBlob && bestBlob.size <= fallbackMaxBytes) {
      const baseName = file.name.replace(/\.[^.]+$/, '') || 'dive-photo'
      const compressedFile = new File([bestBlob], `${baseName}.jpg`, {
        type: 'image/jpeg',
        lastModified: Date.now(),
      })
      return {
        file: compressedFile,
        originalBytes: file.size,
        compressedBytes: compressedFile.size,
        wasResized: true,
      }
    }

    throw new Error('사진 용량이 너무 커서 자동 압축에 실패했습니다. 다른 사진을 선택해 주세요.')
  } finally {
    if (source && 'close' in source && typeof source.close === 'function') {
      source.close()
    }
  }
}
