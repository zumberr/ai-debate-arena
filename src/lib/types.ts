export type ModelId = 'gpt-4o-mini' | 'claude-3.5-sonnet' | 'grok-beta' | 'ollama-local';

export interface ModelConfig {
  id: ModelId;
  name: string;
  provider: 'openai' | 'anthropic' | 'xai' | 'ollama';
  color: string;
  icon: string;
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
}

export const MODELS: ModelConfig[] = [
  { id: 'gpt-4o-mini', name: 'GPT-4o Mini', provider: 'openai', color: '#10a37f', icon: '🧠' },
  { id: 'claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'anthropic', color: '#cc785c', icon: '🎭' },
  { id: 'grok-beta', name: 'Grok Beta', provider: 'xai', color: '#1da1f2', icon: '⚡' },
  { id: 'ollama-local', name: 'Ollama Local', provider: 'ollama', color: '#7c3aed', icon: '🏠' },
];
