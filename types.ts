
export interface Template {
  id: string;
  title: string;
  category: string;
  thumbnail: string;
  duration: string;
}

export interface AssetItem {
  id: string;
  type: 'video' | 'image' | 'audio' | 'text' | 'transition' | 'sticker' | 'shape' | 'emoji' | 'gif';
  url: string;
  title: string;
  duration?: number;
  category?: string;
  fontFamily?: string;
}

export interface Keyframe {
  id: string;
  time: number; // relative to clip start (seconds)
  property: 'opacity' | 'scale' | 'rotation' | 'x' | 'y';
  value: number;
}

export interface TrackItem extends AssetItem {
  timelineId: string;
  startTime: number; // in seconds
  trackIndex: number;
  // Animation properties
  opacity?: number;
  scale?: number;
  rotation?: number;
  x?: number;
  y?: number;
  keyframes?: Keyframe[];
}

export enum EditorMode {
  MEDIA = 'MEDIA',
  RECORD = 'RECORD',
  CONTENT_LIBRARY = 'CONTENT_LIBRARY',
  TEMPLATES = 'TEMPLATES',
  TEXT = 'TEXT',
  TRANSITIONS = 'TRANSITIONS',
  BRAND_KIT = 'BRAND_KIT',
  CAPTIONS = 'CAPTIONS',
  BACKGROUND = 'BACKGROUND',
  SETTINGS = 'SETTINGS',
}

export interface TTSVoice {
  name: string;
  gender: 'Male' | 'Female';
  languageCode: string;
}

export interface BrandColor {
  hex: string;
  name: string;
}

export interface BrandFont {
  family: string;
  url: string;
}

export interface BrandKit {
  colors: BrandColor[];
  fonts: BrandFont[];
  logos: string[];
}
