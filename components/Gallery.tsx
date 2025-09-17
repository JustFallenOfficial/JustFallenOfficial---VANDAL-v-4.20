import React from 'react';
import { GalleryItem } from '../types';

interface GalleryProps {
  isOpen: boolean;
  onClose: () => void;
  items: GalleryItem[];
}

const CloseIcon: React.FC<{className?: string}> = ({className}) => (<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}><path fillRule="evenodd" d="M5.47 5.47a.75.75 0 011.06 0L12 10.94l5.47-5.47a.75.75 0 111.06 1.06L13.06 12l5.47 5.47a.75.75 0 11-1.06 1.06L12 13.06l-5.47 5.47a.75.75 0 01-1.06-1.06L10.94 12 5.47 6.53a.75.75 0 010-1.06z" clipRule="evenodd" /></svg>);

export const Gallery: React.FC<GalleryProps> = ({ isOpen, onClose, items }) => {
  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xl flex flex-col items-center justify-center transition-opacity duration-300"
      style={{ opacity: isOpen ? 1 : 0 }}
      onClick={onClose}
    >
      <div className="w-full max-w-7xl h-full flex flex-col p-8" onClick={e => e.stopPropagation()}>
        <header className="flex items-center justify-between pb-6 border-b border-white/10 mb-6">
            <h2 className="text-3xl font-bold tracking-widest" style={{fontFamily: "'Chakra Petch', sans-serif"}}>
                <span className="text-neon-pink">ART</span>
                <span className="text-white mx-2">GALLERY</span>
            </h2>
            <button 
                onClick={onClose}
                className="p-2.5 rounded-xl transition-all duration-200 backdrop-blur-lg border bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/20"
                aria-label="Close Gallery"
            >
                <CloseIcon className="w-6 h-6" />
            </button>
        </header>

        {items.length === 0 ? (
          <div className="flex-grow flex items-center justify-center">
            <p className="text-white/50 text-xl">Your gallery is empty. Go create some art!</p>
          </div>
        ) : (
          <div className="flex-grow overflow-y-auto pr-4 -mr-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[...items].reverse().map(item => (
                <div key={item.id} className="group relative aspect-[16/9] bg-black/30 rounded-2xl overflow-hidden border border-white/10 shadow-lg transition-transform duration-300 hover:scale-105 hover:shadow-2xl hover:shadow-neon-blue/20">
                  <img src={item.imageDataUrl} alt={item.artName} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                    <h3 className="font-bold text-lg text-white truncate">{item.artName}</h3>
                    <p className="text-sm text-white/70">by {item.username}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
