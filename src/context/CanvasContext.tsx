import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react'

export const canvasFruits = ['lemon', 'pear', 'apple', 'pomegranate'] as const

export type CanvasFruit = (typeof canvasFruits)[number]
export type FruitDrawings = Record<CanvasFruit, ImageData | null>

type History = {
  frames: FruitDrawings[]
  index: number
}

type CanvasContextValue = {
  drawings: FruitDrawings
  canUndo: boolean
  canRedo: boolean
  saveDrawing: (fruit: CanvasFruit, imageData: ImageData) => void
  clearDrawing: (fruit: CanvasFruit) => void
  undo: () => void
  redo: () => void
}

const emptyDrawings = (): FruitDrawings => ({
  lemon: null,
  pear: null,
  apple: null,
  pomegranate: null,
})

function copyImageData(imageData: ImageData): ImageData {
  return new ImageData(
    new Uint8ClampedArray(imageData.data),
    imageData.width,
    imageData.height,
  )
}

const CanvasContext = createContext<CanvasContextValue | null>(null)

export function CanvasProvider({ children }: PropsWithChildren) {
  const [history, setHistory] = useState<History>(() => ({
    frames: [emptyDrawings()],
    index: 0,
  }))

  const drawings = history.frames[history.index]

  const saveDrawing = useCallback((fruit: CanvasFruit, imageData: ImageData) => {
    const snapshot = copyImageData(imageData)
    setHistory((current) => {
      const frame = current.frames[current.index]
      const nextFrame = { ...frame, [fruit]: snapshot }
      const frames = [...current.frames.slice(0, current.index + 1), nextFrame]
      return { frames, index: frames.length - 1 }
    })
  }, [])

  const clearDrawing = useCallback((fruit: CanvasFruit) => {
    setHistory((current) => {
      const frame = current.frames[current.index]
      const frames = [
        ...current.frames.slice(0, current.index + 1),
        { ...frame, [fruit]: null },
      ]
      return { frames, index: frames.length - 1 }
    })
  }, [])

  const undo = useCallback(() => {
    setHistory((current) => ({ ...current, index: Math.max(0, current.index - 1) }))
  }, [])

  const redo = useCallback(() => {
    setHistory((current) => ({
      ...current,
      index: Math.min(current.frames.length - 1, current.index + 1),
    }))
  }, [])

  const value = useMemo(
    () => ({
      drawings,
      canUndo: history.index > 0,
      canRedo: history.index < history.frames.length - 1,
      saveDrawing,
      clearDrawing,
      undo,
      redo,
    }),
    [drawings, history.index, history.frames.length, saveDrawing, clearDrawing, undo, redo],
  )

  return <CanvasContext.Provider value={value}>{children}</CanvasContext.Provider>
}

export function useCanvasContext() {
  const context = useContext(CanvasContext)
  if (!context) throw new Error('useCanvasContext must be used within a CanvasProvider')
  return context
}
