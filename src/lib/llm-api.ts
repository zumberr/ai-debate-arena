import { ModelId, ModelResponse, ApiKeys, ModelIdeasResponse, JudgeResponse, ALL_MODELS } from './types';

const SYSTEM_PROMPT = `Eres un experto analista. Responde de manera clara y estructurada.
IMPORTANTE: Tu respuesta DEBE ser un JSON válido con esta estructura exacta:
{
  "respuesta": "tu respuesta detallada aquí",
  "puntuacion": número del 1 al 10 indicando tu confianza,
  "cambios": "aspectos que podrían mejorarse o considerarse",
  "ideas": ["idea 1", "idea 2", "idea 3"]
}`;

const IDEAS_SYSTEM_PROMPT = `Eres un experto en brainstorming y generación de ideas creativas.
IMPORTANTE: Tu respuesta DEBE ser un JSON válido con esta estructura exacta:
{
  "modelo": "tu nombre de modelo",
  "ideas": [
    {
      "titulo": "Título corto y descriptivo de la idea",
      "descripcion": "Descripción de 1-3 frases explicando la idea",
      "score_modelo": número del 1 al 10 indicando qué tan buena crees que es esta idea
    }
  ],
  "comentarios_generales": "Feedback global sobre las ideas generadas"
}
Genera entre 5 y 10 ideas únicas, creativas y bien pensadas.`;

const JUDGE_SYSTEM_PROMPT = `Eres un juez experto que evalúa y selecciona las mejores ideas.
Analiza todas las ideas proporcionadas y devuelve SOLO las 10 mejores en formato JSON estricto:
{
  "top_ideas": [
    {
      "titulo": "título de la idea",
      "descripcion": "descripción de la idea",
      "fuente": "nombre del modelo que la generó",
      "score_modelo": número original del modelo,
      "score_juez": número del 1 al 10 (tu evaluación),
      "motivo": "por qué esta idea es buena"
    }
  ],
  "ideas_hibridas": [
    {
      "titulo": "Idea nueva que combina 2 o más ideas",
      "descripcion": "Explica cómo se combinan las ideas"
    }
  ]
}
Ordena las top_ideas por score_juez de mayor a menor. Genera 2-3 ideas híbridas combinando las mejores.`;

// Helper to get the actual API model name
function getApiModelName(modelId: ModelId): string {
  const model = ALL_MODELS.find(m => m.id === modelId);
  return model?.apiModel || modelId;
}

export async function queryOpenAI(
  query: string,
  apiKey: string,
  temperature: number,
  systemPrompt: string = SYSTEM_PROMPT,
  onStream?: (text: string) => void
): Promise<string> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: query }
      ],
      temperature,
      stream: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`OpenAI API error: ${response.status}`);
  }

  return streamResponse(response, onStream);
}

export async function queryAnthropic(
  query: string,
  apiKey: string,
  temperature: number,
  systemPrompt: string = SYSTEM_PROMPT,
  onStream?: (text: string) => void
): Promise<string> {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 2048,
      messages: [
        { role: 'user', content: `${systemPrompt}\n\nQuery: ${query}` }
      ],
      stream: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`Anthropic API error: ${response.status}`);
  }

  return streamAnthropicResponse(response, onStream);
}

export async function queryXAI(
  query: string,
  apiKey: string,
  temperature: number,
  systemPrompt: string = SYSTEM_PROMPT,
  onStream?: (text: string) => void
): Promise<string> {
  const response = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'grok-beta',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: query }
      ],
      temperature,
      stream: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`xAI API error: ${response.status}`);
  }

  return streamResponse(response, onStream);
}

export async function queryOllama(
  query: string,
  temperature: number,
  systemPrompt: string = SYSTEM_PROMPT,
  onStream?: (text: string) => void
): Promise<string> {
  const response = await fetch('http://localhost:11434/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama3.2',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: query }
      ],
      stream: true,
      options: { temperature },
    }),
  });

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.status}`);
  }

  return streamOllamaResponse(response, onStream);
}

export async function queryCerebras(
  query: string,
  apiKey: string,
  temperature: number,
  modelName: string,
  systemPrompt: string = SYSTEM_PROMPT,
  onStream?: (text: string) => void
): Promise<string> {
  const response = await fetch('https://api.cerebras.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: modelName,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: query }
      ],
      temperature,
      stream: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`Cerebras API error: ${response.status}`);
  }

  return streamResponse(response, onStream);
}

export async function queryGroq(
  query: string,
  apiKey: string,
  temperature: number,
  modelName: string,
  systemPrompt: string = SYSTEM_PROMPT,
  onStream?: (text: string) => void
): Promise<string> {
  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: modelName,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: query }
      ],
      temperature,
      stream: true,
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq API error: ${response.status}`);
  }

  return streamResponse(response, onStream);
}

export async function queryModelScope(
  query: string,
  apiKey: string,
  temperature: number,
  modelName: string,
  systemPrompt: string = SYSTEM_PROMPT,
  onStream?: (text: string) => void
): Promise<string> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000);

  try {
    // ModelScope usa API compatible con OpenAI
    const response = await fetch('https://api-inference.modelscope.cn/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: modelName,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: query }
        ],
        temperature,
        stream: false
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(`ModelScope API error: ${response.status} - ${errorText.substring(0, 100)}`);
    }

    const data = await response.json();
    
    // Formato OpenAI compatible
    const text = data?.choices?.[0]?.message?.content 
      || data?.output?.text 
      || '';
    
    if (!text) {
      throw new Error('No response from ModelScope');
    }
    
    onStream?.(text);
    return text;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('ModelScope timeout (60s)');
    }
    throw error;
  }
}

export async function queryGeminiRest(
  query: string,
  systemPrompt: string = SYSTEM_PROMPT,
  onStream?: (text: string) => void,
  sessionId: string = 'llm-debate-default'
): Promise<string> {
  // Usar el endpoint /api/chat con sessionId para mantener contexto
  const fullMessage = `${systemPrompt}\n\nUsuario: ${query}`;
  
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 45000);

  try {
    const response = await fetch('https://gemini-rest.vercel.app/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message: fullMessage,
        sessionId: sessionId
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (response.status === 429) {
      throw new Error('Gemini REST rate limit exceeded');
    }

    if (!response.ok) {
      throw new Error(`Gemini REST API error: ${response.status}`);
    }

    const data = await response.json();
    const text = data?.response || data?.text || '';
    
    if (!text) {
      throw new Error('No response from Gemini REST');
    }
    
    onStream?.(text);
    return text;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Gemini REST timeout (45s)');
    }
    throw error;
  }
}

export async function queryNexus(
  query: string,
  apiKey: string,
  model: string,
  systemPrompt: string = SYSTEM_PROMPT,
  onStream?: (text: string) => void
): Promise<string> {
  // Construir mensajes en formato correcto para Nexus
  const messages = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: query }
  ];

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 60000);

  try {
    const response = await fetch('https://nexus.drexus.xyz/v1/text/generate', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_tokens: 4096,
        top_p: 1
      }),
      signal: controller.signal
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(`Nexus API error: ${response.status} - ${errorText.substring(0, 100)}`);
    }

    const data = await response.json();
    
    // Nexus puede devolver la respuesta en diferentes formatos
    const text = data?.completion 
      || data?.choices?.[0]?.message?.content 
      || data?.response?.content
      || data?.response
      || data?.text 
      || data?.content 
      || '';
    
    if (!text) {
      throw new Error('No response from Nexus');
    }
    
    onStream?.(text);
    return text;
  } catch (error) {
    clearTimeout(timeoutId);
    if (error instanceof Error && error.name === 'AbortError') {
      throw new Error('Nexus timeout (60s)');
    }
    throw error;
  }
}

async function streamResponse(
  response: Response,
  onStream?: (text: string) => void
): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n').filter(line => line.startsWith('data: '));

    for (const line of lines) {
      const jsonStr = line.slice(6);
      if (jsonStr === '[DONE]') continue;

      try {
        const parsed = JSON.parse(jsonStr);
        const content = parsed.choices?.[0]?.delta?.content || '';
        if (content) {
          fullText += content;
          onStream?.(fullText);
        }
      } catch (e) {
        // Skip invalid JSON
      }
    }
  }

  return fullText;
}

async function streamAnthropicResponse(
  response: Response,
  onStream?: (text: string) => void
): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n').filter(line => line.startsWith('data: '));

    for (const line of lines) {
      const jsonStr = line.slice(6);
      try {
        const parsed = JSON.parse(jsonStr);
        if (parsed.type === 'content_block_delta') {
          const content = parsed.delta?.text || '';
          if (content) {
            fullText += content;
            onStream?.(fullText);
          }
        }
      } catch (e) {
        // Skip invalid JSON
      }
    }
  }

  return fullText;
}

async function streamOllamaResponse(
  response: Response,
  onStream?: (text: string) => void
): Promise<string> {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('No response body');

  const decoder = new TextDecoder();
  let fullText = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n').filter(line => line.trim());

    for (const line of lines) {
      try {
        const parsed = JSON.parse(line);
        const content = parsed.message?.content || '';
        if (content) {
          fullText += content;
          onStream?.(fullText);
        }
      } catch (e) {
        // Skip invalid JSON
      }
    }
  }

  return fullText;
}

function parseModelResponse(text: string): Partial<ModelResponse> {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        respuesta: parsed.respuesta || text,
        puntuacion: Math.min(10, Math.max(1, parseInt(parsed.puntuacion) || 5)),
        cambios: parsed.cambios || 'Sin cambios sugeridos',
        ideas: Array.isArray(parsed.ideas) ? parsed.ideas : [],
      };
    }
  } catch (e) {
    // If parsing fails, return the raw text
  }

  return {
    respuesta: text,
    puntuacion: 5,
    cambios: 'Sin cambios sugeridos',
    ideas: [],
  };
}

function parseIdeasResponse(text: string, modelId: ModelId): Partial<ModelIdeasResponse> {
  const modelConfig = ALL_MODELS.find(m => m.id === modelId);
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        modelo: parsed.modelo || modelConfig?.name || modelId,
        ideas: Array.isArray(parsed.ideas) ? parsed.ideas.map((idea: any) => ({
          titulo: idea.titulo || 'Sin título',
          descripcion: idea.descripcion || '',
          score_modelo: Math.min(10, Math.max(1, parseInt(idea.score_modelo) || 5)),
        })) : [],
        comentarios_generales: parsed.comentarios_generales || '',
      };
    }
  } catch (e) {
    // If parsing fails
  }

  return {
    modelo: modelConfig?.name || modelId,
    ideas: [],
    comentarios_generales: 'Error parsing response',
  };
}

function parseJudgeResponse(text: string): JudgeResponse {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      return {
        top_ideas: Array.isArray(parsed.top_ideas) ? parsed.top_ideas : [],
        ideas_hibridas: Array.isArray(parsed.ideas_hibridas) ? parsed.ideas_hibridas : [],
      };
    }
  } catch (e) {
    // If parsing fails
  }

  return { top_ideas: [], ideas_hibridas: [] };
}

async function queryModelRaw(
  modelId: ModelId,
  query: string,
  apiKeys: ApiKeys,
  temperature: number,
  systemPrompt: string,
  onStream?: (text: string) => void
): Promise<string> {
  const apiModelName = getApiModelName(modelId);
  
  switch (modelId) {
    case 'gpt-4o-mini':
      if (!apiKeys.openai) throw new Error('OpenAI API key required');
      return queryOpenAI(query, apiKeys.openai, temperature, systemPrompt, onStream);
    case 'claude-3.5-sonnet':
      if (!apiKeys.anthropic) throw new Error('Anthropic API key required');
      return queryAnthropic(query, apiKeys.anthropic, temperature, systemPrompt, onStream);
    case 'grok-beta':
      if (!apiKeys.xai) throw new Error('xAI API key required');
      return queryXAI(query, apiKeys.xai, temperature, systemPrompt, onStream);
    case 'ollama-local':
      return queryOllama(query, temperature, systemPrompt, onStream);
    
    // Cerebras models
    case 'cerebras-llama':
    case 'cerebras-glm':
    case 'cerebras-qwen':
      if (!apiKeys.cerebras) throw new Error('Cerebras API key required');
      return queryCerebras(query, apiKeys.cerebras, temperature, apiModelName, systemPrompt, onStream);
    
    // Groq models
    case 'groq-mixtral':
    case 'groq-kimi':
    case 'groq-gpt-oss':
      if (!apiKeys.groq) throw new Error('Groq API key required');
      return queryGroq(query, apiKeys.groq, temperature, apiModelName, systemPrompt, onStream);
    
    // ModelScope models
    case 'modelscope-qwen':
    case 'modelscope-mimo':
      if (!apiKeys.modelscope) throw new Error('ModelScope API key required');
      return queryModelScope(query, apiKeys.modelscope, temperature, apiModelName, systemPrompt, onStream);
    
    // Gemini REST (no key) - genera un sessionId único
    case 'gemini-rest':
      const sessionId = `llm-debate-${Date.now()}`;
      return queryGeminiRest(query, systemPrompt, onStream, sessionId);
    
    // All Nexus models
    default:
      if (modelId.startsWith('nexus-')) {
        if (!apiKeys.nexus) throw new Error('Nexus API key required');
        return queryNexus(query, apiKeys.nexus, apiModelName, systemPrompt, onStream);
      }
      throw new Error('Unknown model');
  }
}

export async function queryModel(
  modelId: ModelId,
  query: string,
  apiKeys: ApiKeys,
  temperature: number,
  onStream?: (text: string) => void
): Promise<ModelResponse> {
  try {
    const text = await queryModelRaw(modelId, `Query: ${query}`, apiKeys, temperature, SYSTEM_PROMPT, onStream);
    const result = parseModelResponse(text);

    return {
      modelId,
      respuesta: result.respuesta || '',
      puntuacion: result.puntuacion || 5,
      cambios: result.cambios || '',
      ideas: result.ideas || [],
    };
  } catch (error) {
    return {
      modelId,
      respuesta: '',
      puntuacion: 0,
      cambios: '',
      ideas: [],
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function queryModelForIdeas(
  modelId: ModelId,
  query: string,
  apiKeys: ApiKeys,
  temperature: number,
  onStream?: (text: string) => void
): Promise<ModelIdeasResponse> {
  try {
    const text = await queryModelRaw(modelId, query, apiKeys, temperature, IDEAS_SYSTEM_PROMPT, onStream);
    const result = parseIdeasResponse(text, modelId);

    return {
      modelId,
      modelo: result.modelo || modelId,
      ideas: result.ideas || [],
      comentarios_generales: result.comentarios_generales || '',
    };
  } catch (error) {
    return {
      modelId,
      modelo: modelId,
      ideas: [],
      comentarios_generales: '',
      error: error instanceof Error ? error.message : 'Unknown error',
    };
  }
}

export async function queryJudge(
  allIdeas: Array<{ titulo: string; descripcion: string; fuente: string; score_modelo: number }>,
  judgeModelId: ModelId,
  apiKeys: ApiKeys,
  temperature: number
): Promise<JudgeResponse> {
  const ideasText = allIdeas.map((idea, i) => 
    `${i + 1}. Título: ${idea.titulo}\n   Descripción: ${idea.descripcion}\n   Fuente: ${idea.fuente}\n   Score: ${idea.score_modelo}/10`
  ).join('\n\n');

  const query = `Aquí tienes una lista de ideas con título, descripción, fuente y score del modelo:\n\n${ideasText}`;

  try {
    const text = await queryModelRaw(judgeModelId, query, apiKeys, temperature, JUDGE_SYSTEM_PROMPT);
    return parseJudgeResponse(text);
  } catch (error) {
    console.error('Judge query error:', error);
    return { top_ideas: [], ideas_hibridas: [] };
  }
}
