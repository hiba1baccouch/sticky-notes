/**
 * Drawing Canvas Component
 * Allows users to draw/paint custom note backgrounds
 */

import React, { useRef, useState, useCallback, useEffect } from 'react';
import { cn } from '../utils/helpers';
import {
    Pencil,
    Eraser,
    Trash2,
    Download,
    Check,
    X,
    Palette,
    Minus,
    Plus,
} from 'lucide-react';

export interface DrawingCanvasProps {
    width: number;
    height: number;
    initialImage?: string; // Base64 encoded image
    onSave: (imageData: string) => void;
    onCancel: () => void;
}

const BRUSH_COLORS = [
    '#000000', '#FFFFFF', '#EF4444', '#F97316', '#EAB308',
    '#22C55E', '#3B82F6', '#8B5CF6', '#EC4899', '#6B7280',
];

export function DrawingCanvas({
    width,
    height,
    initialImage,
    onSave,
    onCancel,
}: DrawingCanvasProps) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [tool, setTool] = useState<'brush' | 'eraser'>('brush');
    const [brushColor, setBrushColor] = useState('#000000');
    const [brushSize, setBrushSize] = useState(5);
    const [showColorPicker, setShowColorPicker] = useState(false);

    // Initialize canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Set canvas size
        canvas.width = width;
        canvas.height = height;

        // Fill with white background or load initial image
        if (initialImage) {
            const img = new Image();
            img.onload = () => {
                ctx.drawImage(img, 0, 0, width, height);
            };
            img.src = initialImage;
        } else {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
        }
    }, [width, height, initialImage]);

    // Get canvas coordinates from mouse/touch event
    const getCoordinates = useCallback((e: React.MouseEvent | React.TouchEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };

        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        if ('touches' in e) {
            return {
                x: (e.touches[0].clientX - rect.left) * scaleX,
                y: (e.touches[0].clientY - rect.top) * scaleY,
            };
        }

        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY,
        };
    }, []);

    // Start drawing
    const startDrawing = useCallback((e: React.MouseEvent | React.TouchEvent) => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!ctx) return;

        setIsDrawing(true);
        const { x, y } = getCoordinates(e);

        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = brushSize;

        if (tool === 'eraser') {
            ctx.strokeStyle = '#FFFFFF';
        } else {
            ctx.strokeStyle = brushColor;
        }
    }, [getCoordinates, brushSize, brushColor, tool]);

    // Draw
    const draw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
        if (!isDrawing) return;

        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!ctx) return;

        const { x, y } = getCoordinates(e);
        ctx.lineTo(x, y);
        ctx.stroke();
    }, [isDrawing, getCoordinates]);

    // Stop drawing
    const stopDrawing = useCallback(() => {
        setIsDrawing(false);
    }, []);

    // Clear canvas
    const clearCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!ctx) return;

        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas!.width, canvas!.height);
    }, []);

    // Save as base64
    const handleSave = useCallback(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const imageData = canvas.toDataURL('image/png');
        onSave(imageData);
    }, [onSave]);

    return (
        <div className="flex flex-col bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden">
            {/* Toolbar */}
            <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-2">
                    {/* Tool Selection */}
                    <div className="flex bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
                        <button
                            onClick={() => setTool('brush')}
                            className={cn(
                                'p-2 rounded-md transition-colors',
                                tool === 'brush'
                                    ? 'bg-white dark:bg-gray-700 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                            )}
                            title="Brush"
                        >
                            <Pencil className="w-4 h-4" />
                        </button>
                        <button
                            onClick={() => setTool('eraser')}
                            className={cn(
                                'p-2 rounded-md transition-colors',
                                tool === 'eraser'
                                    ? 'bg-white dark:bg-gray-700 shadow-sm'
                                    : 'text-gray-500 hover:text-gray-700'
                            )}
                            title="Eraser"
                        >
                            <Eraser className="w-4 h-4" />
                        </button>
                    </div>

                    {/* Color Picker */}
                    <div className="relative">
                        <button
                            onClick={() => setShowColorPicker(!showColorPicker)}
                            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                            title="Color"
                        >
                            <div
                                className="w-5 h-5 rounded-full border-2 border-gray-300"
                                style={{ backgroundColor: brushColor }}
                            />
                        </button>

                        {showColorPicker && (
                            <div className="absolute top-full left-0 mt-2 p-2 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 grid grid-cols-5 gap-1 z-10">
                                {BRUSH_COLORS.map((color) => (
                                    <button
                                        key={color}
                                        onClick={() => {
                                            setBrushColor(color);
                                            setShowColorPicker(false);
                                        }}
                                        className={cn(
                                            'w-6 h-6 rounded-full border-2 transition-transform hover:scale-110',
                                            brushColor === color
                                                ? 'border-indigo-500 ring-2 ring-indigo-200'
                                                : 'border-gray-300'
                                        )}
                                        style={{ backgroundColor: color }}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Brush Size */}
                    <div className="flex items-center gap-1 px-2">
                        <button
                            onClick={() => setBrushSize(Math.max(1, brushSize - 2))}
                            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <Minus className="w-4 h-4 text-gray-500" />
                        </button>
                        <div className="w-8 text-center text-sm text-gray-600 dark:text-gray-400">
                            {brushSize}
                        </div>
                        <button
                            onClick={() => setBrushSize(Math.min(50, brushSize + 2))}
                            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <Plus className="w-4 h-4 text-gray-500" />
                        </button>
                    </div>

                    {/* Clear */}
                    <button
                        onClick={clearCanvas}
                        className="p-2 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
                        title="Clear canvas"
                    >
                        <Trash2 className="w-4 h-4 text-red-500" />
                    </button>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                    <button
                        onClick={onCancel}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400 transition-colors"
                    >
                        <X className="w-4 h-4" />
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-indigo-500 text-white hover:bg-indigo-600 transition-colors"
                    >
                        <Check className="w-4 h-4" />
                        Apply
                    </button>
                </div>
            </div>

            {/* Canvas */}
            <div className="p-4 bg-gray-100 dark:bg-gray-800">
                <canvas
                    ref={canvasRef}
                    className={cn(
                        'rounded-lg shadow-inner cursor-crosshair',
                        'touch-none'
                    )}
                    style={{ width: '100%', height: 'auto', aspectRatio: `${width}/${height}` }}
                    onMouseDown={startDrawing}
                    onMouseMove={draw}
                    onMouseUp={stopDrawing}
                    onMouseLeave={stopDrawing}
                    onTouchStart={startDrawing}
                    onTouchMove={draw}
                    onTouchEnd={stopDrawing}
                />
            </div>
        </div>
    );
}

export default DrawingCanvas;
