
export interface User {
  id: string;
  username: string;
  avatar: string;
  bio?: string;
  followers?: number;
  following?: number;
  totalLikes?: number;
  balance?: number;
  diamonds?: number;
}

export type TransitionType = 'none' | 'fade' | 'flash' | 'blur' | 'zoom';

export interface SubtitleSegment {
  start: number;
  end: number;
  text: string;
}

export interface VideoSegment {
  id: string;
  startTime: number;
  endTime: number;
  transition: TransitionType;
}

export interface VideoEffect {
  filter?: string;
  transform?: string;
  playbackRate?: number;
  className?: string;
  brightness?: number; // default 1
  contrast?: number;   // default 1
  saturation?: number; // default 1
  aspectRatio?: '9/16' | '1/1' | '16/9' | '4/3';
}

export interface Comment {
  id: string;
  user: User;
  text: string;
  likes: number;
  timestamp: number;
}

export interface Video {
  id: string;
  url: string;
  author: User;
  title?: string;
  caption: string;
  tags: string[];
  likes: number;
  comments: number;
  shares: number;
  musicName: string;
  musicUrl?: string;
  musicStartTime?: number;
  musicEndTime?: number;
  musicVolume?: number;
  originalVolume?: number;
  coverUrl?: string;
  duration: number;
  segments?: VideoSegment[];
  startTime?: number;
  endTime?: number;
  visualEffect?: VideoEffect;
  subtitles?: string | SubtitleSegment[];
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: number;
}
