// Original model IDs + new providers
export type ModelId = 
  | 'gpt-4o-mini' 
  | 'claude-3.5-sonnet' 
  | 'grok-beta' 
  | 'ollama-local'
  | 'cerebras-llama'
  | 'groq-mixtral'
  | 'modelscope-qwen'
  | 'gemini-rest'
  | 'nexus-gemini'
  | 'nexus-gpt4'
  | 'nexus-claude'
  | 'nexus-deepseek'
  | 'nexus-llama';

export type Provider = 
  | 'openai' 
  | 'anthropic' 
  | 'xai' 
  | 'ollama'
  | 'cerebras'
  | 'groq'
  | 'modelscope'
  | 'gemini-rest'
  | 'nexus';

export interface ModelConfig {
  id: ModelId;
  name: string;
  provider: Provider;
  color: string;
  icon: string;
  requiresKey: boolean;
}

export interface ModelResponse {
  modelId: ModelId;
  respuesta: string;
  puntuacion: number;
  cambios: string;
  ideas: string[];
  loading?: boolean;
  error?: string;
}

export interface ApiKeys {
  openai: string;
  anthropic: string;
  xai: string;
  cerebras: string;
  groq: string;
  modelscope: string;
  nexus: string;
}

// Ideas Mode Types
export interface IdeaItem {
  titulo: string;
  descripcion: string;
  score_modelo: number;
}

export interface ModelIdeasResponse {
  modelId: ModelId;
  modelo: string;
  ideas: IdeaItem[];
  comentarios_generales: string;
  loading?: boolean;
  error?: string;
}

export interface TopIdea {
  titulo: string;
  descripcion: string;
  fuente: string;
  score_modelo: number;
  score_juez: number;
  motivo: string;
}

export interface HybridIdea {
  titulo: string;
  descripcion: string;
}

export interface JudgeResponse {
  top_ideas: TopIdea[];
  ideas_hibridas: HybridIdea[];
}

// Primary models - shown in main selector
export const MODELS: ModelConfig[] = [
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'openai', color: '#10a37f', icon: '🧠', requiresKey: true },
  { id: 'claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'anthropic', color: '#cc785c', icon: '🎭', requiresKey: true },
  { id: 'grok-beta', name: 'Grok Beta', provider: 'xai', color: '#1da1f2', icon: '⚡', requiresKey: true },
  { id: 'ollama-local', name: 'Ollama Local', provider: 'ollama', color: '#7c3aed', icon: '🏠', requiresKey: false },
];

// Extended models - shown in settings
export const EXTENDED_MODELS: ModelConfig[] = [
  { id: 'cerebras-llama', name: 'Cerebras Llama', provider: 'cerebras', color: '#ff6b35', icon: '🧪', requiresKey: true },
  { id: 'groq-mixtral', name: 'Groq Mixtral', provider: 'groq', color: '#f55036', icon: '🚀', requiresKey: true },
  { id: 'modelscope-qwen', name: 'ModelScope Qwen', provider: 'modelscope', color: '#6366f1', icon: '🔬', requiresKey: true },
  { id: 'gemini-rest', name: 'Gemini REST', provider: 'gemini-rest', color: '#4285f4', icon: '💎', requiresKey: false },
  { id: 'nexus-gemini', name: 'Nexus Gemini', provider: 'nexus', color: '#34a853', icon: '🌐', requiresKey: true },
  { id: 'nexus-gpt4', name: 'Nexus GPT-4', provider: 'nexus', color: '#10a37f', icon: '🌐', requiresKey: true },
  { id: 'nexus-claude', name: 'Nexus Claude', provider: 'nexus', color: '#cc785c', icon: '🌐', requiresKey: true },
  { id: 'nexus-deepseek', name: 'Nexus DeepSeek', provider: 'nexus', color: '#0ea5e9', icon: '🌐', requiresKey: true },
  { id: 'nexus-llama', name: 'Nexus Llama', provider: 'nexus', color: '#8b5cf6', icon: '🌐', requiresKey: true },
];

export const ALL_MODELS: ModelConfig[] = [...MODELS, ...EXTENDED_MODELS];

export type AppMode = 'debate' | 'ideas';
