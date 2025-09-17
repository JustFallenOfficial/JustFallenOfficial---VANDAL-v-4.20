import React, { useState, useRef, useCallback, useEffect } from 'react';
import { LeftToolbar } from './components/LeftToolbar';
import { RightToolbar } from './components/RightToolbar';
import { Canvas, CanvasHandle } from './components/Canvas';
import { SaveModal } from './components/SaveModal';
import { Gallery } from './components/Gallery';
import { generateImage } from './services/geminiService';
import { Tool, Nozzle, BrushTexture, PhotoFilter, GalleryItem } from './types';
import { DEFAULT_BRUSH_SIZE, DEFAULT_COLOR } from './constants';

const hexToRgba = (hex: string, alpha: number): string => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

const App: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('A brick wall in a dark alley at night, moody lighting');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [tool, setTool] = useState<Tool>('spray');
  const [previousTool, setPreviousTool] = useState<Tool>('spray');
  const [nozzle, setNozzle] = useState<Nozzle>('standard');
  const [color, setColor] = useState<string>(DEFAULT_COLOR);
  const [colorOpacity, setColorOpacity] = useState<number>(1);
  const [brushSize, setBrushSize] = useState<number>(DEFAULT_BRUSH_SIZE);
  const [brushTexture, setBrushTexture] = useState<BrushTexture>('none');
  
  const [showShadows, setShowShadows] = useState<boolean>(false);
  const [finalEffect, setFinalEffect] = useState<boolean>(true);
  const [photoFilter, setPhotoFilter] = useState<PhotoFilter>('none');

  const [backgroundImage, setBackgroundImage] = useState<string | null>(null);
  const canvasRef = useRef<CanvasHandle>(null);

  // Gallery and Save Modal State
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [username, setUsername] = useState<string>('');
  const [artName, setArtName] = useState<string>('');
  const [saveModalError, setSaveModalError] = useState<string>('');

  useEffect(() => {
    try {
        const savedItems = localStorage.getItem('vandal-gallery');
        if (savedItems) {
            setGalleryItems(JSON.parse(savedItems));
        }
    } catch (e) {
        console.error("Failed to load gallery items from localStorage", e);
    }
    const savedUsername = localStorage.getItem('vandal-username');
    if(savedUsername){
      setUsername(savedUsername);
    }
  }, []);
  
  const drawingColor = hexToRgba(color, colorOpacity);

  const handleGenerate = useCallback(async () => {
    if (!prompt) {
      setError('Please enter a prompt to generate an image.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const imageData = await generateImage(prompt);
      setBackgroundImage(`data:image/png;base64,${imageData}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'An unknown error occurred.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);

  const handleSetTool = (newTool: Tool) => {
      if (newTool !== 'picker') {
          setPreviousTool(tool);
      }
      setTool(newTool);
      if (newTool === 'eraser') {
          setBrushTexture('none');
      }
  };

  const handleColorPicked = (newColor: string) => {
      setColor(newColor);
      setTool(previousTool);
  };

  const handleClear = () => {
    canvasRef.current?.clearCanvas();
  };

  const handleUndo = () => {
    canvasRef.current?.undo();
  }

  const handleResetView = () => {
    canvasRef.current?.resetView();
  }
  
  const getCompositeCanvasDataUrl = (): string | null => {
      const canvases = canvasRef.current?.getCanvases();
      if (!canvases || !canvases.drawing || !canvases.background) return null;

      const { drawing: canvas, background: bgCanvas } = canvases;

      const compositeCanvas = document.createElement('canvas');
      compositeCanvas.width = canvas.width;
      compositeCanvas.height = canvas.height;
      const ctx = compositeCanvas.getContext('2d');
      if (!ctx) return null;

      ctx.drawImage(bgCanvas, 0, 0);

      if (showShadows) {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
          ctx.shadowBlur = 15;
          ctx.shadowOffsetX = 5;
          ctx.shadowOffsetY = 5;
      }
      
      ctx.drawImage(canvas, 0, 0);

      ctx.shadowColor = 'transparent';
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      
      if (photoFilter !== 'none') {
          let filterString = '';
          switch(photoFilter) {
              case 'vintage': filterString = 'sepia(0.6) contrast(1.1) brightness(0.9)'; break;
              case 'gritty': filterString = 'grayscale(1) contrast(1.5)'; break;
              case 'night': filterString = 'contrast(1.2) brightness(0.8) hue-rotate(-180deg) saturate(1.5)'; break;
              case 'vibrant': filterString = 'saturate(1.8) contrast(1.1)'; break;
          }
          ctx.filter = filterString;
          ctx.drawImage(compositeCanvas, 0, 0);
          ctx.filter = 'none';
      }
      
      if (finalEffect) {
          ctx.filter = 'contrast(1.1) saturate(1.2)';
          ctx.drawImage(compositeCanvas, 0, 0);
          ctx.filter = 'none';

          const gradient = ctx.createRadialGradient(
              compositeCanvas.width / 2, compositeCanvas.height / 2, Math.max(compositeCanvas.width, compositeCanvas.height) / 4,
              compositeCanvas.width / 2, compositeCanvas.height / 2, Math.max(compositeCanvas.width, compositeCanvas.height) / 2
          );
          gradient.addColorStop(0, 'rgba(0,0,0,0)');
          gradient.addColorStop(1, 'rgba(0,0,0,0.3)');
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, compositeCanvas.width, compositeCanvas.height);
      }
      
      return compositeCanvas.toDataURL('image/png');
  };

  const handleDownload = () => {
    const dataUrl = getCompositeCanvasDataUrl();
    if (!dataUrl) return;

    const link = document.createElement('a');
    link.download = 'vandal-art.png';
    link.href = dataUrl;
    link.click();
  };

  const handleSaveToGallery = () => {
    if (!username.trim() || !artName.trim()) {
        setSaveModalError('Username and Art Name cannot be empty.');
        return;
    }
    setSaveModalError('');
    
    const dataUrl = getCompositeCanvasDataUrl();
    if (!dataUrl) {
      setSaveModalError('Could not capture artwork. Please try again.');
      return;
    }

    const newItem: GalleryItem = {
      id: Date.now(),
      username,
      artName,
      imageDataUrl: dataUrl,
    };

    const updatedItems = [...galleryItems, newItem];
    setGalleryItems(updatedItems);
    localStorage.setItem('vandal-gallery', JSON.stringify(updatedItems));
    localStorage.setItem('vandal-username', username);

    setArtName('');
    setIsSaveModalOpen(false);
  };


  return (
    <div className="h-screen w-screen bg-gray-900 text-white overflow-hidden relative">
      <main className="w-full h-full">
        <Canvas
          ref={canvasRef}
          tool={tool}
          nozzle={nozzle}
          color={drawingColor}
          brushSize={brushSize}
          brushTexture={brushTexture}
          backgroundImageUrl={backgroundImage}
          showShadows={showShadows}
          onColorPicked={handleColorPicked}
        />
      </main>
      
      <LeftToolbar
        prompt={prompt}
        setPrompt={setPrompt}
        handleGenerate={handleGenerate}
        isLoading={isLoading}
        error={error}
        tool={tool}
        setTool={handleSetTool}
        nozzle={nozzle}
        setNozzle={setNozzle}
        colorOpacity={colorOpacity}
        setColorOpacity={setColorOpacity}
        brushSize={brushSize}
        setBrushSize={setBrushSize}
        brushTexture={brushTexture}
        setBrushTexture={setBrushTexture}
        handleClear={handleClear}
        handleUndo={handleUndo}
        handleResetView={handleResetView}
        handleDownload={handleDownload}
        showShadows={showShadows}
        setShowShadows={setShowShadows}
        finalEffect={finalEffect}
        setFinalEffect={setFinalEffect}
        photoFilter={photoFilter}
        setPhotoFilter={setPhotoFilter}
        onSaveToGalleryClick={() => setIsSaveModalOpen(true)}
        onOpenGalleryClick={() => setIsGalleryOpen(true)}
      />
      
      <RightToolbar
        color={color}
        setColor={setColor}
      />

      <SaveModal
        isOpen={isSaveModalOpen}
        onClose={() => setIsSaveModalOpen(false)}
        onSave={handleSaveToGallery}
        username={username}
        setUsername={setUsername}
        artName={artName}
        setArtName={setArtName}
        error={saveModalError}
      />

      <Gallery
        isOpen={isGalleryOpen}
        onClose={() => setIsGalleryOpen(false)}
        items={galleryItems}
      />
    </div>
  );
};

export default App;
