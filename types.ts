export interface Source {
  title?: string;
  uri?: string;
}

export interface GeneratedPost {
  content: string;
  sources: Source[];
}

export interface UploadedFile {
  mimeType: string;
  data: string; // Base64 encoded string
  name: string;
}

export interface CalendarEntry {
  id: string;
  date: string;
  topic: string;
  contentType: ContentType;
  context?: string; // Links or notes from the sheet
  status: 'pending' | 'generated' | 'today';
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  topic: string;
  post: GeneratedPost;
  tone: Tone;
  contentType: ContentType;
}

export enum ContentType {
  ARTICLE = 'Promotion Article / Livre Blanc',
  EVENT = 'Événement / Webinar',
  PRESS_RELEASE = 'Communiqué de Presse / Corporate',
  THOUGHT_LEADERSHIP = 'Expertise / Thought Leadership',
  INTERNAL_LIFE = 'Vie d\'entreprise / Culture (HR)',
  CASE_STUDY = 'Cas Client / Success Story'
}

export enum Tone {
  PREMIUM = 'Premium & Corporate',
  EXPERT = 'Tech & Data Expert',
  VISIONARY = 'Visionnaire & Inspirant',
  ACCESSIBLE = 'Pédagogique & Clair',
  ENGAGING = 'Dynamique & Engageant'
}

export enum Length {
  SHORT = 'Teaser (< 150 mots)',
  MEDIUM = 'Standard (150-300 mots)',
  LONG = 'Long format / Analyse approfondie'
}

export enum PostFramework {
  AIDA = 'AIDA (Attention, Intérêt, Désir, Action)',
  PAS = 'PAS (Problème, Agitation, Solution)',
  STORYTELLING = 'Storytelling Narratif',
  KEY_TAKEAWAYS = 'Liste de Clés / Bullet Points',
  TEASER = 'Teaser Mystérieux (Pour clic sortant)'
}

export enum Language {
  FRENCH = 'Français',
  ENGLISH = 'English'
}

export interface AppSettings {
  sheetUrl: string;
  emailRecipient: string;
  webhookUrl?: string; // Pour Zapier/Make
  // User Profile
  userName: string;
  userEmail: string;
  userJobTitle: string;
  linkedinProfileUrl?: string; // URL du profil utilisateur
  // Memory & Style
  stylePreferences: string; // "Do's"
  antiPatterns: string; // "Don'ts"
  linkedinExamples: string; // "Past Posts context"
  // Connection States
  isGmailConnected?: boolean;
  isLinkedinConnected?: boolean;
}