import React from 'react';
import { Tool, Nozzle, BrushTexture, PhotoFilter } from '../types';

interface LeftToolbarProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  handleGenerate: () => void;
  isLoading: boolean;
  error: string | null;
  tool: Tool;
  setTool: (tool: Tool) => void;
  nozzle: Nozzle;
  setNozzle: (nozzle: Nozzle) => void;
  colorOpacity: number;
  setColorOpacity: (opacity: number) => void;
  brushSize: number;
  setBrushSize: (size: number) => void;
  brushTexture: BrushTexture;
  setBrushTexture: (texture: BrushTexture) => void;
  handleClear: () => void;
  handleUndo: () => void;
  handleResetView: () => void;
  handleDownload: () => void;
  showShadows: boolean;
  setShowShadows: (value: boolean) => void;
  finalEffect: boolean;
  setFinalEffect: (value: boolean) => void;
  photoFilter: PhotoFilter;
  setPhotoFilter: (filter: PhotoFilter) => void;
  onSaveToGalleryClick: () => void;
  onOpenGalleryClick: () => void;
}

// --- ICONS ---
const MarkerIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M11.53 2.103a.75.75 0 011.06 0l10.375 10.375a.75.75 0 010 1.06l-3.895 3.895a.75.75 0 01-1.06 0l-1.92-1.92-5.48-5.48a.75.75 0 00-1.06 0l-3.626 3.626a.75.75 0 01-1.06 0L.925 13.56a.75.75 0 010-1.06L11.53 2.103zM13.28 3.56L3.905 12.935l1.625 1.625 9.375-9.375-1.625-1.625zM20.435 14.25l-2.122 2.12-5.48-5.48 2.12-2.12 5.48 5.48z" /></svg>);
const SprayIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12.75 3.316c0-.834-.672-1.5-1.5-1.5s-1.5.666-1.5 1.5v.184c-3.134.42-5.5 2.22-5.5 4.35V11.25c0 .942.806 1.705 1.791 1.705.195 0 .386-.033.565-.095 1.343-.46 2.392-1.39 3.033-2.529.642 1.14 1.69 2.07 3.033 2.53.18.06.37.094.566.094 1.012 0 1.79-.763 1.79-1.705V7.85c0-2.13-2.366-3.93-5.5-4.35V3.316z" /><path fillRule="evenodd" d="M12 12.75a3.75 3.75 0 00-3.75 3.75v4.5a3.75 3.75 0 003.75 3.75h9a3.75 3.75 0 003.75-3.75v-4.5a3.75 3.75 0 00-3.75-3.75h-9zM13.5 16.5a1.5 1.5 0 113 0 1.5 1.5 0 01-3 0z" clipRule="evenodd" /><path d="M3.75 14.25a.75.75 0 01.75-.75h1.5a.75.75 0 010 1.5h-1.5a.75.75 0 01-.75-.75z" /></svg>);
const EraserIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M11.603 2.39a.75.75 0 011.06 0l7.5 7.5a.75.75 0 010 1.06l-7.5 7.5a.75.75 0 01-1.06-1.06l5.72-5.72H3a.75.75 0 010-1.5h14.32l-5.72-5.72a.75.75 0 010-1.06z" clipRule="evenodd" transform="rotate(45 12 12)" /><path d="M3.75 17.25a.75.75 0 01.75.75v2.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V18a.75.75 0 011.5 0v2.25A2.625 2.625 0 0118.375 23H5.625A2.625 2.625 0 013 20.25V18a.75.75 0 01.75-.75z" /></svg>);
const DripsIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12 3.375c-3.142 0-5.625 2.484-5.625 5.625 0 2.28.983 4.027 2.438 4.995.34.225.562.45.562.83v.075c0 .354-.225.572-.563.831C7.383 16.734 6.375 18 6.375 20.25H17.625c0-2.25-1.008-3.516-2.437-4.494-.338-.26-.563-.477-.563-.83v-.075c0-.38.223-.605.563-.83C16.642 13.027 17.625 11.28 17.625 9S15.142 3.375 12 3.375z" /></svg>);
const RollerIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M20,18V6a2,2,0,0,0-2-2H6A2,2,0,0,0,4,6V18a2,2,0,0,0,2,2H18a2,2,0,0,0,2-2M18,6L6,6V18h12Z"/><path d="M12,2A1,1,0,0,0,11,3v1h2V3a1,1,0,0,0-1-1Z"/><path d="M11,21h2v2H11Z"/></svg>);
const FillIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12.4,2.52,4.4,12.06a4.07,4.07,0,0,0-.4,2.15l.6,4.35a2,2,0,0,0,2,1.75H17.4a2,2,0,0,0,2-1.75l.6-4.35a4.07,4.07,0,0,0-.4-2.15L12.4,2.52Z" /><path d="M21.72,3.22a2,2,0,0,0-2.84,0l-2.4,2.4,2.84,2.84,2.4-2.4a2,2,0,0,0,0-2.84Z" /></svg>);
const PickerIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M12.02,3.13a2.4,2.4,0,0,0-3.4,0L3.8,7.94a2.4,2.4,0,0,0,0,3.4l.71.71L12,4.56l7.49,7.49.71-.71a2.4,2.4,0,0,0,0-3.4Z"/><path d="M13.44,17.18,5.25,9,2.82,11.41a2.4,2.4,0,0,0,0,3.4l2.43,2.43,8.19-8.19Z"/><rect x="13" y="14" width="8" height="3" rx="1.5" transform="translate(-6.21 15.5) rotate(-45)"/><path d="M19.18,10.78,13.22,4.82l-1.42,1.41,5.9,5.9Z"/></svg>);
const DownloadIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M12 2.25a.75.75 0 01.75.75v11.69l3.22-3.22a.75.75 0 111.06 1.06l-4.5 4.5a.75.75 0 01-1.06 0l-4.5-4.5a.75.75 0 111.06-1.06l3.22 3.22V3a.75.75 0 01.75-.75z" clipRule="evenodd" /><path d="M3.75 13.5a.75.75 0 01.75.75v3.75a1.5 1.5 0 001.5 1.5h12a1.5 1.5 0 001.5-1.5v-3.75a.75.75 0 011.5 0v3.75a3 3 0 01-3 3h-12a3 3 0 01-3-3v-3.75a.75.75 0 01.75-.75z" /></svg>);
const UndoIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M9.53 2.47a.75.75 0 010 1.06L4.81 8.25H15a6.75 6.75 0 010 13.5h-3a.75.75 0 010-1.5h3a5.25 5.25 0 100-10.5H4.81l4.72 4.72a.75.75 0 11-1.06 1.06l-6-6a.75.75 0 010-1.06l6-6a.75.75 0 011.06 0z" clipRule="evenodd" /></svg>);
const CenterViewIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path d="M3 3h4v2H3v4H1V3h2zm2 16H3v-4H1v6h4v-2zm14 2h-4v2h6v-6h-2v4zM21 3h-6v2h4v4h2V3zM12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 6c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z" /></svg>);

const Section: React.FC<{title: string; children: React.ReactNode}> = ({title, children}) => (
  <div className="border-b border-white/10 pb-5 mb-5">
    <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-3">{title}</h3>
    {children}
  </div>
);

const GlassButton: React.FC<{onClick: () => void; active?: boolean; children: React.ReactNode; label: string; className?: string}> = ({ onClick, active = false, children, label, className = '' }) => (
  <button
    onClick={onClick}
    aria-label={label}
    title={label}
    className={`p-2.5 rounded-xl transition-all duration-200 backdrop-blur-lg border ${
      active
        ? 'bg-white/20 border-white/30 shadow-lg'
        : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20'
    } ${className}`}
  >
    {children}
  </button>
);

const TextButton: React.FC<{label: string, active: boolean, onClick: () => void}> = ({ label, active, onClick }) => (
    <GlassButton onClick={onClick} active={active} label={label} className="w-full">
        <span className="text-xs font-semibold">{label}</span>
    </GlassButton>
);

const ToggleSwitch: React.FC<{checked: boolean; onChange: (checked: boolean) => void; label: string;}> = ({ checked, onChange, label }) => (
    <label className="flex items-center justify-between cursor-pointer" aria-label={label}>
        <span className="text-sm font-medium text-white/80">{label}</span>
        <div className="relative">
            <input type="checkbox" className="sr-only peer" checked={checked} onChange={e => onChange(e.target.checked)} />
            <div className="w-12 h-7 bg-black/30 rounded-full peer peer-checked:bg-neon-pink/50 peer-checked:border-neon-pink/70 border border-transparent transition-colors duration-300"></div>
            <div className="absolute top-1 left-1 bg-white w-5 h-5 rounded-full transition-transform duration-300 peer-checked:translate-x-5 shadow-lg"></div>
        </div>
    </label>
);

export const LeftToolbar: React.FC<LeftToolbarProps> = (props) => {
  const {
    prompt, setPrompt, handleGenerate, isLoading, error,
    tool, setTool, nozzle, setNozzle, colorOpacity, setColorOpacity, brushSize, setBrushSize,
    brushTexture, setBrushTexture, handleClear, handleUndo, handleResetView, handleDownload,
    showShadows, setShowShadows, finalEffect, setFinalEffect, photoFilter, setPhotoFilter,
    onSaveToGalleryClick, onOpenGalleryClick
  } = props;

  return (
    <aside className="absolute top-0 left-0 bottom-0 w-80 bg-black/30 backdrop-blur-xl border-r border-white/10 p-5 overflow-y-auto flex flex-col z-10">
      <div className="flex-grow">
        <h1 className="text-3xl font-bold text-center mb-6 tracking-widest" style={{fontFamily: "'Chakra Petch', sans-serif"}}>
          <span className="text-neon-pink">VANDAL</span>
          <span className="text-white text-lg mx-1">v</span>
          <span className="text-neon-blue">4.20</span>
        </h1>
        
        <Section title="AI Background Wall">
          <textarea
            className="w-full bg-black/30 backdrop-blur-sm border border-white/10 rounded-xl p-2.5 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-neon-blue/80 transition duration-200 text-sm"
            rows={3}
            placeholder="e.g., A rusty train carriage at sunset"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
          />
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="w-full mt-2 text-white font-bold py-2.5 px-4 rounded-xl transition duration-300 transform hover:scale-105 border border-neon-blue bg-neon-blue/20 backdrop-blur-lg shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:bg-neon-blue/30 disabled:bg-gray-700/50 disabled:border-gray-600 disabled:shadow-none disabled:cursor-not-allowed"
          >
            {isLoading ? 'Generating...' : 'Generate'}
          </button>
          {error && <p className="text-red-400 text-xs mt-2">{error}</p>}
        </Section>

        <Section title="Tools">
          <div className="grid grid-cols-4 gap-3">
            <GlassButton label="Spray" active={tool === 'spray'} onClick={() => setTool('spray')}><SprayIcon className="w-6 h-6 mx-auto"/></GlassButton>
            <GlassButton label="Marker" active={tool === 'marker'} onClick={() => setTool('marker')}><MarkerIcon className="w-6 h-6 mx-auto"/></GlassButton>
            <GlassButton label="Roller" active={tool === 'roller'} onClick={() => setTool('roller')}><RollerIcon className="w-6 h-6 mx-auto"/></GlassButton>
            <GlassButton label="Drips" active={tool === 'drips'} onClick={() => setTool('drips')}><DripsIcon className="w-6 h-6 mx-auto"/></GlassButton>
            <GlassButton label="Fill" active={tool === 'fill'} onClick={() => setTool('fill')}><FillIcon className="w-6 h-6 mx-auto"/></GlassButton>
            <GlassButton label="Color Picker" active={tool === 'picker'} onClick={() => setTool('picker')}><PickerIcon className="w-6 h-6 mx-auto"/></GlassButton>
            <GlassButton label="Eraser" active={tool === 'eraser'} onClick={() => setTool('eraser')} className="col-span-2"><EraserIcon className="w-6 h-6 mx-auto"/></GlassButton>
          </div>
        </Section>
        
        {tool === 'spray' && (
          <Section title="Nozzles">
            <div className="grid grid-cols-4 gap-3">
              <TextButton label="Standard" active={nozzle === 'standard'} onClick={() => setNozzle('standard')} />
              <TextButton label="Fat Cap" active={nozzle === 'fat'} onClick={() => setNozzle('fat')} />
              <TextButton label="Thin" active={nozzle === 'thin'} onClick={() => setNozzle('thin')} />
              <TextButton label="Splatter" active={nozzle === 'splatter'} onClick={() => setNozzle('splatter')} />
            </div>
          </Section>
        )}

        {['spray', 'marker', 'drips', 'roller', 'fill'].includes(tool) && (
          <Section title="Texture">
            <div className="grid grid-cols-4 gap-3">
              <TextButton label="None" active={brushTexture === 'none'} onClick={() => setBrushTexture('none')} />
              <TextButton label="Grunge" active={brushTexture === 'grunge'} onClick={() => setBrushTexture('grunge')} />
              <TextButton label="Noise" active={brushTexture === 'noise'} onClick={() => setBrushTexture('noise')} />
              <TextButton label="Splatter" active={brushTexture === 'splatter'} onClick={() => setBrushTexture('splatter')} />
            </div>
          </Section>
        )}

        <Section title="Opacity">
          <div className="flex items-center space-x-3">
              <span className="text-sm font-medium w-8">{(colorOpacity * 100).toFixed(0)}</span>
              <input
                  type="range" min="0" max="1" step="0.01" value={colorOpacity}
                  onChange={(e) => setColorOpacity(Number(e.target.value))}
                  className="w-full h-1.5 bg-black/30 rounded-full appearance-none cursor-pointer accent-neon-pink"
                  aria-label="Color opacity"
              />
          </div>
        </Section>

        {tool !== 'fill' && tool !== 'picker' && (
          <Section title="Size / Pressure">
            <div className="flex items-center space-x-3">
                <span className="text-sm font-medium w-8">{brushSize}</span>
                <input
                    type="range" min="1" max="100" value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-full h-1.5 bg-black/30 rounded-full appearance-none cursor-pointer accent-neon-pink"
                    aria-label="Brush size"
                />
            </div>
          </Section>
        )}

        <Section title="Effects">
            <div className="space-y-3">
                <ToggleSwitch label="Drop Shadow" checked={showShadows} onChange={setShowShadows} />
                <ToggleSwitch label="Final Effect" checked={finalEffect} onChange={setFinalEffect} />
            </div>
        </Section>
        
        <Section title="Photo Filter">
            <div className="grid grid-cols-3 gap-3">
              <TextButton label="None" active={photoFilter === 'none'} onClick={() => setPhotoFilter('none')} />
              <TextButton label="Vintage" active={photoFilter === 'vintage'} onClick={() => setPhotoFilter('vintage')} />
              <TextButton label="Gritty" active={photoFilter === 'gritty'} onClick={() => setPhotoFilter('gritty')} />
              <TextButton label="Night" active={photoFilter === 'night'} onClick={() => setPhotoFilter('night')} />
              <TextButton label="Vibrant" active={photoFilter === 'vibrant'} onClick={() => setPhotoFilter('vibrant')} />
            </div>
        </Section>

        <Section title="Actions">
          <div className="grid grid-cols-4 gap-3">
            <GlassButton label="Undo" onClick={handleUndo}><UndoIcon className="w-5 h-5 mx-auto"/></GlassButton>
            <GlassButton label="Center View" onClick={handleResetView}><CenterViewIcon className="w-5 h-5 mx-auto"/></GlassButton>
            <GlassButton label="Clear Canvas" onClick={handleClear} className="col-span-2"><span className="text-sm font-semibold">Clear</span></GlassButton>
          </div>
        </Section>
        
        <Section title="Gallery & Export">
            <div className="flex flex-col space-y-3">
                <button onClick={onSaveToGalleryClick} className="w-full text-white font-bold py-2.5 px-4 rounded-xl transition duration-300 transform hover:scale-105 border border-neon-pink bg-neon-pink/20 backdrop-blur-lg shadow-[0_0_20px_rgba(255,0,255,0.4)] hover:bg-neon-pink/30 flex items-center justify-center space-x-2">
                    <span>Save to Gallery</span>
                </button>
                <button onClick={handleDownload} className="w-full text-white font-bold py-2.5 px-4 rounded-xl transition duration-300 transform hover:scale-105 border border-neon-green bg-neon-green/20 backdrop-blur-lg shadow-[0_0_20px_rgba(57,255,20,0.4)] hover:bg-neon-green/30 flex items-center justify-center space-x-2">
                    <DownloadIcon className="w-5 h-5" />
                    <span>Download PNG</span>
                </button>
                 <button onClick={onOpenGalleryClick} className="w-full text-white font-bold py-2.5 px-4 rounded-xl transition duration-300 transform hover:scale-105 border border-neon-blue bg-neon-blue/20 backdrop-blur-lg shadow-[0_0_20px_rgba(0,255,255,0.4)] hover:bg-neon-blue/30 flex items-center justify-center space-x-2">
                    <span>View Gallery</span>
                </button>
            </div>
        </Section>
      </div>
      <div className="flex-shrink-0 mt-4 text-center">
        <p className="text-xs text-white/40">*app created by "SALFIE" and JustFallenOfficial</p>
      </div>
    </aside>
  );
};
