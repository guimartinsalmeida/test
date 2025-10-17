'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from './ui/button'
import { Input } from './ui/input'
import { Label } from './ui/label'
import { Badge } from './ui/badge'
import { Card } from './ui/card'
import { 
  X, 
  Plus, 
  Check,
  ChevronDown,
  Search
} from 'lucide-react'

interface MultiSelectBadgeProps {
  label: string
  placeholder?: string
  selectedItems: string[]
  predefinedOptions: string[]
  onItemsChange: (items: string[]) => void
  icon?: React.ComponentType<{ className?: string }>
  badgeVariant?: 'default' | 'secondary' | 'outline' | 'destructive'
  badgeClassName?: string
  allowCustom?: boolean
  maxItems?: number
}

export function MultiSelectBadge({
  label,
  placeholder = "Buscar o agregar...",
  selectedItems,
  predefinedOptions,
  onItemsChange,
  icon: Icon,
  badgeVariant = 'secondary',
  badgeClassName = '',
  allowCustom = true,
  maxItems
}: MultiSelectBadgeProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [inputValue, setInputValue] = useState('')
  const dropdownRef = useRef<HTMLDivElement>(null)

  // Cerrar dropdown al hacer clic fuera
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setSearchTerm('')
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Filtrar opciones disponibles
  const availableOptions = predefinedOptions.filter(option => 
    !selectedItems.includes(option) &&
    option.toLowerCase().includes(searchTerm.toLowerCase())
  )

  // Verificar si se puede agregar una opción personalizada
  const canAddCustom = allowCustom && 
    searchTerm.trim() !== '' && 
    !predefinedOptions.some(option => option.toLowerCase() === searchTerm.toLowerCase()) &&
    !selectedItems.some(item => item.toLowerCase() === searchTerm.toLowerCase()) &&
    (!maxItems || selectedItems.length < maxItems)

  const handleSelectOption = (option: string) => {
    if (!selectedItems.includes(option) && (!maxItems || selectedItems.length < maxItems)) {
      onItemsChange([...selectedItems, option])
    }
    setSearchTerm('')
    setInputValue('')
  }

  const handleAddCustom = () => {
    const trimmedTerm = searchTerm.trim()
    if (canAddCustom) {
      handleSelectOption(trimmedTerm)
    }
  }

  const handleRemoveItem = (itemToRemove: string) => {
    onItemsChange(selectedItems.filter(item => item !== itemToRemove))
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && canAddCustom) {
      e.preventDefault()
      handleAddCustom()
    } else if (e.key === 'Escape') {
      setIsOpen(false)
      setSearchTerm('')
    }
  }

  const handleInputFocus = () => {
    setIsOpen(true)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setSearchTerm(value)
    setInputValue(value)
    setIsOpen(true)
  }

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">{label}</Label>
      
      {/* Selected Items as Badges */}
      {selectedItems.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedItems.map((item, index) => (
            <Badge 
              key={index} 
              variant={badgeVariant}
              className={`pr-1 ${badgeClassName}`}
            >
              {Icon && <Icon className="h-3 w-3 mr-1" />}
              <span className="mr-1">{item}</span>
              <Button
                variant="ghost"
                size="sm"
                className="h-4 w-4 p-0 hover:bg-transparent"
                onClick={() => handleRemoveItem(item)}
              >
                <X className="h-3 w-3" />
              </Button>
            </Badge>
          ))}
        </div>
      )}

      {/* Input and Dropdown */}
      <div className="relative" ref={dropdownRef}>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={inputValue}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            className="pl-10 pr-10"
            disabled={maxItems ? selectedItems.length >= maxItems : false}
          />
          <Button
            variant="ghost"
            size="sm"
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
            onClick={() => setIsOpen(!isOpen)}
          >
            <ChevronDown className={`h-4 w-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
          </Button>
        </div>

        {/* Dropdown */}
        {isOpen && (
          <Card className="absolute top-full left-0 right-0 mt-1 z-50 max-h-60 overflow-y-auto">
            <div className="p-2 space-y-1">
              {/* Opciones predefinidas filtradas */}
              {availableOptions.map((option, index) => (
                <Button
                  key={index}
                  variant="ghost"
                  className="w-full justify-start text-left h-auto py-2 px-3"
                  onClick={() => handleSelectOption(option)}
                >
                  <Check className="h-4 w-4 mr-2 opacity-0" />
                  <span>{option}</span>
                </Button>
              ))}

              {/* Opción para agregar personalizada */}
              {canAddCustom && (
                <>
                  {availableOptions.length > 0 && (
                    <div className="border-t border-border my-1" />
                  )}
                  <Button
                    variant="ghost"
                    className="w-full justify-start text-left h-auto py-2 px-3 text-primary-600"
                    onClick={handleAddCustom}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    <span>Agregar "{searchTerm}"</span>
                  </Button>
                </>
              )}

              {/* Estado vacío */}
              {availableOptions.length === 0 && !canAddCustom && searchTerm && (
                <div className="py-4 text-center text-sm text-muted-foreground">
                  No se encontraron resultados
                </div>
              )}

              {/* Límite alcanzado */}
              {maxItems && selectedItems.length >= maxItems && (
                <div className="py-2 text-center text-sm text-muted-foreground">
                  Máximo {maxItems} elementos permitidos
                </div>
              )}
            </div>
          </Card>
        )}
      </div>

      {/* Contador y límite */}
      {maxItems && (
        <div className="text-xs text-muted-foreground">
          {selectedItems.length} de {maxItems} elementos
        </div>
      )}
    </div>
  )
}