export enum AppMode {
  CHAT = 'CHAT',
  VISION = 'VISION',
  LIVE = 'LIVE',
  TTS = 'TTS',
  SPOTIFY = 'SPOTIFY',
  YOUTUBE = 'YOUTUBE'
}

export enum MessageRole {
  USER = 'user',
  MODEL = 'model'
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  text: string;
  timestamp: number;
  image?: string; // base64
}

export interface VisionState {
  selectedImage: string | null;
  analysis: string;
  isLoading: boolean;
}