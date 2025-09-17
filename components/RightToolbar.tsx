import React from 'react';
import { GRAFFITI_COLORS } from '../constants';

interface RightToolbarProps {
  color: string;
  setColor: (color: string) => void;
}

// --- HELPERS ---
const hexToRgb = (hex: string): { r: number, g: number, b: number } | null => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? {
        r: parseInt(result[1], 16),
        g: parseInt(result[2], 16),
        b: parseInt(result[3], 16)
    } : null;
};
const componentToHex = (c: number): string => {
    const hex = c.toString(16);
    return hex.length === 1 ? "0" + hex : hex;
};
const rgbToHex = (r: number, g: number, b: number): string => {
    return "#" + componentToHex(r) + componentToHex(g) + componentToHex(b);
};

const RgbSlider: React.FC<{label: string, value: number, onChange: (value: number) => void}> = ({label, value, onChange}) => (
    <div className="flex items-center space-x-2">
        <label className="text-sm font-bold text-white/70 w-4">{label}</label>
        <input
            type="range" min="0" max="255" value={value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="w-full h-1.5 bg-black/30 rounded-full appearance-none cursor-pointer accent-neon-pink"
            aria-label={`${label} color value`}
        />
        <span className="text-xs w-6 text-right">{value}</span>
    </div>
);

const Section: React.FC<{title: string; children: React.ReactNode}> = ({title, children}) => (
  <div className="border-b border-white/10 pb-5 w-full">
    <h3 className="text-xs font-semibold uppercase tracking-wider text-white/50 mb-3 text-center">{title}</h3>
    {children}
  </div>
);

export const RightToolbar: React.FC<RightToolbarProps> = ({ color, setColor }) => {
    const isPresetColor = GRAFFITI_COLORS.includes(color.toUpperCase());
    const currentColorRgb = hexToRgb(color);

    const handleRgbChange = (channel: 'r' | 'g' | 'b', value: number) => {
        if (!currentColorRgb) return;
        const newRgb = { ...currentColorRgb, [channel]: value };
        setColor(rgbToHex(newRgb.r, newRgb.g, newRgb.b));
    };

    return (
        <aside className="absolute top-0 right-0 bottom-0 w-80 bg-black/30 backdrop-blur-xl border-l border-white/10 p-6 z-10 flex flex-col items-center justify-center space-y-6">
            
            <Section title="Color Palette">
                <div className="grid grid-cols-6 gap-3 px-2">
                    {GRAFFITI_COLORS.map(c => (
                    <button
                        key={c}
                        onClick={() => setColor(c)}
                        className={`w-9 h-9 rounded-full transition duration-200 transform hover:scale-110 border-2 ${
                            isPresetColor && color.toUpperCase() === c
                            ? 'border-white shadow-lg ring-2 ring-white/30'
                            : 'border-transparent hover:border-white/50'
                        }`}
                        style={{ backgroundColor: c }}
                        aria-label={`Select color ${c}`}
                    />
                    ))}
                </div>
            </Section>

            <Section title="Custom Color">
                <div className="flex flex-col items-center space-y-5">
                    <div className="w-24 h-24 rounded-2xl border-2 border-white/20 flex-shrink-0 shadow-lg" style={{ backgroundColor: color }}></div>
                    <div className="w-full px-2 space-y-3">
                        {currentColorRgb && (
                            <>
                                <RgbSlider label="R" value={currentColorRgb.r} onChange={(val) => handleRgbChange('r', val)} />
                                <RgbSlider label="G" value={currentColorRgb.g} onChange={(val) => handleRgbChange('g', val)} />
                                <RgbSlider label="B" value={currentColorRgb.b} onChange={(val) => handleRgbChange('b', val)} />
                            </>
                        )}
                    </div>
                </div>
            </Section>
        </aside>
    );
};