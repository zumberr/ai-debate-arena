// Original model IDs + new providers
export type ModelId = 
  | 'gpt-4o-mini' 
  | 'claude-3.5-sonnet' 
  | 'grok-beta' 
  | 'ollama-local'
  // Cerebras models
  | 'cerebras-llama'
  | 'cerebras-glm'
  | 'cerebras-qwen'
  // Groq models
  | 'groq-mixtral'
  | 'groq-kimi'
  | 'groq-gpt-oss'
  // ModelScope models
  | 'modelscope-qwen'
  | 'modelscope-mimo'
  // Gemini REST
  | 'gemini-rest'
  // Nexus models
  | 'nexus-claude-opus'
  | 'nexus-llama-maverick'
  | 'nexus-llama-vision'
  | 'nexus-llama-405b'
  | 'nexus-llama-70b'
  | 'nexus-mistral-small'
  | 'nexus-mixtral'
  | 'nexus-qwen3-235b'
  | 'nexus-qwen-coder'
  | 'nexus-gemini-flash'
  | 'nexus-gemini-flash-lite'
  | 'nexus-gemini-2-flash'
  | 'nexus-gemini-2-lite'
  | 'nexus-gemma-7b'
  | 'nexus-gemma-2-9b'
  | 'nexus-gpt4'
  | 'nexus-gpt4o-mini'
  | 'nexus-gpt5-mini'
  | 'nexus-gpt5-nano'
  | 'nexus-grok3'
  | 'nexus-grok3-mini'
  | 'nexus-deepseek-r1'
  | 'nexus-deepseek-v3'
  | 'nexus-gpt-oss-120b'
  | 'nexus-gpt-oss-20b'
  | 'nexus-phind'
  | 'nexus-kimi-k2'
  | 'nexus-minimax'
  | 'nexus-gemini3-preview'
  | 'nexus-nemotron'
  | 'nexus-glm'
  | 'nexus-mistral-medium'
  | 'nexus-mistral-large'
  | 'nexus-codestral'
  | 'nexus-pixtral'
  | 'nexus-open-mistral'
  | 'nexus-ministral'
  | 'nexus-mistral-creative'
  | 'nexus-magistral-small'
  | 'nexus-magistral-medium';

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
  apiModel?: string; // The actual model name to send to the API
  tags?: string[];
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

// Cerebras models
export const CEREBRAS_MODELS: ModelConfig[] = [
  { id: 'cerebras-llama', name: 'Llama 3.1 8B', provider: 'cerebras', color: '#ff6b35', icon: '🧪', requiresKey: true, apiModel: 'llama3.1-8b' },
  { id: 'cerebras-glm', name: 'GLM 4.6', provider: 'cerebras', color: '#ff6b35', icon: '🧪', requiresKey: true, apiModel: 'zai-glm-4.6' },
  { id: 'cerebras-qwen', name: 'Qwen 3 235B', provider: 'cerebras', color: '#ff6b35', icon: '🧪', requiresKey: true, apiModel: 'qwen-3-235b-a22b-instruct-2507' },
];

// Groq models
export const GROQ_MODELS: ModelConfig[] = [
  { id: 'groq-mixtral', name: 'Mixtral 8x7B', provider: 'groq', color: '#f55036', icon: '🚀', requiresKey: true, apiModel: 'mixtral-8x7b-32768' },
  { id: 'groq-kimi', name: 'Kimi K2 Instruct', provider: 'groq', color: '#f55036', icon: '🚀', requiresKey: true, apiModel: 'moonshotai/kimi-k2-instruct-0905' },
  { id: 'groq-gpt-oss', name: 'GPT-OSS 120B', provider: 'groq', color: '#f55036', icon: '🚀', requiresKey: true, apiModel: 'openai/gpt-oss-120b' },
];

// ModelScope models
export const MODELSCOPE_MODELS: ModelConfig[] = [
  { id: 'modelscope-qwen', name: 'Qwen Turbo', provider: 'modelscope', color: '#6366f1', icon: '🔬', requiresKey: true, apiModel: 'Qwen/Qwen-Turbo' },
  { id: 'modelscope-mimo', name: 'MiMo-V2-Flash', provider: 'modelscope', color: '#6366f1', icon: '🔬', requiresKey: true, apiModel: 'XiaomiMiMo/MiMo-V2-Flash' },
];

// Gemini REST (no key needed)
export const GEMINI_REST_MODELS: ModelConfig[] = [
  { id: 'gemini-rest', name: 'Gemini REST', provider: 'gemini-rest', color: '#4285f4', icon: '💎', requiresKey: false },
];

// Nexus models - full list for user selection
export const NEXUS_MODELS: ModelConfig[] = [
  // Anthropic
  { id: 'nexus-claude-opus', name: 'Claude Opus 4.5', provider: 'nexus', color: '#cc785c', icon: '🌐', requiresKey: true, apiModel: 'claude-opus-4-5-20251101', tags: ['Anthropic', 'Reasoning'] },
  // Meta AI
  { id: 'nexus-llama-maverick', name: 'Llama 4 Maverick', provider: 'nexus', color: '#0668E1', icon: '🌐', requiresKey: true, apiModel: 'llama-4-maverick-17b-128e-instruct', tags: ['Meta', 'New'] },
  { id: 'nexus-llama-vision', name: 'Llama 3.2 90B Vision', provider: 'nexus', color: '#0668E1', icon: '🌐', requiresKey: true, apiModel: 'llama-3.2-90b-vision-instruct', tags: ['Meta', 'Vision'] },
  { id: 'nexus-llama-405b', name: 'Llama 3.1 405B', provider: 'nexus', color: '#0668E1', icon: '🌐', requiresKey: true, apiModel: 'llama-3.1-405b-instruct', tags: ['Meta', 'Large'] },
  { id: 'nexus-llama-70b', name: 'Llama 3.3 70B', provider: 'nexus', color: '#0668E1', icon: '🌐', requiresKey: true, apiModel: 'llama-3.3-70b-instruct', tags: ['Meta'] },
  // Mistral AI
  { id: 'nexus-mistral-small', name: 'Mistral Small 24B', provider: 'nexus', color: '#ff7000', icon: '🌐', requiresKey: true, apiModel: 'mistral-small-24b-instruct', tags: ['Mistral'] },
  { id: 'nexus-mixtral', name: 'Mixtral 8x22B', provider: 'nexus', color: '#ff7000', icon: '🌐', requiresKey: true, apiModel: 'mixtral-8x22b', tags: ['Mistral', 'MoE'] },
  { id: 'nexus-mistral-medium', name: 'Mistral Medium', provider: 'nexus', color: '#ff7000', icon: '🌐', requiresKey: true, apiModel: 'mistral-medium-latest', tags: ['Mistral'] },
  { id: 'nexus-mistral-large', name: 'Mistral Large', provider: 'nexus', color: '#ff7000', icon: '🌐', requiresKey: true, apiModel: 'mistral-large-latest', tags: ['Mistral', 'Large'] },
  { id: 'nexus-codestral', name: 'Codestral', provider: 'nexus', color: '#ff7000', icon: '🌐', requiresKey: true, apiModel: 'codestral-latest', tags: ['Mistral', 'Code'] },
  { id: 'nexus-pixtral', name: 'Pixtral Large', provider: 'nexus', color: '#ff7000', icon: '🌐', requiresKey: true, apiModel: 'mistral-large-pixtral-2411', tags: ['Mistral', 'Vision'] },
  { id: 'nexus-open-mistral', name: 'Open Mistral 7B', provider: 'nexus', color: '#ff7000', icon: '🌐', requiresKey: true, apiModel: 'open-mistral-7b', tags: ['Mistral', 'Open'] },
  { id: 'nexus-ministral', name: 'Ministral 8B', provider: 'nexus', color: '#ff7000', icon: '🌐', requiresKey: true, apiModel: 'ministral-8b-latest', tags: ['Mistral', 'Compact'] },
  { id: 'nexus-mistral-creative', name: 'Mistral Creative', provider: 'nexus', color: '#ff7000', icon: '🌐', requiresKey: true, apiModel: 'labs-mistral-small-creative', tags: ['Mistral', 'Creative'] },
  { id: 'nexus-magistral-small', name: 'Magistral Small', provider: 'nexus', color: '#ff7000', icon: '🌐', requiresKey: true, apiModel: 'magistral-small-latest', tags: ['Mistral', 'Reasoning'] },
  { id: 'nexus-magistral-medium', name: 'Magistral Medium', provider: 'nexus', color: '#ff7000', icon: '🌐', requiresKey: true, apiModel: 'magistral-medium-latest', tags: ['Mistral', 'Reasoning'] },
  // Qwen / Alibaba
  { id: 'nexus-qwen3-235b', name: 'Qwen3 235B', provider: 'nexus', color: '#6366f1', icon: '🌐', requiresKey: true, apiModel: 'qwen3-235b-a22b', tags: ['Qwen', 'Large'] },
  { id: 'nexus-qwen-coder', name: 'Qwen2.5 Coder 32B', provider: 'nexus', color: '#6366f1', icon: '🌐', requiresKey: true, apiModel: 'qwen2.5-coder-32b', tags: ['Qwen', 'Code'] },
  // Google
  { id: 'nexus-gemini-flash', name: 'Gemini 2.5 Flash', provider: 'nexus', color: '#34a853', icon: '🌐', requiresKey: true, apiModel: 'gemini-2.5-flash', tags: ['Google', 'Vision'] },
  { id: 'nexus-gemini-flash-lite', name: 'Gemini 2.5 Flash Lite', provider: 'nexus', color: '#34a853', icon: '🌐', requiresKey: true, apiModel: 'gemini-2.5-flash-lite', tags: ['Google', 'Fast'] },
  { id: 'nexus-gemini-2-flash', name: 'Gemini 2.0 Flash', provider: 'nexus', color: '#34a853', icon: '🌐', requiresKey: true, apiModel: 'gemini-2.0-flash', tags: ['Google'] },
  { id: 'nexus-gemini-2-lite', name: 'Gemini 2.0 Flash Lite', provider: 'nexus', color: '#34a853', icon: '🌐', requiresKey: true, apiModel: 'gemini-2.0-flash-lite', tags: ['Google', 'Fast'] },
  { id: 'nexus-gemma-7b', name: 'Gemma 7B', provider: 'nexus', color: '#34a853', icon: '🌐', requiresKey: true, apiModel: 'gemma-7b', tags: ['Google', 'Open'] },
  { id: 'nexus-gemma-2-9b', name: 'Gemma 2 9B', provider: 'nexus', color: '#34a853', icon: '🌐', requiresKey: true, apiModel: 'gemma-2-9b', tags: ['Google', 'Open'] },
  { id: 'nexus-gemini3-preview', name: 'Gemini 3 Flash Preview', provider: 'nexus', color: '#34a853', icon: '🌐', requiresKey: true, apiModel: 'gemini-3-flash-preview', tags: ['Google', 'Preview'] },
  // OpenAI
  { id: 'nexus-gpt4', name: 'GPT-4', provider: 'nexus', color: '#10a37f', icon: '🌐', requiresKey: true, apiModel: 'gpt-4', tags: ['OpenAI', 'Reasoning'] },
  { id: 'nexus-gpt4o-mini', name: 'GPT-4o Mini', provider: 'nexus', color: '#10a37f', icon: '🌐', requiresKey: true, apiModel: 'gpt-4o-mini', tags: ['OpenAI', 'Fast'] },
  { id: 'nexus-gpt5-mini', name: 'GPT-5 Mini', provider: 'nexus', color: '#10a37f', icon: '🌐', requiresKey: true, apiModel: 'gpt-5-mini', tags: ['OpenAI', 'New'] },
  { id: 'nexus-gpt5-nano', name: 'GPT-5 Nano', provider: 'nexus', color: '#10a37f', icon: '🌐', requiresKey: true, apiModel: 'gpt-5-nano', tags: ['OpenAI', 'Fast'] },
  // xAI
  { id: 'nexus-grok3', name: 'Grok 3', provider: 'nexus', color: '#1da1f2', icon: '🌐', requiresKey: true, apiModel: 'grok-3', tags: ['xAI', 'Reasoning'] },
  { id: 'nexus-grok3-mini', name: 'Grok 3 Mini', provider: 'nexus', color: '#1da1f2', icon: '🌐', requiresKey: true, apiModel: 'grok-3-mini', tags: ['xAI', 'Fast'] },
  // DeepSeek
  { id: 'nexus-deepseek-r1', name: 'DeepSeek R1', provider: 'nexus', color: '#0ea5e9', icon: '🌐', requiresKey: true, apiModel: 'deepseek-r1', tags: ['DeepSeek', 'Reasoning'] },
  { id: 'nexus-deepseek-v3', name: 'DeepSeek V3.1', provider: 'nexus', color: '#0ea5e9', icon: '🌐', requiresKey: true, apiModel: 'deepseek-v3.1', tags: ['DeepSeek', 'Thinking'] },
  // Open Source
  { id: 'nexus-gpt-oss-120b', name: 'GPT-OSS 120B', provider: 'nexus', color: '#8b5cf6', icon: '🌐', requiresKey: true, apiModel: 'gpt-oss-120b', tags: ['Open Source', 'Large'] },
  { id: 'nexus-gpt-oss-20b', name: 'GPT-OSS 20B', provider: 'nexus', color: '#8b5cf6', icon: '🌐', requiresKey: true, apiModel: 'gpt-oss-20b', tags: ['Open Source'] },
  // Phind
  { id: 'nexus-phind', name: 'Phind 90B', provider: 'nexus', color: '#22c55e', icon: '🌐', requiresKey: true, apiModel: 'phind-90b', tags: ['Phind', 'Code'] },
  // Moonshot
  { id: 'nexus-kimi-k2', name: 'Kimi K2', provider: 'nexus', color: '#f59e0b', icon: '🌐', requiresKey: true, apiModel: 'kimi-k2', tags: ['Moonshot', 'Reasoning'] },
  // MiniMax
  { id: 'nexus-minimax', name: 'MiniMax M2', provider: 'nexus', color: '#ec4899', icon: '🌐', requiresKey: true, apiModel: 'minimax-m2', tags: ['MiniMax', 'Multilingual'] },
  // NVIDIA
  { id: 'nexus-nemotron', name: 'Nemotron 3 Nano', provider: 'nexus', color: '#76b900', icon: '🌐', requiresKey: true, apiModel: 'nemotron-3-nano', tags: ['NVIDIA', 'Efficient'] },
  // Zhipu AI
  { id: 'nexus-glm', name: 'GLM 4.6', provider: 'nexus', color: '#3b82f6', icon: '🌐', requiresKey: true, apiModel: 'glm-4.6', tags: ['Zhipu', 'ChatGLM'] },
];

// Extended models for settings dialog (grouped)
export const EXTENDED_MODELS: ModelConfig[] = [
  ...CEREBRAS_MODELS,
  ...GROQ_MODELS,
  ...MODELSCOPE_MODELS,
  ...GEMINI_REST_MODELS,
  ...NEXUS_MODELS,
];

export const ALL_MODELS: ModelConfig[] = [...MODELS, ...EXTENDED_MODELS];

export type AppMode = 'debate' | 'ideas';
