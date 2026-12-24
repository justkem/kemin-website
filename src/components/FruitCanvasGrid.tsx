import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import { Eraser, PenLine, Redo2, Undo2 } from 'lucide-react'
import { canvasFruits, useCanvasContext, type CanvasFruit } from '../context/CanvasContext'

type Tool = 'pen' | 'eraser'

const canvasSize = 540

const fruitInfo: Record<CanvasFruit, { label: string; image: string }> = {
  lemon: { label: 'Lemon', image: '/assets/lemon-canvas.png' },
  pear: { label: 'Pear', image: '/assets/pear-canvas.png' },
  apple: { label: 'Apple', image: '/assets/apple-canvas.png' },
  pomegranate: { label: 'Pomegranate', image: '/assets/pomegranate-canvas.png' },
}

export default function FruitCanvasGrid() {
  const { drawings, saveDrawing, canUndo, canRedo, undo, redo } = useCanvasContext()
  const [tool, setTool] = useState<Tool>('pen')
  const [activeFruit, setActiveFruit] = useState<CanvasFruit>('lemon')

  return (
    <section className="fruit-drawing" aria-label="Fruit drawing canvases">
      <div className="drawing-heading-row">
        <h2>draw here!</h2>
        <div className="drawing-tools" role="toolbar" aria-label="Drawing tools">
          <button
            className={`tool-button${tool === 'pen' ? ' is-selected' : ''}`}
            type="button"
            aria-label="Pen"
            aria-pressed={tool === 'pen'}
            onClick={() => setTool('pen')}
          >
            <PenLine size={19} strokeWidth={1.8} />
          </button>
          <button
            className={`tool-button${tool === 'eraser' ? ' is-selected' : ''}`}
            type="button"
            aria-label="Eraser"
            aria-pressed={tool === 'eraser'}
            onClick={() => setTool('eraser')}
          >
            <Eraser size={19} strokeWidth={1.8} />
          </button>
          <span className="tool-divider" aria-hidden="true" />
          <button
            className="tool-button"
            type="button"
            aria-label="Undo last stroke across all fruits"
            title="Undo"
            disabled={!canUndo}
            onClick={undo}
          >
            <Undo2 size={19} strokeWidth={1.8} />
          </button>
          <button
            className="tool-button"
            type="button"
            aria-label="Redo last undone stroke"
            title="Redo"
            disabled={!canRedo}
            onClick={redo}
          >
            <Redo2 size={19} strokeWidth={1.8} />
          </button>
        </div>
      </div>
      <div className="fruit-canvas-grid">
        {canvasFruits.map((fruit) => (
          <FruitCanvas
            key={fruit}
            fruit={fruit}
            tool={tool}
            selected={activeFruit === fruit}
            imageData={drawings[fruit]}
            onSelect={() => setActiveFruit(fruit)}
            onSave={(imageData) => saveDrawing(fruit, imageData)}
          />
        ))}
      </div>
    </section>
  )
}

function FruitCanvas({
  fruit,
  tool,
  selected,
  imageData,
  onSelect,
  onSave,
}: {
  fruit: CanvasFruit
  tool: Tool
  selected: boolean
  imageData: ImageData | null
  onSelect: () => void
  onSave: (imageData: ImageData) => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const isDrawing = useRef(false)
  const { label, image } = fruitInfo[fruit]

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext('2d')
    if (!canvas || !context) return

    if (canvas.width !== canvasSize || canvas.height !== canvasSize) {
      canvas.width = canvasSize
      canvas.height = canvasSize
    }
    context.clearRect(0, 0, canvas.width, canvas.height)
    if (imageData) context.putImageData(imageData, 0, 0)
  }, [imageData])

  function pointFromEvent(event: PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvasSize,
      y: ((event.clientY - rect.top) / rect.height) * canvasSize,
    }
  }

  function startDrawing(event: PointerEvent<HTMLCanvasElement>) {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    event.preventDefault()
    onSelect()
    event.currentTarget.setPointerCapture(event.pointerId)
    const context = event.currentTarget.getContext('2d')
    if (!context) return

    const point = pointFromEvent(event)
    isDrawing.current = true
    context.globalCompositeOperation = tool === 'eraser' ? 'destination-out' : 'source-over'
    context.strokeStyle = '#29251f'
    context.fillStyle = '#29251f'
    context.lineWidth = tool === 'eraser' ? 30 : 10
    context.lineCap = 'round'
    context.lineJoin = 'round'
    context.beginPath()
    context.moveTo(point.x, point.y)
    context.lineTo(point.x + 0.1, point.y + 0.1)
    context.stroke()
  }

  function continueDrawing(event: PointerEvent<HTMLCanvasElement>) {
    if (!isDrawing.current) return
    const context = event.currentTarget.getContext('2d')
    if (!context) return
    const point = pointFromEvent(event)
    context.lineTo(point.x, point.y)
    context.stroke()
  }

  function finishDrawing(event: PointerEvent<HTMLCanvasElement>) {
    if (!isDrawing.current) return
    isDrawing.current = false
    const canvas = event.currentTarget
    const context = canvas.getContext('2d')
    if (context) onSave(context.getImageData(0, 0, canvasSize, canvasSize))
    if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId)
  }

  const maskStyle: CSSProperties = {
    maskImage: `url("${image}")`,
    WebkitMaskImage: `url("${image}")`,
  }

  return (
    <div className={`fruit-canvas-card${selected ? ' is-active' : ''}`}>
      <div className="fruit-stage" style={maskStyle}>
        <img className="fruit-base" src={image} alt="" draggable="false" />
        <canvas
          ref={canvasRef}
          className="fruit-ink"
          aria-label={`${label} drawing canvas`}
          tabIndex={0}
          onPointerDown={startDrawing}
          onPointerMove={continueDrawing}
          onPointerUp={finishDrawing}
          onPointerCancel={finishDrawing}
        />
      </div>
      <span className="fruit-label">{label}</span>
    </div>
  )
}
