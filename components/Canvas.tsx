import React, { useRef, useEffect, useState, forwardRef, useImperativeHandle, useCallback } from 'react';
import { Tool, Nozzle, BrushTexture } from '../types';
import { SPRAY_DENSITY, SPRAY_DOT_SIZE, DRIP_COUNT, DRIP_MAX_LENGTH, DRIP_MIN_LENGTH } from '../constants';

interface CanvasProps {
  tool: Tool;
  nozzle: Nozzle;
  color: string;
  brushSize: number;
  brushTexture: BrushTexture;
  backgroundImageUrl: string | null;
  showShadows: boolean;
  onColorPicked: (color: string) => void;
}

export interface CanvasHandle {
  clearCanvas: () => void;
  undo: () => void;
  resetView: () => void;
  getCanvases: () => {
    drawing: HTMLCanvasElement | null;
    background: HTMLCanvasElement | null;
  };
}

// --- HELPERS ---
const rgbaStringToArray = (rgbaString: string): number[] => {
    return rgbaString.substring(5, rgbaString.length - 1).replace(/ /g, '').split(',').map(Number);
};

const colorsMatch = (c1: Uint8ClampedArray | number[], c2: Uint8ClampedArray | number[], index: number, tolerance = 30): boolean => {
    const r1 = c1[index];
    const g1 = c1[index + 1];
    const b1 = c1[index + 2];
    const a1 = c1[index + 3];

    const r2 = c2[0];
    const g2 = c2[1];
    const b2 = c2[2];
    const a2 = c2[3];
    
    // If both are transparent, they match
    if (a1 < tolerance && a2 < tolerance) return true;

    const dr = r1 - r2;
    const dg = g1 - g2;
    const db = b1 - b2;
    const da = a1 - a2;

    return dr * dr + dg * dg + db * db + da * da < tolerance * tolerance;
};


export const Canvas = forwardRef<CanvasHandle, CanvasProps>(
  ({ tool, nozzle, color, brushSize, backgroundImageUrl, showShadows, brushTexture, onColorPicked }, ref) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const contextRef = useRef<CanvasRenderingContext2D | null>(null);
    const backgroundCanvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    
    const [isDrawing, setIsDrawing] = useState(false);
    const lastPoint = useRef<{ x: number; y: number } | null>(null);
    const history = useRef<ImageData[]>([]);
    
    const [transform, setTransform] = useState({ scale: 1, offset: { x: 0, y: 0 } });
    const [isPanning, setIsPanning] = useState(false);
    const [isSpacePressed, setIsSpacePressed] = useState(false);
    const panStart = useRef({ x: 0, y: 0 });

    const monochromeTextures = useRef<Partial<Record<BrushTexture, HTMLCanvasElement>>>({});
    const [activePattern, setActivePattern] = useState<CanvasPattern | string | null>(null);
    const [context, setContext] = useState<CanvasRenderingContext2D | null>(null);

    const resizeCanvas = useCallback(() => {
        const canvas = canvasRef.current;
        const bgCanvas = backgroundCanvasRef.current;
        const container = containerRef.current;
        if (canvas && bgCanvas && container) {
            const { width, height } = container.getBoundingClientRect();
            canvas.width = width;
            canvas.height = height;
            bgCanvas.width = width;
            bgCanvas.height = height;

            if (contextRef.current) {
                contextRef.current.lineCap = 'round';
                contextRef.current.lineJoin = 'round';
            }
            drawBackgroundImage(); 
        }
    }, []);

    const drawBackgroundImage = useCallback(() => {
        const bgCanvas = backgroundCanvasRef.current;
        if (!bgCanvas) return;
        const ctx = bgCanvas.getContext('2d');
        if (!ctx) return;

        ctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
        
        if (backgroundImageUrl) {
            const img = new Image();
            img.crossOrigin = "anonymous";
            img.src = backgroundImageUrl;
            img.onload = () => {
                const canvasAspect = bgCanvas.width / bgCanvas.height;
                const imgAspect = img.width / img.height;
                let sx, sy, sWidth, sHeight;

                if (imgAspect > canvasAspect) {
                    sHeight = img.height;
                    sWidth = img.height * canvasAspect;
                    sx = (img.width - sWidth) / 2;
                    sy = 0;
                } else {
                    sWidth = img.width;
                    sHeight = img.width / canvasAspect;
                    sx = 0;
                    sy = (img.height - sHeight) / 2;
                }
                ctx.drawImage(img, sx, sy, sWidth, sHeight, 0, 0, bgCanvas.width, bgCanvas.height);
            };
        } else {
             ctx.fillStyle = '#111827';
             ctx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
        }

    }, [backgroundImageUrl]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                e.preventDefault();
                setIsSpacePressed(true);
            }
        };
        const handleKeyUp = (e: KeyboardEvent) => {
            if (e.code === 'Space') {
                e.preventDefault();
                setIsSpacePressed(false);
                setIsPanning(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, []);

    // Generate monochrome textures once
    useEffect(() => {
        // Noise texture
        const noiseCanvas = document.createElement('canvas');
        noiseCanvas.width = 100; noiseCanvas.height = 100;
        const noiseCtx = noiseCanvas.getContext('2d');
        if (noiseCtx) {
            const imageData = noiseCtx.createImageData(100, 100);
            for (let i = 0; i < imageData.data.length; i += 4) {
                imageData.data[i+3] = Math.random() * 85; // Increased alpha
            }
            noiseCtx.putImageData(imageData, 0, 0);
            monochromeTextures.current.noise = noiseCanvas;
        }

        // Grunge texture
        const grungeCanvas = document.createElement('canvas');
        grungeCanvas.width = 150; grungeCanvas.height = 150;
        const grungeCtx = grungeCanvas.getContext('2d');
        if (grungeCtx) {
            for (let i = 0; i < 70; i++) { // Increased iterations
                grungeCtx.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.4 + 0.1})`; // Increased alpha
                grungeCtx.beginPath();
                grungeCtx.arc(Math.random() * 150, Math.random() * 150, Math.random() * 25, 0, Math.PI * 2);
                grungeCtx.fill();
            }
            monochromeTextures.current.grunge = grungeCanvas;
        }
        
        // Splatter texture
        const splatterCanvas = document.createElement('canvas');
        splatterCanvas.width = 100; splatterCanvas.height = 100;
        const splatterCtx = splatterCanvas.getContext('2d');
        if(splatterCtx){
            for (let i = 0; i < 25; i++) {
                splatterCtx.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.6 + 0.2})`;
                splatterCtx.beginPath();
                splatterCtx.arc(Math.random() * 100, Math.random() * 100, Math.random() * 2 + 1, 0, Math.PI * 2);
                splatterCtx.fill();
            }
            monochromeTextures.current.splatter = splatterCanvas;
        }
    }, []);

    // Create colored pattern when color or texture changes
    useEffect(() => {
        if (!context) return;
        const textureCanvas = monochromeTextures.current[brushTexture];

        if (brushTexture === 'none' || !textureCanvas) {
            setActivePattern(color);
            return;
        }

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = textureCanvas.width;
        tempCanvas.height = textureCanvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        if (!tempCtx) return;

        tempCtx.fillStyle = color;
        tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);
        tempCtx.globalCompositeOperation = 'destination-in';
        tempCtx.drawImage(textureCanvas, 0, 0);
        
        const newPattern = context.createPattern(tempCanvas, 'repeat');
        setActivePattern(newPattern);

    }, [color, brushTexture, context]);

    useEffect(() => {
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);
      return () => window.removeEventListener('resize', resizeCanvas);
    }, [resizeCanvas]);

    useEffect(() => {
      drawBackgroundImage();
    }, [backgroundImageUrl, drawBackgroundImage]);
    
    useEffect(() => {
      const canvas = canvasRef.current;
      if (canvas) {
        const context = canvas.getContext('2d');
        if (context) {
          context.lineCap = 'round';
          context.lineJoin = 'round';
          contextRef.current = context;
          setContext(context);
        }
      }
    }, []);

    const floodFill = (startX: number, startY: number) => {
        const ctx = contextRef.current;
        const canvas = canvasRef.current;
        if (!ctx || !canvas || !activePattern) return;

        const { width, height } = canvas;
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;

        const startIdx = (startY * width + startX) * 4;
        const targetColor = [data[startIdx], data[startIdx+1], data[startIdx+2], data[startIdx+3]];
        
        const parsedFillColor = rgbaStringToArray(color);
        const fillColorRgba = [parsedFillColor[0], parsedFillColor[1], parsedFillColor[2], Math.round(parsedFillColor[3] * 255)];

        if (colorsMatch(data, fillColorRgba, startIdx, 10)) return; // Don't fill if starting on the same color

        const maskCanvas = document.createElement('canvas');
        maskCanvas.width = width;
        maskCanvas.height = height;
        const maskCtx = maskCanvas.getContext('2d');
        if (!maskCtx) return;
        const maskImageData = maskCtx.createImageData(width, height);
        const maskData = maskImageData.data;

        const queue: [number, number][] = [[startX, startY]];
        const visited = new Uint8Array(width * height);
        visited[startY * width + startX] = 1;

        while (queue.length > 0) {
            const [x, y] = queue.shift()!;
            
            const idx = (y * width + x) * 4;

            if (colorsMatch(data, targetColor, idx)) {
                maskData[idx] = 255;
                maskData[idx + 1] = 255;
                maskData[idx + 2] = 255;
                maskData[idx + 3] = 255;

                const neighbors: [number, number][] = [ [x+1, y], [x-1, y], [x, y+1], [x, y-1] ];
                for (const [nx, ny] of neighbors) {
                    if (nx >= 0 && nx < width && ny >= 0 && ny < height && !visited[ny * width + nx]) {
                        visited[ny * width + nx] = 1;
                        queue.push([nx, ny]);
                    }
                }
            }
        }
        
        maskCtx.putImageData(maskImageData, 0, 0);

        ctx.save();
        ctx.globalCompositeOperation = 'source-over';
        ctx.drawImage(maskCanvas, 0, 0);
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = activePattern;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
    };

    useImperativeHandle(ref, () => ({
      clearCanvas() {
        const canvas = canvasRef.current;
        const context = contextRef.current;
        if (canvas && context) {
          context.clearRect(0, 0, canvas.width, canvas.height);
          history.current = [];
        }
      },
      undo() {
        const context = contextRef.current;
        if (context && history.current.length > 0) {
            const lastState = history.current.pop();
            if (lastState) {
                context.putImageData(lastState, 0, 0);
            }
        }
      },
      resetView() {
        setTransform({ scale: 1, offset: { x: 0, y: 0 } });
      },
      getCanvases() {
        return {
          drawing: canvasRef.current,
          background: backgroundCanvasRef.current,
        };
      },
    }));

    const saveState = () => {
        const canvas = canvasRef.current;
        const context = contextRef.current;
        if (!canvas || !context) return;
        if (history.current.length > 30) {
            history.current.shift(); // Limit history size
        }
        history.current.push(context.getImageData(0, 0, canvas.width, canvas.height));
    };
    
    const getCoords = (e: React.MouseEvent): { x: number; y: number } => {
        const container = containerRef.current;
        if (!container) return { x: 0, y: 0 };
        const rect = container.getBoundingClientRect();
        const x = (e.clientX - rect.left - transform.offset.x) / transform.scale;
        const y = (e.clientY - rect.top - transform.offset.y) / transform.scale;
        return { x, y };
    };


    const startDrawing = (e: React.MouseEvent) => {
      if (isSpacePressed) {
          setIsPanning(true);
          panStart.current = { x: e.clientX - transform.offset.x, y: e.clientY - transform.offset.y };
          return;
      }
      
      const context = contextRef.current;
      if (!context || !activePattern) return;
      
      if (tool === 'picker') {
          const { x, y } = getCoords(e);
          const intX = Math.round(x);
          const intY = Math.round(y);
  
          const drawingCtx = contextRef.current;
          const bgCtx = backgroundCanvasRef.current?.getContext('2d');
  
          if (!drawingCtx || !bgCtx) return;
  
          const drawingPixel = drawingCtx.getImageData(intX, intY, 1, 1).data;
          let r, g, b;
  
          if (drawingPixel[3] > 128) { // If drawing is not transparent
              r = drawingPixel[0];
              g = drawingPixel[1];
              b = drawingPixel[2];
          } else {
              const bgPixel = bgCtx.getImageData(intX, intY, 1, 1).data;
              r = bgPixel[0];
              g = bgPixel[1];
              b = bgPixel[2];
          }
          
          const componentToHex = (c: number) => c.toString(16).padStart(2, '0');
          const pickedHex = `#${componentToHex(r)}${componentToHex(g)}${componentToHex(b)}`;
          
          onColorPicked(pickedHex);
          return;
      }
      
      saveState();

      if (tool === 'fill') {
        const { x, y } = getCoords(e);
        floodFill(Math.round(x), Math.round(y));
        return;
      }

      const { x, y } = getCoords(e);
      setIsDrawing(true);
      lastPoint.current = { x, y };

      if (tool === 'spray') {
        drawSpray(x, y);
      } else if (tool === 'drips') {
        context.fillStyle = activePattern;
        context.beginPath();
        context.arc(x, y, brushSize / 6, 0, Math.PI * 2);
        context.fill();
      } else if (tool === 'roller') {
        drawRoller(x, y); // Initial dab for the roller
      }
    };

    const stopDrawing = () => {
      setIsDrawing(false);
      setIsPanning(false);
      lastPoint.current = null;
      if(contextRef.current) contextRef.current.beginPath();
    };
    
    const handleMouseMove = (e: React.MouseEvent) => {
        if (isPanning) {
            const newOffsetX = e.clientX - panStart.current.x;
            const newOffsetY = e.clientY - panStart.current.y;
            setTransform(prev => ({ ...prev, offset: { x: newOffsetX, y: newOffsetY } }));
            return;
        }
        if (!isDrawing) return;
        draw(e);
    };
    
    const handleWheel = (e: React.WheelEvent) => {
        e.preventDefault();
        const scaleAmount = -e.deltaY * 0.001;
        const newScale = Math.max(0.1, Math.min(10, transform.scale + scaleAmount));
        
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const newOffsetX = mouseX - (mouseX - transform.offset.x) * (newScale / transform.scale);
        const newOffsetY = mouseY - (mouseY - transform.offset.y) * (newScale / transform.scale);
        
        setTransform({ scale: newScale, offset: { x: newOffsetX, y: newOffsetY } });
    };

    const drawSpray = (x: number, y: number) => {
        const context = contextRef.current;
        if (!context || !activePattern) return;
        context.fillStyle = activePattern;
        
        let radius = brushSize / 2;
        let density = SPRAY_DENSITY;
        let hasSplatter = false;
    
        switch (nozzle) {
            case 'fat':
                radius = brushSize * 0.8;
                density = SPRAY_DENSITY * 1.2;
                break;
            case 'thin':
                radius = brushSize / 5;
                density = SPRAY_DENSITY * 0.7;
                break;
            case 'splatter':
                hasSplatter = true;
                break;
        }
        
        const baseAlpha = parseFloat(color.split(',')[3] || '1)');
    
        for (let i = 0; i < density; i++) {
            const angle = Math.random() * 2 * Math.PI;
            const distance = (Math.random() + Math.random() + Math.random()) / 3 * radius;
            const offsetX = distance * Math.cos(angle);
            const offsetY = distance * Math.sin(angle);
            context.globalAlpha = Math.random() * 0.2 + 0.05;
            context.fillRect(x + offsetX, y + offsetY, SPRAY_DOT_SIZE, SPRAY_DOT_SIZE);
            
            if (hasSplatter && Math.random() < 0.05) {
                const splatterSize = Math.random() * 4 + 2;
                const splatterAngle = Math.random() * 2 * Math.PI;
                const splatterDist = Math.random() * radius * 2;
                const splatterOffsetX = splatterDist * Math.cos(splatterAngle);
                const splatterOffsetY = splatterDist * Math.sin(splatterAngle);
                context.globalAlpha = Math.random() * 0.5 + 0.3;
                context.fillRect(x + splatterOffsetX, y + splatterOffsetY, splatterSize, splatterSize);
            }
        }
        context.globalAlpha = baseAlpha;
    };

    const drawMarker = (x: number, y: number) => {
        const context = contextRef.current;
        if (!context || !lastPoint.current || !activePattern) return;
        
        context.beginPath();
        context.moveTo(lastPoint.current.x, lastPoint.current.y);
        context.lineTo(x, y);

        if (tool === 'eraser') {
            context.globalCompositeOperation = 'destination-out';
            context.strokeStyle = 'rgba(0,0,0,1)';
        } else {
            context.globalCompositeOperation = 'source-over';
            context.strokeStyle = activePattern;
        }

        const distance = Math.hypot(x - lastPoint.current.x, y - lastPoint.current.y);
        const speed = distance * 0.7;
        const minWidth = brushSize * 0.3;
        const maxWidth = brushSize;
        context.lineWidth = Math.max(maxWidth - speed, minWidth);
        context.stroke();
        
        lastPoint.current = { x, y };
    };
    
    const drawRoller = (x: number, y: number) => {
        const context = contextRef.current;
        if (!context || !lastPoint.current || !activePattern) return;

        context.globalCompositeOperation = 'source-over';
        
        const dist = Math.hypot(x - lastPoint.current.x, y - lastPoint.current.y);
        const angle = Math.atan2(y - lastPoint.current.y, x - lastPoint.current.x);
        
        for (let i = 0; i < dist; i+=2) {
            const currentX = lastPoint.current.x + Math.cos(angle) * i;
            const currentY = lastPoint.current.y + Math.sin(angle) * i;
            
            // Main stroke
            context.fillStyle = activePattern;
            context.globalAlpha = 0.8 + Math.random() * 0.2; // slight alpha variation
            context.fillRect(currentX - brushSize/2, currentY - brushSize/2, brushSize, brushSize);

            // Edge texture
            context.globalAlpha = 0.2 + Math.random() * 0.2;
            const edgeOffset1 = (brushSize/2) * (0.8 + Math.random() * 0.2);
            const edgeOffset2 = (brushSize/2) * (0.8 + Math.random() * 0.2);
            context.fillRect(currentX - edgeOffset1, currentY - edgeOffset1, brushSize * (Math.random() * 0.1 + 0.9), brushSize * (Math.random() * 0.1 + 0.9));
            context.fillRect(currentX - edgeOffset2, currentY - edgeOffset2, brushSize * (Math.random() * 0.1 + 0.9), brushSize * (Math.random() * 0.1 + 0.9));
        }
        
        context.globalAlpha = 1;
        lastPoint.current = { x, y };
    }


    const drawDrips = (x: number, y: number) => {
        const context = contextRef.current;
        if (!context || !lastPoint.current || !activePattern) return;
        
        context.globalCompositeOperation = 'source-over';
        context.strokeStyle = activePattern;
        context.lineWidth = brushSize / 3;
        context.beginPath();
        context.moveTo(lastPoint.current.x, lastPoint.current.y);
        context.lineTo(x, y);
        context.stroke();
    
        for (let i = 0; i < DRIP_COUNT; i++) {
            if (Math.random() > 0.7) {
                const dripX = x + (Math.random() - 0.5) * brushSize;
                const dripLength = DRIP_MIN_LENGTH + Math.random() * (DRIP_MAX_LENGTH - DRIP_MIN_LENGTH);
                const dripWidth = Math.random() * (brushSize / 10) + 1;
                
                context.lineWidth = dripWidth;
                context.beginPath();
                context.moveTo(dripX, y);
                context.lineTo(dripX, y + dripLength);
                context.stroke();
            }
        }
        lastPoint.current = { x, y };
    };

    const draw = (e: React.MouseEvent) => {
      if (!isDrawing || !contextRef.current) return;
      const { x, y } = getCoords(e);

      switch(tool) {
        case 'spray':
            drawSpray(x, y);
            break;
        case 'marker':
        case 'eraser':
            drawMarker(x, y);
            break;
        case 'roller':
            drawRoller(x, y);
            break;
        case 'drips':
            drawDrips(x, y);
            break;
        case 'fill':
        case 'picker':
            // single click actions, handled in startDrawing
            break;
      }
    };
    
    const getCursor = () => {
        if (isSpacePressed && isPanning) return 'grabbing';
        if (isSpacePressed) return 'grab';
        if (tool === 'fill') return 'url(\'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" style="transform: rotate(45deg);"><path d="M12.4,2.52,4.4,12.06a4.07,4.07,0,0,0-.4,2.15l.6,4.35a2,2,0,0,0,2,1.75H17.4a2,2,0,0,0,2-1.75l.6-4.35a4.07,4.07,0,0,0-.4-2.15L12.4,2.52Z" fill="white" stroke="black" stroke-width="1.5"/></svg>\') 8 16, auto';
        if (tool === 'picker') return 'url(\'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="white" stroke="black" stroke-width="1.5"><path d="M12.02,3.13a2.4,2.4,0,0,0-3.4,0L3.8,7.94a2.4,2.4,0,0,0,0,3.4l.71.71L12,4.56l7.49,7.49.71-.71a2.4,2.4,0,0,0,0-3.4Z"/><path d="M13.44,17.18,5.25,9,2.82,11.41a2.4,2.4,0,0,0,0,3.4l2.43,2.43,8.19-8.19Z"/><rect x="13" y="14" width="8" height="3" rx="1.5" transform="translate(-6.21 15.5) rotate(-45)"/><path d="M19.18,10.78,13.22,4.82l-1.42,1.41,5.9,5.9Z"/></svg>\') 0 24, auto';
        return 'crosshair';
    }
    
    const canvasStyle = {
      transform: `translate(${transform.offset.x}px, ${transform.offset.y}px) scale(${transform.scale})`,
      transformOrigin: 'top left',
    };

    return (
        <div
            ref={containerRef}
            className="relative w-full h-full aspect-[16/9] max-w-full max-h-full overflow-hidden bg-gray-900"
            onMouseDown={startDrawing}
            onMouseUp={stopDrawing}
            onMouseMove={handleMouseMove}
            onMouseLeave={stopDrawing}
            onWheel={handleWheel}
            style={{ cursor: getCursor() }}
        >
            <canvas
                ref={backgroundCanvasRef}
                className="absolute top-0 left-0 w-full h-full"
                style={canvasStyle}
            />
            <canvas
                ref={canvasRef}
                className="absolute top-0 left-0 w-full h-full transition-all duration-300"
                style={{
                  ...canvasStyle,
                  filter: showShadows ? `drop-shadow(${5 / transform.scale}px ${5 / transform.scale}px ${8 / transform.scale}px rgba(0,0,0,0.7))` : 'none'
                }}
            />
        </div>
    );
  }
);