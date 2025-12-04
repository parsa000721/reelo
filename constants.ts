import { Template, TTSVoice, BrandKit, AssetItem } from './types';

// Helper to generate mock data
const generateItems = (count: number, prefix: string, type: string, category: string): any[] => {
  return Array.from({ length: count }).map((_, i) => ({
    id: `${prefix}-${i}`,
    type: type,
    title: `${category} ${i + 1}`,
    url: type === 'audio' ? '#' : `https://picsum.photos/200/200?random=${prefix}${i}`,
    duration: 5,
    category: category
  }));
};

export const MOCK_TEMPLATES: Template[] = Array.from({ length: 2000 }).map((_, i) => ({
  id: `tmpl-${i}`,
  title: `Creative Template ${i + 1}`,
  category: i % 5 === 0 ? 'Social Media' : i % 5 === 1 ? 'Corporate' : i % 5 === 2 ? 'Gaming' : i % 5 === 3 ? 'Vlog' : 'Education',
  thumbnail: `https://picsum.photos/300/170?random=tmpl${i}`,
  duration: '0:15'
}));

export const SUPPORTED_LANGUAGES = [
  "English (US)", "English (UK)", "Spanish (Spain)", "Spanish (Mexico)", "French", "German", 
  "Italian", "Portuguese (Brazil)", "Portuguese (Portugal)", "Chinese (Mandarin)", 
  "Japanese", "Korean", "Russian", "Hindi", "Arabic", "Turkish", "Dutch", "Polish", 
  "Swedish", "Danish", "Norwegian", "Finnish", "Greek", "Czech", "Hungarian", 
  "Romanian", "Thai", "Vietnamese", "Indonesian", "Malay", "Filipino", "Hebrew", 
  "Ukrainian", "Bengali", "Punjabi", "Tamil", "Telugu", "Marathi", "Urdu", 
  "Gujarati", "Kannada", "Malayalam", "Swahili", "Amharic", "Yoruba", "Zulu", 
  "Afrikaans", "Persian", "Slovak", "Bulgarian"
];

export const AI_VOICES: TTSVoice[] = [
  { name: 'Puck', gender: 'Male', languageCode: 'en-US' },
  { name: 'Charon', gender: 'Male', languageCode: 'en-US' },
  { name: 'Kore', gender: 'Female', languageCode: 'en-US' },
  { name: 'Fenrir', gender: 'Male', languageCode: 'en-US' },
  { name: 'Zephyr', gender: 'Female', languageCode: 'en-US' },
];

export const MOCK_BRAND_KIT: BrandKit = {
  colors: [
    { name: 'Primary', hex: '#6366f1' },
    { name: 'Secondary', hex: '#ec4899' },
    { name: 'Accent', hex: '#10b981' },
    { name: 'Dark', hex: '#1f2937' },
    { name: 'Light', hex: '#f3f4f6' },
  ],
  fonts: [
    { family: 'Inter', url: '' },
    { family: 'Roboto', url: '' },
    { family: 'Montserrat', url: '' },
    { family: 'Playfair Display', url: '' },
    { family: 'Oswald', url: '' }
  ],
  logos: [
    'https://picsum.photos/100/100?random=logo1',
    'https://picsum.photos/100/100?random=logo2',
    'https://picsum.photos/100/100?random=logo3'
  ]
};

export const SAMPLE_MEDIA = [
  { id: 'm1', type: 'video', url: 'https://picsum.photos/300/170?random=100', title: 'Nature Clip 1', duration: 15 },
  { id: 'm2', type: 'image', url: 'https://picsum.photos/300/170?random=101', title: 'Mountain View', duration: 5 },
  { id: 'm3', type: 'audio', url: '#', title: 'Upbeat Track', duration: 30 },
  { id: 'm4', type: 'video', url: 'https://picsum.photos/300/170?random=102', title: 'City Lights', duration: 10 },
];

// Content Library Data Generators
export const AUDIO_CATEGORIES = [
  { name: 'All', items: [] },
  { name: 'Music (Hindi)', items: generateItems(1000, 'music-hindi', 'audio', 'Hindi Song') },
  { name: 'Sound Effects', items: generateItems(100, 'sfx', 'audio', 'SFX') },
];

export const VISUAL_CATEGORIES = [
  { name: 'All', items: [] }, // Will need logic to show mixed
  { name: 'Visuals', items: generateItems(200, 'visual', 'image', 'Visual') },
  { name: 'Annotations', items: generateItems(500, 'annot', 'sticker', 'Annotation') },
  { name: 'Shapes', items: generateItems(500, 'shape', 'shape', 'Shape') },
  { name: 'Stickers', items: generateItems(1000, 'sticker', 'sticker', 'Sticker') },
  { name: 'Video', items: generateItems(500, 'vid', 'video', 'Stock Video') },
  { name: 'Background', items: generateItems(500, 'bg', 'image', 'Background') },
  { name: 'Image', items: generateItems(1000, 'img', 'image', 'Stock Image') },
  { name: 'Frame/Border', items: generateItems(500, 'frame', 'sticker', 'Frame') },
  { name: 'Overlays', items: generateItems(500, 'overlay', 'sticker', 'Overlay') },
  { name: 'Giphy', items: generateItems(500, 'gif', 'gif', 'Giphy') },
  { name: 'Emoji', items: generateItems(1000, 'emoji', 'emoji', 'Emoji') },
];

export const MOCK_TRANSITIONS = [
  ...generateItems(50, 'tr-fade', 'transition', 'Fades & Blurs'),
  ...generateItems(50, 'tr-wipe', 'transition', 'Wipes'),
  ...generateItems(50, 'tr-zoom', 'transition', 'Zoom & Spins'),
  ...generateItems(50, 'tr-push', 'transition', 'Pushes'),
  ...generateItems(200, 'tr-cartoon', 'transition', 'Cartoon'),
  ...generateItems(20, 'tr-glitch', 'transition', 'Glitches'),
  ...generateItems(50, 'tr-3d', 'transition', '3D'),
];

export const TEXT_CATEGORIES = [
  { name: 'Plain Text', count: 10 },
  { name: 'Text Styles', count: 100 },
  { name: 'Title', count: 50 },
  { name: 'Two Line', count: 20 },
  { name: 'Caption', count: 50 },
  { name: 'Intro/Outro', count: 50 },
  { name: 'Special', count: 50 },
];

export const BACKGROUND_PATTERNS = generateItems(100, 'bg-pat', 'image', 'Pattern');