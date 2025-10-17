'use client'

import { useState, useRef, useEffect, useMemo, useCallback, memo } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from './ui/sheet'
import { ArrowLeft, Save, Square, Circle, Diamond, X, Search, ZoomIn, Trash2, Copy, Palette, Hand } from 'lucide-react'

interface FlowNode {
  id: string
  type: 'rectangle' | 'circle' | 'diamond'
  x: number
  y: number
  width: number
  height: number
  label: string
  color: string
}

interface Connection {
  id: string
  from: string
  to: string
  fromPoint: { x: number; y: number }
  toPoint: { x: number; y: number }
  label: string
  color: string
  thickness: number
  style: 'solid' | 'dashed' | 'dotted'
  arrowType: 'arrow' | 'circle' | 'diamond' | 'none'
  curveIntensity: number
}

interface Flow {
  id: string
  name: string
  description: string
  nodes: number
  lastModified: string
}

interface FlowEditorProps {
  flow: Flow | null
  isFullScreen?: boolean
  onBack: () => void
  onSave: (flow: Flow) => void
}

// Memoized Connection Component for better performance
const ConnectionComponent = memo(({ 
  connection, 
  isSelected, 
  isEditing, 
  editingText, 
  onConnectionClick, 
  onConnectionDoubleClick, 
  onConnectionRightClick, 
  onArrowDragStart, 
  onEditingTextChange, 
  onTextEditSubmit 
}: {
  connection: Connection
  isSelected: boolean
  isEditing: boolean
  editingText: string
  onConnectionClick: (connection: Connection, e: React.MouseEvent) => void
  onConnectionDoubleClick: (connection: Connection, e: React.MouseEvent) => void
  onConnectionRightClick: (connection: Connection, e: React.MouseEvent) => void
  onArrowDragStart: (e: React.MouseEvent, connectionId: string, endpoint: 'from' | 'to') => void
  onEditingTextChange: (text: string) => void
  onTextEditSubmit: () => void
}) => {
  const midX = useMemo(() => (connection.fromPoint.x + connection.toPoint.x) / 2, [connection.fromPoint.x, connection.toPoint.x])
  const midY = useMemo(() => (connection.fromPoint.y + connection.toPoint.y) / 2, [connection.fromPoint.y, connection.toPoint.y])
  
  return (
    <g>
      <defs>
        <marker
          id={`arrow-${connection.id}`}
          markerWidth="10"
          markerHeight="7"
          refX="9"
          refY="3.5"
          orient="auto"
        >
          <polygon
            points="0 0, 10 3.5, 0 7"
            fill={connection.color}
          />
        </marker>
      </defs>
      
      {/* Selection indicator */}
      {isSelected && (
        <line
          x1={connection.fromPoint.x}
          y1={connection.fromPoint.y}
          x2={connection.toPoint.x}
          y2={connection.toPoint.y}
          stroke="#3b82f6"
          strokeWidth={connection.thickness + 2}
          strokeOpacity={0.3}
          pointerEvents="none"
        />
      )}
      
      {/* Main connection line */}
      <line
        x1={connection.fromPoint.x}
        y1={connection.fromPoint.y}
        x2={connection.toPoint.x}
        y2={connection.toPoint.y}
        stroke={connection.color}
        strokeWidth={connection.thickness}
        markerEnd={`url(#arrow-${connection.id})`}
        className="cursor-pointer"
        onClick={(e) => onConnectionClick(connection, e)}
        onDoubleClick={(e) => onConnectionDoubleClick(connection, e)}
        onContextMenu={(e) => onConnectionRightClick(connection, e)}
      />
      
      {/* Blue edit indicators when selected */}
      {isSelected && (
        <>
          <circle
            cx={connection.fromPoint.x}
            cy={connection.fromPoint.y}
            r="4"
            fill="#3b82f6"
            stroke="white"
            strokeWidth="2"
            className="cursor-pointer"
            onMouseDown={(e) => onArrowDragStart(e, connection.id, 'from')}
          />
          
          <circle
            cx={connection.toPoint.x}
            cy={connection.toPoint.y}
            r="4"
            fill="#3b82f6"
            stroke="white"
            strokeWidth="2"
            className="cursor-pointer"
            onMouseDown={(e) => onArrowDragStart(e, connection.id, 'to')}
          />
          
          <circle
            cx={midX}
            cy={midY}
            r="3"
            fill="#3b82f6"
            stroke="white"
            strokeWidth="1"
            className="cursor-pointer"
          />
        </>
      )}
      
      {/* Label */}
      {connection.label && (
        <g>
          <rect
            x={midX - connection.label.length * 3}
            y={midY - 8}
            width={connection.label.length * 6}
            height={16}
            fill="white"
            fillOpacity={0.9}
            rx="3"
            className="pointer-events-none"
          />
          <text
            x={midX}
            y={midY + 4}
            textAnchor="middle"
            className="text-xs font-medium fill-gray-700 pointer-events-none select-none"
            style={{ fontSize: '11px' }}
          >
            {isEditing ? (
              <foreignObject x={midX - 40} y={midY - 10} width="80" height="20">
                <input
                  type="text"
                  value={editingText}
                  onChange={(e) => onEditingTextChange(e.target.value)}
                  onBlur={onTextEditSubmit}
                  onKeyDown={(e) => e.key === 'Enter' && onTextEditSubmit()}
                  className="w-full text-xs text-center bg-white border rounded px-1 py-0.5 outline-none"
                  autoFocus
                />
              </foreignObject>
            ) : (
              connection.label
            )}
          </text>
        </g>
      )}
    </g>
  )
})

ConnectionComponent.displayName = 'ConnectionComponent'

export function FlowEditor({ flow, isFullScreen = false, onBack, onSave }: FlowEditorProps) {
  const [flowName, setFlowName] = useState(flow?.name || 'Process Timeline - Agente Zabiux')
  const [nodes, setNodes] = useState<FlowNode[]>([])
  const [connections, setConnections] = useState<Connection[]>([])
  const [selectedNode, setSelectedNode] = useState<FlowNode | null>(null)
  const [selectedConnection, setSelectedConnection] = useState<Connection | null>(null)
  const [draggedNode, setDraggedNode] = useState<FlowNode | null>(null)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [draggedTool, setDraggedTool] = useState<'rectangle' | 'circle' | 'diamond' | null>(null)
  const [draggedToolPosition, setDraggedToolPosition] = useState({ x: 0, y: 0 })
  const [editingNode, setEditingNode] = useState<string | null>(null)
  const [editingConnection, setEditingConnection] = useState<string | null>(null)
  const [editingText, setEditingText] = useState('')
  const [isConnecting, setIsConnecting] = useState(false)
  const [connectionStart, setConnectionStart] = useState<{ nodeId: string; point: { x: number; y: number } } | null>(null)
  const [connectionEnd, setConnectionEnd] = useState<{ x: number; y: number } | null>(null)
  const [resizingNode, setResizingNode] = useState<{ nodeId: string; handle: string; startPos: { x: number; y: number }; originalNode: FlowNode } | null>(null)
  const [showFloatingPanel, setShowFloatingPanel] = useState(false)
  const [floatingPanelPosition, setFloatingPanelPosition] = useState({ x: 0, y: 0 })
  const [floatingPanelType, setFloatingPanelType] = useState<'node' | 'connection' | null>(null)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; show: boolean; type: 'node' | 'connection' | 'canvas' | null }>({ x: 0, y: 0, show: false, type: null })
  
  // Canvas transform state
  const [canvasTransform, setCanvasTransform] = useState({
    x: 0,
    y: 0,
    scale: 1
  })
  const [isDraggingCanvas, setIsDraggingCanvas] = useState(false)
  const [dragStartPos, setDragStartPos] = useState({ x: 0, y: 0 })
  const [dragStartTransform, setDragStartTransform] = useState({ x: 0, y: 0 })
  
  const canvasRef = useRef<HTMLDivElement>(null)
  const isInitialized = useRef(false)

  // Arrow dragging state
  const [draggingArrow, setDraggingArrow] = useState<{
    connectionId: string
    endpoint: 'from' | 'to'
    originalConnection: Connection
  } | null>(null)

  // Memoized utility functions
  const getConnectionPoints = useCallback((node: FlowNode) => {
    const centerX = node.x + node.width / 2
    const centerY = node.y + node.height / 2
    const margin = 8
    
    return [
      { x: centerX, y: node.y - margin, id: 'top' },
      { x: node.x + node.width + margin, y: centerY, id: 'right' },
      { x: centerX, y: node.y + node.height + margin, id: 'bottom' },
      { x: node.x - margin, y: centerY, id: 'left' }
    ]
  }, [])

  const getResizeHandles = useCallback((node: FlowNode) => {
    return [
      { x: node.x, y: node.y, id: 'top-left', cursor: 'nw-resize' },
      { x: node.x + node.width, y: node.y, id: 'top-right', cursor: 'ne-resize' },
      { x: node.x, y: node.y + node.height, id: 'bottom-left', cursor: 'sw-resize' },
      { x: node.x + node.width, y: node.y + node.height, id: 'bottom-right', cursor: 'se-resize' },
      { x: node.x + node.width / 2, y: node.y, id: 'top-center', cursor: 'n-resize' },
      { x: node.x + node.width, y: node.y + node.height / 2, id: 'middle-right', cursor: 'e-resize' },
      { x: node.x + node.width / 2, y: node.y + node.height, id: 'bottom-center', cursor: 's-resize' },
      { x: node.x, y: node.y + node.height / 2, id: 'middle-left', cursor: 'w-resize' }
    ]
  }, [])

  // Convert screen coordinates to canvas coordinates
  const screenToCanvas = useCallback((screenX: number, screenY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return { x: screenX, y: screenY }
    
    const canvasX = (screenX - rect.left - canvasTransform.x) / canvasTransform.scale
    const canvasY = (screenY - rect.top - canvasTransform.y) / canvasTransform.scale
    
    return { x: canvasX, y: canvasY }
  }, [canvasTransform])

  // Convert canvas coordinates to screen coordinates
  const canvasToScreen = useCallback((canvasX: number, canvasY: number) => {
    const rect = canvasRef.current?.getBoundingClientRect()
    if (!rect) return { x: canvasX, y: canvasY }
    
    const screenX = canvasX * canvasTransform.scale + canvasTransform.x + rect.left
    const screenY = canvasY * canvasTransform.scale + canvasTransform.y + rect.top
    
    return { x: screenX, y: screenY }
  }, [canvasTransform])

  // Optimized auto-center flow function
  const centerFlow = useCallback(() => {
    if (nodes.length === 0 || !canvasRef.current) return
    
    const rect = canvasRef.current.getBoundingClientRect()
    
    // Calculate bounds of all nodes
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
    
    nodes.forEach(node => {
      minX = Math.min(minX, node.x)
      minY = Math.min(minY, node.y)
      maxX = Math.max(maxX, node.x + node.width)
      maxY = Math.max(maxY, node.y + node.height)
    })
    
    // Add padding around the content
    const padding = 100
    minX -= padding
    minY -= padding
    maxX += padding
    maxY += padding
    
    // Calculate content dimensions and center
    const contentWidth = maxX - minX
    const contentHeight = maxY - minY
    const contentCenterX = minX + contentWidth / 2
    const contentCenterY = minY + contentHeight / 2
    
    // Calculate canvas center
    const canvasCenterX = rect.width / 2
    const canvasCenterY = rect.height / 2
    
    // Calculate scale to fit content with padding
    const scaleX = rect.width / contentWidth
    const scaleY = rect.height / contentHeight
    const scale = Math.min(scaleX, scaleY, 1) // Don't zoom in beyond 100%
    
    // Calculate final position to center the scaled content
    const finalX = canvasCenterX - (contentCenterX * scale)
    const finalY = canvasCenterY - (contentCenterY * scale)
    
    setCanvasTransform({
      x: finalX,
      y: finalY,
      scale: scale
    })
  }, [nodes])

  // Event handlers defined early to fix initialization order
  const handleNodeClick = useCallback((node: FlowNode, e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedNode(node)
    setSelectedConnection(null)
    setContextMenu({ x: 0, y: 0, show: false, type: null })
    
    const screenPos = canvasToScreen(node.x + node.width + 10, node.y)
    setFloatingPanelPosition({ x: screenPos.x, y: screenPos.y })
    setFloatingPanelType('node')
    setShowFloatingPanel(true)
  }, [canvasToScreen])

  const handleConnectionClick = useCallback((connection: Connection, e: React.MouseEvent) => {
    e.stopPropagation()
    setSelectedConnection(connection)
    setSelectedNode(null)
    setContextMenu({ x: 0, y: 0, show: false, type: null })
    
    const midX = (connection.fromPoint.x + connection.toPoint.x) / 2
    const midY = (connection.fromPoint.y + connection.toPoint.y) / 2
    const screenPos = canvasToScreen(midX + 20, midY)
    setFloatingPanelPosition({ x: screenPos.x, y: screenPos.y })
    setFloatingPanelType('connection')
    setShowFloatingPanel(true)
  }, [canvasToScreen])

  const handleNodeRightClick = useCallback((node: FlowNode, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setSelectedNode(node)
    setContextMenu({ x: e.clientX, y: e.clientY, show: true, type: 'node' })
  }, [])

  const handleConnectionRightClick = useCallback((connection: Connection, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setSelectedConnection(connection)
    setContextMenu({ x: e.clientX, y: e.clientY, show: true, type: 'connection' })
  }, [])

  const handleConnectionDoubleClick = useCallback((connection: Connection, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingConnection(connection.id)
    setEditingText(connection.label)
  }, [])

  const handleNodeDoubleClick = useCallback((node: FlowNode, e: React.MouseEvent) => {
    e.stopPropagation()
    setEditingNode(node.id)
    setEditingText(node.label)
    setShowFloatingPanel(false)
  }, [])

  const handleTextEditSubmit = useCallback(() => {
    if (editingNode) {
      setNodes(prev => prev.map(node => 
        node.id === editingNode ? { ...node, label: editingText } : node
      ))
      setEditingNode(null)
      setEditingText('')
    }
    if (editingConnection) {
      setConnections(prev => prev.map(conn => 
        conn.id === editingConnection ? { ...conn, label: editingText } : conn
      ))
      setEditingConnection(null)
      setEditingText('')
    }
  }, [editingNode, editingConnection, editingText])

  const handleArrowDragStart = useCallback((e: React.MouseEvent, connectionId: string, endpoint: 'from' | 'to') => {
    e.preventDefault()
    e.stopPropagation()
    
    const connection = connections.find(c => c.id === connectionId)
    if (connection) {
      setDraggingArrow({
        connectionId,
        endpoint,
        originalConnection: { ...connection }
      })
    }
  }, [connections])

  // Memoized connection rendering - now after all handlers are defined
  const renderedConnections = useMemo(() => {
    return connections.map(connection => (
      <ConnectionComponent
        key={connection.id}
        connection={connection}
        isSelected={selectedConnection?.id === connection.id}
        isEditing={editingConnection === connection.id}
        editingText={editingText}
        onConnectionClick={handleConnectionClick}
        onConnectionDoubleClick={handleConnectionDoubleClick}
        onConnectionRightClick={handleConnectionRightClick}
        onArrowDragStart={handleArrowDragStart}
        onEditingTextChange={setEditingText}
        onTextEditSubmit={handleTextEditSubmit}
      />
    ))
  }, [connections, selectedConnection?.id, editingConnection, editingText, handleConnectionClick, handleConnectionDoubleClick, handleConnectionRightClick, handleArrowDragStart, handleTextEditSubmit])

  // Initialize sample data based on flow type
  useEffect(() => {
    if (flow && !isInitialized.current) {
      let initialNodes: FlowNode[] = []
      let initialConnections: Connection[] = []
      
      switch (flow.name) {
        case 'Registro de Paciente':
          initialNodes = [
            {
              id: '1',
              type: 'circle',
              x: 100,
              y: 200,
              width: 80,
              height: 80,
              label: 'Inicio',
              color: '#10b981'
            },
            {
              id: '2',
              type: 'rectangle',
              x: 250,
              y: 180,
              width: 120,
              height: 80,
              label: 'Datos Personales',
              color: '#3b82f6'
            },
            {
              id: '3',
              type: 'rectangle',
              x: 430,
              y: 100,
              width: 120,
              height: 80,
              label: 'Verificar Identidad',
              color: '#3b82f6'
            },
            {
              id: '4',
              type: 'rectangle',
              x: 430,
              y: 260,
              width: 120,
              height: 80,
              label: 'Datos de Contacto',
              color: '#3b82f6'
            },
            {
              id: '5',
              type: 'diamond',
              x: 610,
              y: 175,
              width: 100,
              height: 100,
              label: '¿Datos Válidos?',
              color: '#f59e0b'
            },
            {
              id: '6',
              type: 'rectangle',
              x: 780,
              y: 100,
              width: 120,
              height: 80,
              label: 'Asignar Número',
              color: '#10b981'
            },
            {
              id: '7',
              type: 'rectangle',
              x: 780,
              y: 260,
              width: 120,
              height: 80,
              label: 'Crear Expediente',
              color: '#10b981'
            },
            {
              id: '8',
              type: 'circle',
              x: 960,
              y: 180,
              width: 80,
              height: 80,
              label: 'Fin',
              color: '#10b981'
            }
          ]
          
          initialConnections = [
            {
              id: '1',
              from: '1',
              to: '2',
              fromPoint: { x: 180, y: 240 },
              toPoint: { x: 250, y: 220 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '2',
              from: '2',
              to: '3',
              fromPoint: { x: 370, y: 200 },
              toPoint: { x: 430, y: 140 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '3',
              from: '2',
              to: '4',
              fromPoint: { x: 370, y: 240 },
              toPoint: { x: 430, y: 300 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '4',
              from: '3',
              to: '5',
              fromPoint: { x: 550, y: 140 },
              toPoint: { x: 610, y: 200 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '5',
              from: '4',
              to: '5',
              fromPoint: { x: 550, y: 300 },
              toPoint: { x: 610, y: 250 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '6',
              from: '5',
              to: '6',
              fromPoint: { x: 710, y: 200 },
              toPoint: { x: 780, y: 140 },
              label: 'Sí',
              color: '#10b981',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '7',
              from: '6',
              to: '7',
              fromPoint: { x: 840, y: 180 },
              toPoint: { x: 840, y: 260 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '8',
              from: '7',
              to: '8',
              fromPoint: { x: 900, y: 300 },
              toPoint: { x: 960, y: 240 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            }
          ]
          break
          
        case 'Admisión en Hospital':
          initialNodes = [
            {
              id: '1',
              type: 'circle',
              x: 100,
              y: 200,
              width: 80,
              height: 80,
              label: 'Llegada',
              color: '#10b981'
            },
            {
              id: '2',
              type: 'rectangle',
              x: 250,
              y: 180,
              width: 120,
              height: 80,
              label: 'Verificar Registro',
              color: '#3b82f6'
            },
            {
              id: '3',
              type: 'diamond',
              x: 430,
              y: 175,
              width: 100,
              height: 100,
              label: '¿Emergencia?',
              color: '#f59e0b'
            },
            {
              id: '4',
              type: 'rectangle',
              x: 600,
              y: 80,
              width: 120,
              height: 80,
              label: 'Triaje Urgente',
              color: '#ef4444'
            },
            {
              id: '5',
              type: 'rectangle',
              x: 600,
              y: 200,
              width: 120,
              height: 80,
              label: 'Admisión Normal',
              color: '#3b82f6'
            },
            {
              id: '6',
              type: 'rectangle',
              x: 600,
              y: 320,
              width: 120,
              height: 80,
              label: 'Verificar Seguro',
              color: '#3b82f6'
            },
            {
              id: '7',
              type: 'rectangle',
              x: 800,
              y: 140,
              width: 120,
              height: 80,
              label: 'Asignar Cama',
              color: '#10b981'
            },
            {
              id: '8',
              type: 'rectangle',
              x: 800,
              y: 280,
              width: 120,
              height: 80,
              label: 'Bracelet ID',
              color: '#10b981'
            },
            {
              id: '9',
              type: 'rectangle',
              x: 1000,
              y: 180,
              width: 120,
              height: 80,
              label: 'Notificar Médico',
              color: '#10b981'
            },
            {
              id: '10',
              type: 'rectangle',
              x: 1000,
              y: 320,
              width: 120,
              height: 80,
              label: 'Orientar Familiar',
              color: '#10b981'
            },
            {
              id: '11',
              type: 'circle',
              x: 1200,
              y: 220,
              width: 80,
              height: 80,
              label: 'Admitido',
              color: '#10b981'
            }
          ]
          
          initialConnections = [
            {
              id: '1',
              from: '1',
              to: '2',
              fromPoint: { x: 180, y: 240 },
              toPoint: { x: 250, y: 220 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '2',
              from: '2',
              to: '3',
              fromPoint: { x: 370, y: 220 },
              toPoint: { x: 430, y: 225 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '3',
              from: '3',
              to: '4',
              fromPoint: { x: 530, y: 200 },
              toPoint: { x: 600, y: 120 },
              label: 'Sí',
              color: '#ef4444',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '4',
              from: '3',
              to: '5',
              fromPoint: { x: 530, y: 225 },
              toPoint: { x: 600, y: 240 },
              label: 'No',
              color: '#10b981',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '5',
              from: '5',
              to: '6',
              fromPoint: { x: 660, y: 280 },
              toPoint: { x: 660, y: 320 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '6',
              from: '4',
              to: '7',
              fromPoint: { x: 720, y: 120 },
              toPoint: { x: 800, y: 160 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '7',
              from: '6',
              to: '8',
              fromPoint: { x: 720, y: 360 },
              toPoint: { x: 800, y: 320 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '8',
              from: '7',
              to: '9',
              fromPoint: { x: 920, y: 180 },
              toPoint: { x: 1000, y: 220 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '9',
              from: '8',
              to: '10',
              fromPoint: { x: 920, y: 320 },
              toPoint: { x: 1000, y: 360 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '10',
              from: '9',
              to: '11',
              fromPoint: { x: 1120, y: 220 },
              toPoint: { x: 1200, y: 240 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '11',
              from: '10',
              to: '11',
              fromPoint: { x: 1120, y: 360 },
              toPoint: { x: 1200, y: 280 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            }
          ]
          break
          
        case 'Seguimiento in-Hospital':
          initialNodes = [
            {
              id: '1',
              type: 'circle',
              x: 100,
              y: 200,
              width: 80,
              height: 80,
              label: 'Inicio Turno',
              color: '#10b981'
            },
            {
              id: '2',
              type: 'rectangle',
              x: 250,
              y: 180,
              width: 120,
              height: 80,
              label: 'Revisar Historial',
              color: '#3b82f6'
            },
            {
              id: '3',
              type: 'rectangle',
              x: 430,
              y: 100,
              width: 120,
              height: 80,
              label: 'Signos Vitales',
              color: '#3b82f6'
            },
            {
              id: '4',
              type: 'rectangle',
              x: 430,
              y: 260,
              width: 120,
              height: 80,
              label: 'Administrar Medicación',
              color: '#3b82f6'
            },
            {
              id: '5',
              type: 'diamond',
              x: 610,
              y: 175,
              width: 100,
              height: 100,
              label: '¿Cambios?',
              color: '#f59e0b'
            },
            {
              id: '6',
              type: 'rectangle',
              x: 780,
              y: 80,
              width: 120,
              height: 80,
              label: 'Notificar Médico',
              color: '#ef4444'
            },
            {
              id: '7',
              type: 'rectangle',
              x: 780,
              y: 180,
              width: 120,
              height: 80,
              label: 'Registrar Datos',
              color: '#10b981'
            },
            {
              id: '8',
              type: 'rectangle',
              x: 780,
              y: 280,
              width: 120,
              height: 80,
              label: 'Evaluar Dolor',
              color: '#3b82f6'
            },
            {
              id: '9',
              type: 'rectangle',
              x: 960,
              y: 140,
              width: 120,
              height: 80,
              label: 'Cuidado Heridas',
              color: '#3b82f6'
            },
            {
              id: '10',
              type: 'rectangle',
              x: 960,
              y: 240,
              width: 120,
              height: 80,
              label: 'Apoyo Emocional',
              color: '#10b981'
            },
            {
              id: '11',
              type: 'diamond',
              x: 1140,
              y: 175,
              width: 100,
              height: 100,
              label: '¿Fin Turno?',
              color: '#f59e0b'
            },
            {
              id: '12',
              type: 'rectangle',
              x: 1320,
              y: 100,
              width: 120,
              height: 80,
              label: 'Reporte Enfermería',
              color: '#10b981'
            },
            {
              id: '13',
              type: 'rectangle',
              x: 1320,
              y: 260,
              width: 120,
              height: 80,
              label: 'Comunicar Relevo',
              color: '#10b981'
            },
            {
              id: '14',
              type: 'circle',
              x: 1500,
              y: 180,
              width: 80,
              height: 80,
              label: 'Fin Turno',
              color: '#10b981'
            }
          ]
          
          initialConnections = [
            {
              id: '1',
              from: '1',
              to: '2',
              fromPoint: { x: 180, y: 240 },
              toPoint: { x: 250, y: 220 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '2',
              from: '2',
              to: '3',
              fromPoint: { x: 370, y: 200 },
              toPoint: { x: 430, y: 140 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '3',
              from: '2',
              to: '4',
              fromPoint: { x: 370, y: 240 },
              toPoint: { x: 430, y: 300 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '4',
              from: '3',
              to: '5',
              fromPoint: { x: 550, y: 140 },
              toPoint: { x: 610, y: 200 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '5',
              from: '4',
              to: '5',
              fromPoint: { x: 550, y: 300 },
              toPoint: { x: 610, y: 250 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '6',
              from: '5',
              to: '6',
              fromPoint: { x: 710, y: 200 },
              toPoint: { x: 780, y: 120 },
              label: 'Sí',
              color: '#ef4444',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '7',
              from: '5',
              to: '7',
              fromPoint: { x: 710, y: 225 },
              toPoint: { x: 780, y: 220 },
              label: 'No',
              color: '#10b981',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '8',
              from: '7',
              to: '8',
              fromPoint: { x: 840, y: 260 },
              toPoint: { x: 840, y: 280 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '9',
              from: '6',
              to: '9',
              fromPoint: { x: 900, y: 120 },
              toPoint: { x: 960, y: 160 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '10',
              from: '8',
              to: '10',
              fromPoint: { x: 900, y: 320 },
              toPoint: { x: 960, y: 280 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '11',
              from: '9',
              to: '11',
              fromPoint: { x: 1080, y: 180 },
              toPoint: { x: 1140, y: 200 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '12',
              from: '10',
              to: '11',
              fromPoint: { x: 1080, y: 280 },
              toPoint: { x: 1140, y: 250 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '13',
              from: '11',
              to: '12',
              fromPoint: { x: 1240, y: 200 },
              toPoint: { x: 1320, y: 140 },
              label: 'Sí',
              color: '#10b981',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '14',
              from: '12',
              to: '13',
              fromPoint: { x: 1380, y: 180 },
              toPoint: { x: 1380, y: 260 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '15',
              from: '13',
              to: '14',
              fromPoint: { x: 1440, y: 300 },
              toPoint: { x: 1500, y: 240 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            }
          ]
          break
          
        case 'Cierre y Postventa':
          initialNodes = [
            {
              id: '1',
              type: 'circle',
              x: 100,
              y: 200,
              width: 80,
              height: 80,
              label: 'Inicio Alta',
              color: '#10b981'
            },
            {
              id: '2',
              type: 'rectangle',
              x: 250,
              y: 180,
              width: 120,
              height: 80,
              label: 'Evaluación Final',
              color: '#3b82f6'
            },
            {
              id: '3',
              type: 'diamond',
              x: 430,
              y: 175,
              width: 100,
              height: 100,
              label: '¿Listo para Alta?',
              color: '#f59e0b'
            },
            {
              id: '4',
              type: 'rectangle',
              x: 600,
              y: 100,
              width: 120,
              height: 80,
              label: 'Recetas Médicas',
              color: '#3b82f6'
            },
            {
              id: '5',
              type: 'rectangle',
              x: 600,
              y: 260,
              width: 120,
              height: 80,
              label: 'Instrucciones',
              color: '#3b82f6'
            },
            {
              id: '6',
              type: 'rectangle',
              x: 780,
              y: 180,
              width: 120,
              height: 80,
              label: 'Cita Seguimiento',
              color: '#10b981'
            },
            {
              id: '7',
              type: 'rectangle',
              x: 960,
              y: 100,
              width: 120,
              height: 80,
              label: 'Encuesta Satisfacción',
              color: '#10b981'
            },
            {
              id: '8',
              type: 'rectangle',
              x: 960,
              y: 260,
              width: 120,
              height: 80,
              label: 'Facturación',
              color: '#3b82f6'
            },
            {
              id: '9',
              type: 'circle',
              x: 1140,
              y: 180,
              width: 80,
              height: 80,
              label: 'Alta Médica',
              color: '#10b981'
            },
            {
              id: '10',
              type: 'rectangle',
              x: 1280,
              y: 180,
              width: 120,
              height: 80,
              label: 'Llamada 24h',
              color: '#f59e0b'
            },
            {
              id: '11',
              type: 'rectangle',
              x: 1460,
              y: 100,
              width: 120,
              height: 80,
              label: 'Llamada 7 días',
              color: '#f59e0b'
            },
            {
              id: '12',
              type: 'rectangle',
              x: 1460,
              y: 260,
              width: 120,
              height: 80,
              label: 'Llamada 30 días',
              color: '#f59e0b'
            }
          ]
          
          initialConnections = [
            {
              id: '1',
              from: '1',
              to: '2',
              fromPoint: { x: 180, y: 240 },
              toPoint: { x: 250, y: 220 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '2',
              from: '2',
              to: '3',
              fromPoint: { x: 370, y: 220 },
              toPoint: { x: 430, y: 225 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '3',
              from: '3',
              to: '4',
              fromPoint: { x: 530, y: 200 },
              toPoint: { x: 600, y: 140 },
              label: 'Sí',
              color: '#10b981',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '4',
              from: '3',
              to: '5',
              fromPoint: { x: 530, y: 250 },
              toPoint: { x: 600, y: 300 },
              label: 'Sí',
              color: '#10b981',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '5',
              from: '4',
              to: '6',
              fromPoint: { x: 720, y: 140 },
              toPoint: { x: 780, y: 200 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '6',
              from: '5',
              to: '6',
              fromPoint: { x: 720, y: 300 },
              toPoint: { x: 780, y: 240 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '7',
              from: '6',
              to: '7',
              fromPoint: { x: 900, y: 200 },
              toPoint: { x: 960, y: 140 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '8',
              from: '6',
              to: '8',
              fromPoint: { x: 900, y: 240 },
              toPoint: { x: 960, y: 300 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '9',
              from: '7',
              to: '9',
              fromPoint: { x: 1080, y: 140 },
              toPoint: { x: 1140, y: 200 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '10',
              from: '8',
              to: '9',
              fromPoint: { x: 1080, y: 300 },
              toPoint: { x: 1140, y: 240 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '11',
              from: '9',
              to: '10',
              fromPoint: { x: 1220, y: 220 },
              toPoint: { x: 1280, y: 220 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '12',
              from: '10',
              to: '11',
              fromPoint: { x: 1400, y: 200 },
              toPoint: { x: 1460, y: 140 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '13',
              from: '10',
              to: '12',
              fromPoint: { x: 1400, y: 240 },
              toPoint: { x: 1460, y: 300 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            }
          ]
          break
          
        default:
          // Default generic flow
          initialNodes = [
            {
              id: '1',
              type: 'circle',
              x: 100,
              y: 200,
              width: 80,
              height: 80,
              label: 'Inicio',
              color: '#10b981'
            },
            {
              id: '2',
              type: 'rectangle',
              x: 250,
              y: 180,
              width: 120,
              height: 80,
              label: 'Proceso',
              color: '#3b82f6'
            },
            {
              id: '3',
              type: 'circle',
              x: 430,
              y: 200,
              width: 80,
              height: 80,
              label: 'Fin',
              color: '#10b981'
            }
          ]
          
          initialConnections = [
            {
              id: '1',
              from: '1',
              to: '2',
              fromPoint: { x: 180, y: 240 },
              toPoint: { x: 250, y: 220 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            },
            {
              id: '2',
              from: '2',
              to: '3',
              fromPoint: { x: 370, y: 220 },
              toPoint: { x: 430, y: 240 },
              label: '',
              color: '#6b7280',
              thickness: 2,
              style: 'solid',
              arrowType: 'arrow',
              curveIntensity: 0
            }
          ]
          break
      }
      
      setNodes(initialNodes)
      setConnections(initialConnections)
      isInitialized.current = true
    }
  }, [flow])

  // Auto-center when nodes are loaded or canvas is resized
  useEffect(() => {
    if (nodes.length > 0 && canvasRef.current && isInitialized.current) {
      // Use a longer timeout to ensure everything is rendered
      const timeoutId = setTimeout(() => {
        centerFlow()
      }, 200)
      
      return () => clearTimeout(timeoutId)
    }
  }, [nodes.length, centerFlow])

  // Optimized connection updates
  const updateConnections = useCallback(() => {
    setConnections(prevConnections => prevConnections.map(conn => {
      const fromNode = nodes.find(n => n.id === conn.from)
      const toNode = nodes.find(n => n.id === conn.to)
      
      if (!fromNode || !toNode) return conn
      
      const fromPoints = getConnectionPoints(fromNode)
      const toPoints = getConnectionPoints(toNode)
      
      const rightPoint = fromPoints.find(p => p.id === 'right') || fromPoints[1]
      const leftPoint = toPoints.find(p => p.id === 'left') || toPoints[3]
      
      return {
        ...conn,
        fromPoint: { x: rightPoint.x, y: rightPoint.y },
        toPoint: { x: leftPoint.x, y: leftPoint.y }
      }
    }))
  }, [nodes, getConnectionPoints])

  const addNodeAtPosition = useCallback((type: 'rectangle' | 'circle' | 'diamond', screenX: number, screenY: number) => {
    const canvasPos = screenToCanvas(screenX, screenY)
    
    const newNode: FlowNode = {
      id: Date.now().toString(),
      type,
      x: Math.max(0, canvasPos.x - (type === 'circle' ? 40 : type === 'diamond' ? 50 : 60)),
      y: Math.max(0, canvasPos.y - (type === 'circle' ? 40 : type === 'diamond' ? 50 : 40)),
      width: type === 'circle' ? 80 : type === 'diamond' ? 100 : 120,
      height: type === 'circle' ? 80 : type === 'diamond' ? 100 : 80,
      label: `New ${type}`,
      color: type === 'circle' ? '#10b981' : type === 'diamond' ? '#f59e0b' : '#3b82f6'
    }
    setNodes(prev => [...prev, newNode])
  }, [screenToCanvas])

  const handleNodeMouseDown = useCallback((e: React.MouseEvent, node: FlowNode) => {
    e.preventDefault()
    e.stopPropagation()
    const canvasPos = screenToCanvas(e.clientX, e.clientY)
    setDragOffset({
      x: canvasPos.x - node.x,
      y: canvasPos.y - node.y
    })
    setDraggedNode(node)
  }, [screenToCanvas])

  const handleConnectionStart = useCallback((e: React.MouseEvent, nodeId: string, point: { x: number; y: number }) => {
    e.preventDefault()
    e.stopPropagation()
    setIsConnecting(true)
    setConnectionStart({ nodeId, point })
    setConnectionEnd(point)
  }, [])

  const handleResizeStart = useCallback((e: React.MouseEvent, nodeId: string, handle: string) => {
    e.preventDefault()
    e.stopPropagation()
    const node = nodes.find(n => n.id === nodeId)
    if (node) {
      const canvasPos = screenToCanvas(e.clientX, e.clientY)
      setResizingNode({ 
        nodeId, 
        handle, 
        startPos: canvasPos,
        originalNode: { ...node }
      })
    }
  }, [nodes, screenToCanvas])

  const handleToolDragStart = useCallback((e: React.MouseEvent, tool: 'rectangle' | 'circle' | 'diamond') => {
    e.preventDefault()
    setDraggedTool(tool)
    setDraggedToolPosition({ x: e.clientX, y: e.clientY })
  }, [])

  const handleCanvasMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      setIsDraggingCanvas(true)
      setDragStartPos({ x: e.clientX, y: e.clientY })
      setDragStartTransform({ x: canvasTransform.x, y: canvasTransform.y })
      e.preventDefault()
    }
  }, [canvasTransform])

  const handleCanvasMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDraggingCanvas) {
      const deltaX = e.clientX - dragStartPos.x
      const deltaY = e.clientY - dragStartPos.y
      
      setCanvasTransform(prev => ({
        ...prev,
        x: dragStartTransform.x + deltaX,
        y: dragStartTransform.y + deltaY
      }))
      return
    }

    if (draggingArrow) {
      const canvasPos = screenToCanvas(e.clientX, e.clientY)
      
      setConnections(prev => prev.map(conn => {
        if (conn.id === draggingArrow.connectionId) {
          if (draggingArrow.endpoint === 'from') {
            return { ...conn, fromPoint: canvasPos }
          } else {
            return { ...conn, toPoint: canvasPos }
          }
        }
        return conn
      }))
      return
    }

    if (draggedNode && canvasRef.current) {
      const canvasPos = screenToCanvas(e.clientX, e.clientY)
      const newX = canvasPos.x - dragOffset.x
      const newY = canvasPos.y - dragOffset.y
      
      setNodes(prev => prev.map(node => 
        node.id === draggedNode.id 
          ? { ...node, x: Math.max(0, newX), y: Math.max(0, newY) }
          : node
      ))
      return
    }

    if (draggedTool) {
      setDraggedToolPosition({ x: e.clientX, y: e.clientY })
    }

    if (isConnecting && canvasRef.current) {
      const canvasPos = screenToCanvas(e.clientX, e.clientY)
      setConnectionEnd(canvasPos)
    }

    if (resizingNode && canvasRef.current) {
      const canvasPos = screenToCanvas(e.clientX, e.clientY)
      const { originalNode, handle } = resizingNode
      
      let newX = originalNode.x
      let newY = originalNode.y
      let newWidth = originalNode.width
      let newHeight = originalNode.height

      const minSize = 60

      switch (handle) {
        case 'top-left':
          newWidth = Math.max(minSize, originalNode.x + originalNode.width - canvasPos.x)
          newHeight = Math.max(minSize, originalNode.y + originalNode.height - canvasPos.y)
          newX = originalNode.x + originalNode.width - newWidth
          newY = originalNode.y + originalNode.height - newHeight
          break
        case 'top-center':
          newHeight = Math.max(minSize, originalNode.y + originalNode.height - canvasPos.y)
          newY = originalNode.y + originalNode.height - newHeight
          break
        case 'top-right':
          newWidth = Math.max(minSize, canvasPos.x - originalNode.x)
          newHeight = Math.max(minSize, originalNode.y + originalNode.height - canvasPos.y)
          newY = originalNode.y + originalNode.height - newHeight
          break
        case 'middle-right':
          newWidth = Math.max(minSize, canvasPos.x - originalNode.x)
          break
        case 'bottom-right':
          newWidth = Math.max(minSize, canvasPos.x - originalNode.x)
          newHeight = Math.max(minSize, canvasPos.y - originalNode.y)
          break
        case 'bottom-center':
          newHeight = Math.max(minSize, canvasPos.y - originalNode.y)
          break
        case 'bottom-left':
          newWidth = Math.max(minSize, originalNode.x + originalNode.width - canvasPos.x)
          newHeight = Math.max(minSize, canvasPos.y - originalNode.y)
          newX = originalNode.x + originalNode.width - newWidth
          break
        case 'middle-left':
          newWidth = Math.max(minSize, originalNode.x + originalNode.width - canvasPos.x)
          newX = originalNode.x + originalNode.width - newWidth
          break
      }

      setNodes(prev => prev.map(node => 
        node.id === resizingNode.nodeId 
          ? { ...node, x: newX, y: newY, width: newWidth, height: newHeight }
          : node
      ))
    }
  }, [isDraggingCanvas, draggingArrow, draggedNode, draggedTool, isConnecting, resizingNode, dragStartPos, dragStartTransform, screenToCanvas, dragOffset])

  // Update connections when nodes change (throttled)
  useEffect(() => {
    if (draggedNode || resizingNode) {
      const timeoutId = setTimeout(updateConnections, 16) // ~60fps
      return () => clearTimeout(timeoutId)
    }
  }, [nodes, draggedNode, resizingNode, updateConnections])

  const handleCanvasMouseUp = useCallback((e: React.MouseEvent) => {
    setIsDraggingCanvas(false)

    if (draggingArrow) {
      const canvasPos = screenToCanvas(e.clientX, e.clientY)
      
      const targetNode = nodes.find(node => {
        return canvasPos.x >= node.x && canvasPos.x <= node.x + node.width &&
               canvasPos.y >= node.y && canvasPos.y <= node.y + node.height
      })

      if (targetNode) {
        setConnections(prev => prev.map(conn => {
          if (conn.id === draggingArrow.connectionId) {
            const connectionPoints = getConnectionPoints(targetNode)
            const targetPoint = draggingArrow.endpoint === 'from' 
              ? connectionPoints.find(p => p.id === 'right') || connectionPoints[1]
              : connectionPoints.find(p => p.id === 'left') || connectionPoints[3]
            
            if (draggingArrow.endpoint === 'from') {
              return { ...conn, from: targetNode.id, fromPoint: { x: targetPoint.x, y: targetPoint.y } }
            } else {
              return { ...conn, to: targetNode.id, toPoint: { x: targetPoint.x, y: targetPoint.y } }
            }
          }
          return conn
        }))
      } else {
        setConnections(prev => prev.filter(conn => conn.id !== draggingArrow.connectionId))
      }
      
      setDraggingArrow(null)
    }

    if (draggedTool && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect()
      const canvasX = e.clientX - rect.left
      const canvasY = e.clientY - rect.top
      
      if (canvasX >= 0 && canvasX <= rect.width && canvasY >= 0 && canvasY <= rect.height) {
        addNodeAtPosition(draggedTool, e.clientX, e.clientY)
      }
      
      setDraggedTool(null)
    }

    if (isConnecting && connectionStart && connectionEnd) {
      const endNode = nodes.find(node => {
        const endX = connectionEnd.x
        const endY = connectionEnd.y
        return endX >= node.x && endX <= node.x + node.width && 
               endY >= node.y && endY <= node.y + node.height
      })

      if (endNode && endNode.id !== connectionStart.nodeId) {
        const connectionPoints = getConnectionPoints(endNode)
        const leftPoint = connectionPoints.find(p => p.id === 'left') || connectionPoints[3]
        
        const newConnection: Connection = {
          id: Date.now().toString(),
          from: connectionStart.nodeId,
          to: endNode.id,
          fromPoint: connectionStart.point,
          toPoint: { x: leftPoint.x, y: leftPoint.y },
          label: '',
          color: '#6b7280',
          thickness: 2,
          style: 'solid',
          arrowType: 'arrow',
          curveIntensity: 0
        }
        setConnections(prev => [...prev, newConnection])
      }
    }

    setDraggedNode(null)
    setIsConnecting(false)
    setConnectionStart(null)
    setConnectionEnd(null)
    setResizingNode(null)
  }, [draggingArrow, draggedTool, isConnecting, connectionStart, connectionEnd, nodes, addNodeAtPosition, getConnectionPoints, screenToCanvas])

  const handleWheel = useCallback((e: React.WheelEvent) => {
    if (e.ctrlKey) {
      e.preventDefault()
      
      const rect = canvasRef.current?.getBoundingClientRect()
      if (!rect) return
      
      const mouseX = e.clientX - rect.left
      const mouseY = e.clientY - rect.top
      
      const scaleFactor = e.deltaY > 0 ? 0.9 : 1.1
      const newScale = Math.max(0.1, Math.min(3, canvasTransform.scale * scaleFactor))
      
      const newX = mouseX - (mouseX - canvasTransform.x) * (newScale / canvasTransform.scale)
      const newY = mouseY - (mouseY - canvasTransform.y) * (newScale / canvasTransform.scale)
      
      setCanvasTransform({
        x: newX,
        y: newY,
        scale: newScale
      })
    }
  }, [canvasTransform])

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      setSelectedNode(null)
      setSelectedConnection(null)
      setShowFloatingPanel(false)
      setContextMenu({ x: 0, y: 0, show: false, type: null })
    }
  }, [])

  const handleCanvasRightClick = useCallback((e: React.MouseEvent) => {
    e.preventDefault()
    if (e.target === canvasRef.current) {
      setContextMenu({ x: e.clientX, y: e.clientY, show: true, type: 'canvas' })
    }
  }, [])

  const handleDeleteKey = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Delete' || e.key === 'Backspace') {
      if (selectedNode) {
        setNodes(prev => prev.filter(node => node.id !== selectedNode.id))
        setConnections(prev => prev.filter(conn => 
          conn.from !== selectedNode.id && conn.to !== selectedNode.id
        ))
        setSelectedNode(null)
        setShowFloatingPanel(false)
      }
      if (selectedConnection) {
        setConnections(prev => prev.filter(conn => conn.id !== selectedConnection.id))
        setSelectedConnection(null)
        setShowFloatingPanel(false)
      }
    }
    if (e.key === 'Escape') {
      setSelectedNode(null)
      setSelectedConnection(null)
      setShowFloatingPanel(false)
      setContextMenu({ x: 0, y: 0, show: false, type: null })
    }
  }, [selectedNode, selectedConnection])

  const handleCopy = useCallback(() => {
    if (selectedNode) {
      const newNode = {
        ...selectedNode,
        id: Date.now().toString(),
        x: selectedNode.x + 20,
        y: selectedNode.y + 20
      }
      setNodes(prev => [...prev, newNode])
    }
  }, [selectedNode])

  useEffect(() => {
    document.addEventListener('keydown', handleDeleteKey)
    return () => document.removeEventListener('keydown', handleDeleteKey)
  }, [handleDeleteKey])

  useEffect(() => {
    const handleClickOutside = () => {
      setContextMenu({ x: 0, y: 0, show: false, type: null })
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  const handleSave = useCallback(() => {
    const flowData: Flow = {
      id: flow?.id || '',
      name: flowName,
      description: flow?.description || 'Flow description',
      nodes: nodes.length,
      lastModified: new Date().toISOString().split('T')[0]
    }
    onSave(flowData)
  }, [flow, flowName, nodes.length, onSave])

  const updateSelectedConnection = useCallback((updates: Partial<Connection>) => {
    if (selectedConnection) {
      setConnections(prev => prev.map(conn => 
        conn.id === selectedConnection.id 
          ? { ...conn, ...updates }
          : conn
      ))
      setSelectedConnection({ ...selectedConnection, ...updates })
    }
  }, [selectedConnection])

  const updateSelectedNode = useCallback((updates: Partial<FlowNode>) => {
    if (selectedNode) {
      setNodes(prev => prev.map(node => 
        node.id === selectedNode.id 
          ? { ...node, ...updates }
          : node
      ))
      setSelectedNode({ ...selectedNode, ...updates })
    }
  }, [selectedNode])

  const renderNode = useCallback((node: FlowNode) => {
    const isSelected = selectedNode?.id === node.id
    const isEditing = editingNode === node.id
    
    const commonProps = {
      style: {
        position: 'absolute' as const,
        left: node.x,
        top: node.y,
        width: node.width,
        height: node.height,
        backgroundColor: node.color,
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        userSelect: 'none' as const,
        fontSize: '13px',
        fontWeight: '500',
        border: isSelected ? '3px solid #3b82f6' : '2px solid rgba(255,255,255,0.3)',
        boxShadow: isSelected ? '0 0 0 1px #3b82f6, 0 4px 12px rgba(0,0,0,0.15)' : '0 2px 8px rgba(0,0,0,0.1)',
        zIndex: 10
      },
      onClick: (e: React.MouseEvent) => handleNodeClick(node, e),
      onDoubleClick: (e: React.MouseEvent) => handleNodeDoubleClick(node, e),
      onContextMenu: (e: React.MouseEvent) => handleNodeRightClick(node, e),
      onMouseDown: (e: React.MouseEvent) => !isEditing && handleNodeMouseDown(e, node)
    }

    const nodeContent = isEditing ? (
      <input
        type="text"
        value={editingText}
        onChange={(e) => setEditingText(e.target.value)}
        onBlur={handleTextEditSubmit}
        onKeyDown={(e) => e.key === 'Enter' && handleTextEditSubmit()}
        className="bg-transparent text-white text-center text-sm outline-none w-full font-medium"
        autoFocus
      />
    ) : (
      <span className="text-center px-2 break-words leading-tight">{node.label}</span>
    )

    let nodeElement
    switch (node.type) {
      case 'circle':
        nodeElement = (
          <div
            {...commonProps}
            style={{
              ...commonProps.style,
              borderRadius: '50%'
            }}
          >
            {nodeContent}
          </div>
        )
        break
      case 'diamond':
        nodeElement = (
          <div
            {...commonProps}
            style={{
              ...commonProps.style,
              borderRadius: '8px',
              transform: 'rotate(45deg)',
              transformOrigin: 'center'
            }}
          >
            <div style={{ transform: 'rotate(-45deg)', textAlign: 'center' }}>
              {nodeContent}
            </div>
          </div>
        )
        break
      default: // rectangle
        nodeElement = (
          <div
            {...commonProps}
            style={{
              ...commonProps.style,
              borderRadius: '12px'
            }}
          >
            {nodeContent}
          </div>
        )
    }

    return (
      <div key={node.id}>
        {nodeElement}
        
        {/* Connection points */}
        {isSelected && !isEditing && !isDraggingCanvas && getConnectionPoints(node).map(point => (
          <div
            key={`${node.id}-${point.id}`}
            className="absolute w-3 h-3 bg-gray-400 rounded-full cursor-pointer hover:bg-gray-500 border border-white shadow-sm"
            style={{
              left: point.x - 6,
              top: point.y - 6,
              zIndex: 20
            }}
            onMouseDown={(e) => handleConnectionStart(e, node.id, point)}
          />
        ))}
        
        {/* Resize handles */}
        {isSelected && !isEditing && !isDraggingCanvas && getResizeHandles(node).map(handle => (
          <div
            key={`${node.id}-${handle.id}`}
            className="absolute w-2 h-2 bg-blue-500 rounded-sm hover:bg-blue-600 border border-white shadow-sm"
            style={{
              left: handle.x - 4,
              top: handle.y - 4,
              zIndex: 20,
              cursor: handle.cursor
            }}
            onMouseDown={(e) => handleResizeStart(e, node.id, handle.id)}
          />
        ))}
      </div>
    )
  }, [selectedNode, editingNode, editingText, isDraggingCanvas, getConnectionPoints, getResizeHandles, handleNodeClick, handleNodeDoubleClick, handleNodeRightClick, handleNodeMouseDown, handleConnectionStart, handleResizeStart, handleTextEditSubmit])

  const renderFloatingPanel = () => {
    if (!showFloatingPanel) return null

    return (
      <div
        className="fixed bg-white border border-gray-200 rounded-lg shadow-lg p-3 z-40 min-w-48"
        style={{
          left: Math.min(floatingPanelPosition.x, window.innerWidth - 200),
          top: Math.min(floatingPanelPosition.y, window.innerHeight - 200),
        }}
      >
        {floatingPanelType === 'node' && selectedNode && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Palette className="w-4 h-4" />
              Node Properties
            </div>
            <div className="space-y-2">
              <div>
                <Label className="text-xs">Color</Label>
                <Input
                  type="color"
                  value={selectedNode.color}
                  onChange={(e) => updateSelectedNode({ color: e.target.value })}
                  className="w-full h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Label</Label>
                <Input
                  value={selectedNode.label}
                  onChange={(e) => updateSelectedNode({ label: e.target.value })}
                  className="text-xs"
                />
              </div>
            </div>
          </div>
        )}
        
        {floatingPanelType === 'connection' && selectedConnection && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Palette className="w-4 h-4" />
              Connection Properties
            </div>
            <div className="space-y-2">
              <div>
                <Label className="text-xs">Color</Label>
                <Input
                  type="color"
                  value={selectedConnection.color}
                  onChange={(e) => updateSelectedConnection({ color: e.target.value })}
                  className="w-full h-8"
                />
              </div>
              <div>
                <Label className="text-xs">Thickness</Label>
                <Input
                  type="range"
                  min="1"
                  max="10"
                  value={selectedConnection.thickness}
                  onChange={(e) => updateSelectedConnection({ thickness: parseInt(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <Label className="text-xs">Style</Label>
                <Select
                  value={selectedConnection.style}
                  onValueChange={(value: 'solid' | 'dashed' | 'dotted') => 
                    updateSelectedConnection({ style: value })
                  }
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="solid">Solid</SelectItem>
                    <SelectItem value="dashed">Dashed</SelectItem>
                    <SelectItem value="dotted">Dotted</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  const renderContextMenu = () => {
    if (!contextMenu.show) return null

    return (
      <div
        className="fixed bg-white border border-gray-200 rounded-lg shadow-lg py-1 z-50 min-w-32"
        style={{
          left: contextMenu.x,
          top: contextMenu.y,
        }}
      >
        {contextMenu.type === 'node' && (
          <>
            <button
              className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 flex items-center gap-2"
              onClick={() => {
                handleCopy()
                setContextMenu({ x: 0, y: 0, show: false, type: null })
              }}
            >
              <Copy className="w-3 h-3" />
              Copy
            </button>
            <button
              className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 flex items-center gap-2 text-red-600"
              onClick={() => {
                if (selectedNode) {
                  setNodes(prev => prev.filter(node => node.id !== selectedNode.id))
                  setConnections(prev => prev.filter(conn => 
                    conn.from !== selectedNode.id && conn.to !== selectedNode.id
                  ))
                  setSelectedNode(null)
                }
                setContextMenu({ x: 0, y: 0, show: false, type: null })
              }}
            >
              <Trash2 className="w-3 h-3" />
              Delete
            </button>
          </>
        )}
        
        {contextMenu.type === 'connection' && (
          <button
            className="w-full px-3 py-1 text-left text-sm hover:bg-gray-100 flex items-center gap-2 text-red-600"
            onClick={() => {
              if (selectedConnection) {
                setConnections(prev => prev.filter(conn => conn.id !== selectedConnection.id))
                setSelectedConnection(null)
              }
              setContextMenu({ x: 0, y: 0, show: false, type: null })
            }}
          >
            <Trash2 className="w-3 h-3" />
            Delete
          </button>
        )}
      </div>
    )
  }

  if (isFullScreen) {
    return (
      <div className="fixed inset-0 bg-gray-50 z-50">
        {/* Full-screen header */}
        <div className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack} className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Agent Detail
            </Button>
            <div className="text-lg font-medium text-gray-900">{flowName}</div>
            <span className="text-sm text-gray-500">Interactive workflow visualization</span>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm">
              <Search className="h-4 w-4" />
            </Button>
            <span className="text-sm text-gray-600">{Math.round(canvasTransform.scale * 100)}%</span>
            <Button variant="ghost" size="sm" onClick={centerFlow} title="Center View">
              <ZoomIn className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1 relative overflow-hidden" style={{ height: 'calc(100vh - 64px)' }}>
          <div
            ref={canvasRef}
            className="w-full h-full relative"
            style={{ 
              cursor: isDraggingCanvas ? 'grabbing' : 'grab',
              overflow: 'hidden'
            }}
            onMouseDown={handleCanvasMouseDown}
            onMouseMove={handleCanvasMouseMove}
            onMouseUp={handleCanvasMouseUp}
            onMouseLeave={handleCanvasMouseUp}
            onClick={handleCanvasClick}
            onContextMenu={handleCanvasRightClick}
            onWheel={handleWheel}
          >
            {/* Transformed content container */}
            <div
              style={{
                transform: `translate(${canvasTransform.x}px, ${canvasTransform.y}px) scale(${canvasTransform.scale})`,
                transformOrigin: '0 0',
                width: '100%',
                height: '100%',
                position: 'relative'
              }}
            >
              {/* Grid pattern */}
              <div 
                className="absolute inset-0 opacity-10"
                style={{
                  backgroundImage: `
                    linear-gradient(to right, #d1d5db 1px, transparent 1px),
                    linear-gradient(to bottom, #d1d5db 1px, transparent 1px)
                  `,
                  backgroundSize: '20px 20px',
                  width: '5000px',
                  height: '5000px',
                  left: '-1000px',
                  top: '-1000px'
                }}
              />
              
              {/* Render connections */}
              <svg 
                className="absolute inset-0 pointer-events-none" 
                style={{ 
                  zIndex: 1,
                  width: '5000px',
                  height: '5000px',
                  left: '-1000px',
                  top: '-1000px'
                }}
              >
                {renderedConnections}
              </svg>
              
              {/* Render connection line being drawn */}
              {isConnecting && connectionStart && connectionEnd && (
                <svg 
                  className="absolute inset-0 pointer-events-none" 
                  style={{ 
                    zIndex: 15,
                    width: '5000px',
                    height: '5000px',
                    left: '-1000px',
                    top: '-1000px'
                  }}
                >
                  <defs>
                    <marker
                      id="temp-arrow"
                      markerWidth="10"
                      markerHeight="7"
                      refX="9"
                      refY="3.5"
                      orient="auto"
                    >
                      <polygon
                        points="0 0, 10 3.5, 0 7"
                        fill="#3b82f6"
                      />
                    </marker>
                  </defs>
                  <line
                    x1={connectionStart.point.x}
                    y1={connectionStart.point.y}
                    x2={connectionEnd.x}
                    y2={connectionEnd.y}
                    stroke="#3b82f6"
                    strokeWidth="2"
                    markerEnd="url(#temp-arrow)"
                  />
                </svg>
              )}
              
              {/* Render nodes */}
              <div 
                className="absolute"
                style={{
                  left: '-1000px',
                  top: '-1000px',
                  width: '5000px',
                  height: '5000px'
                }}
              >
                {nodes.map(renderNode)}
              </div>
            </div>
          </div>

          {/* Bottom toolbar */}
          <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-30">
            <div className="flex items-center gap-1 bg-gray-900 rounded-lg p-2 shadow-lg">
              <button
                className="p-3 rounded-md text-white hover:bg-gray-700 transition-colors cursor-grab active:cursor-grabbing"
                onMouseDown={(e) => handleToolDragStart(e, 'circle')}
                title="Circle"
              >
                <Circle className="h-4 w-4" />
              </button>
              
              <button
                className="p-3 rounded-md text-white hover:bg-gray-700 transition-colors cursor-grab active:cursor-grabbing"
                onMouseDown={(e) => handleToolDragStart(e, 'rectangle')}
                title="Rectangle"
              >
                <Square className="h-4 w-4" />
              </button>
              
              <button
                className="p-3 rounded-md text-white hover:bg-gray-700 transition-colors cursor-grab active:cursor-grabbing"
                onMouseDown={(e) => handleToolDragStart(e, 'diamond')}
                title="Diamond"
              >
                <Diamond className="h-4 w-4" />
              </button>
              
              <div className="w-px h-6 bg-gray-600 mx-1" />
              
              <button
                className="p-3 rounded-md text-white hover:bg-gray-700 transition-colors"
                onClick={handleSave}
                title="Save"
              >
                <Save className="h-4 w-4" />
              </button>
              
              <button
                className="p-3 rounded-md text-white hover:bg-gray-700 transition-colors"
                onClick={centerFlow}
                title="Center View"
              >
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Instructions at bottom left */}
          <div className="absolute bottom-6 left-6 text-xs text-gray-500 space-y-1 z-30">
            <p>• Drag canvas to pan around</p>
            <p>• Ctrl + Mouse wheel to zoom</p>
            <p>• Click to select, double-click to edit text</p>
            <p>• Right-click for context menu</p>
            <p>• Drag grey dots to connect shapes</p>
            <p>• Drag blue squares to resize</p>
            <p>• Delete/Backspace to remove, Escape to deselect</p>
          </div>

          {/* Drag Preview */}
          {draggedTool && (
            <div
              className="fixed pointer-events-none z-50 flex items-center justify-center text-white opacity-70"
              style={{
                left: draggedToolPosition.x - 25,
                top: draggedToolPosition.y - 25,
                width: 50,
                height: 50,
                backgroundColor: draggedTool === 'circle' ? '#10b981' : draggedTool === 'diamond' ? '#f59e0b' : '#3b82f6',
                borderRadius: draggedTool === 'circle' ? '50%' : draggedTool === 'diamond' ? '8px' : '12px',
                transform: draggedTool === 'diamond' ? 'rotate(45deg)' : 'none',
              }}
            >
              <div
                style={{
                  transform: draggedTool === 'diamond' ? 'rotate(-45deg)' : 'none',
                  fontSize: '8px',
                  fontWeight: '600'
                }}
              >
                {draggedTool === 'rectangle' ? 'RECT' : draggedTool === 'circle' ? 'CIRC' : 'DIAM'}
              </div>
            </div>
          )}

          {/* Floating Panel */}
          {renderFloatingPanel()}

          {/* Context Menu */}
          {renderContextMenu()}
        </div>
      </div>
    )
  }

  // Return normal non-full-screen version
  return (
    <div className="h-full flex flex-col">
      <div className="p-6 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
            <Input
              value={flowName}
              onChange={(e) => setFlowName(e.target.value)}
              className="text-lg border-none p-0 h-auto bg-transparent"
              placeholder="Flow name"
            />
          </div>
        </div>
      </div>

      <div className="flex-1 relative overflow-hidden bg-gray-50">
        <div
          ref={canvasRef}
          className="w-full h-full relative"
          style={{ 
            cursor: isDraggingCanvas ? 'grabbing' : 'grab',
            overflow: 'hidden'
          }}
          onMouseDown={handleCanvasMouseDown}
          onMouseMove={handleCanvasMouseMove}
          onMouseUp={handleCanvasMouseUp}
          onMouseLeave={handleCanvasMouseUp}
          onClick={handleCanvasClick}
          onContextMenu={handleCanvasRightClick}
          onWheel={handleWheel}
        >
          <div
            style={{
              transform: `translate(${canvasTransform.x}px, ${canvasTransform.y}px) scale(${canvasTransform.scale})`,
              transformOrigin: '0 0',
              width: '100%',
              height: '100%',
              position: 'relative'
            }}
          >
            <svg className="absolute inset-0 pointer-events-none">
              {renderedConnections}
            </svg>
            {nodes.map(renderNode)}
          </div>
          {renderFloatingPanel()}
          {renderContextMenu()}
        </div>
      </div>
    </div>
  )
}