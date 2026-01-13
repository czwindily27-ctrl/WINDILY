
export enum AppTab {
  CHAT = 'CHAT',
  IMAGES = 'IMAGES',
  VOICE = 'VOICE',
  SEARCH = 'SEARCH',
  RELATIONSHIP = 'RELATIONSHIP',
  TIKTOK = 'TIKTOK'
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  images?: string[];
  groundingUrls?: Array<{title: string, uri: string}>;
  timestamp: number;
}

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
}

export interface RelationshipAnalysis {
  compatibilityScore: number;
  summary: string;
  greenFlags: string[];
  redFlags: string[];
  emotionalDynamic: string;
  advice: string;
}

export interface TikTokAnalysis {
  engagementLevel: string;
  sharedInterests: string[];
  vibes: string;
  slangDecoded: Array<{ term: string; meaning: string }>;
  responseStrategy: string;
}

export interface TikTokConversation {
  id: string;
  username: string;
  lastMessage: string;
  avatar: string;
  unread: boolean;
  messages: Array<{ sender: string; text: string; time: string }>;
}
