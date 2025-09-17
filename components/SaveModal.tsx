import React from 'react';

interface SaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  username: string;
  setUsername: (value: string) => void;
  artName: string;
  setArtName: (value: string) => void;
  error: string;
}

export const SaveModal: React.FC<SaveModalProps> = ({
  isOpen, onClose, onSave, username, setUsername, artName, setArtName, error
}) => {
  if (!isOpen) return null;

  return (
    <div 
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-md flex items-center justify-center transition-opacity duration-300"
        style={{ opacity: isOpen ? 1 : 0 }}
        onClick={onClose}
    >
      <div 
        className="bg-black/40 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl p-8 w-full max-w-md m-4"
        onClick={e => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold text-center mb-6" style={{fontFamily: "'Chakra Petch', sans-serif"}}>Save to Gallery</h2>
        
        <div className="space-y-5">
            <div>
                <label htmlFor="username" className="block text-sm font-medium text-white/70 mb-2">Artist Name</label>
                <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={e => setUsername(e.target.value)}
                    placeholder="e.g., VandalKing"
                    className="w-full bg-black/30 backdrop-blur-sm border border-white/10 rounded-xl p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-neon-pink/80 transition duration-200"
                />
            </div>
            <div>
                <label htmlFor="artName" className="block text-sm font-medium text-white/70 mb-2">Art Name</label>
                <input
                    id="artName"
                    type="text"
                    value={artName}
                    onChange={e => setArtName(e.target.value)}
                    placeholder="e.g., Midnight Burner"
                    className="w-full bg-black/30 backdrop-blur-sm border border-white/10 rounded-xl p-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-neon-pink/80 transition duration-200"
                />
            </div>
        </div>

        {error && <p className="text-red-400 text-xs mt-4 text-center">{error}</p>}

        <div className="mt-8 flex justify-between space-x-4">
            <button
                onClick={onClose}
                className="w-full text-white font-bold py-3 px-4 rounded-xl transition duration-300 transform hover:scale-105 bg-white/5 border border-white/10 hover:bg-white/10"
            >
                Cancel
            </button>
            <button
                onClick={onSave}
                className="w-full text-white font-bold py-3 px-4 rounded-xl transition duration-300 transform hover:scale-105 border border-neon-green bg-neon-green/20 backdrop-blur-lg shadow-[0_0_20px_rgba(57,255,20,0.4)] hover:bg-neon-green/30"
            >
                Save
            </button>
        </div>

      </div>
    </div>
  );
};
