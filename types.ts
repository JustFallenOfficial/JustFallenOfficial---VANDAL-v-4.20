export type Tool = 'spray' | 'marker' | 'drips' | 'eraser' | 'roller' | 'fill' | 'picker';
export type Nozzle = 'standard' | 'fat' | 'thin' | 'splatter';
export type BrushTexture = 'none' | 'grunge' | 'splatter' | 'noise';
export type PhotoFilter = 'none' | 'vintage' | 'gritty' | 'night' | 'vibrant';

export interface GalleryItem {
  id: number;
  username: string;
  artName: string;
  imageDataUrl: string;
}
