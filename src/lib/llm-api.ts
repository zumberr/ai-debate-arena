import { ModelId, ModelResponse, ApiKeys } from './types';

const SYSTEM_PROMPT = `Eres un experto analista. Responde de manera clara y estructurada.
IMPORTANTE: Tu respuesta DEBE ser un JSON válido con esta estructura exacta:
{
  "respuesta": "tu respuesta detallada aquí",
  "puntuacion": número del 1 al 10 indicando tu confianza,
  "cambios": "aspectos que podrían mejorarse o considerarse",
  "ideas": ["idea 1", "idea 2", "idea 3"]
}`;

export async function queryOpenAI(
  query: string,
  apiKey: string,
  temperature: number,
  onStream?: (text: string) => void
): Promise<Partial<ModelResponse>> {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Query: ${query}` }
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
  onStream?: (text: string) => void
): Promise<Partial<ModelResponse>> {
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
        { role: 'user', content: `${SYSTEM_PROMPT}\n\nQuery: ${query}` }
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
  onStream?: (text: string) => void
): Promise<Partial<ModelResponse>> {
  const response = await fetch('https://api.x.ai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'grok-beta',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Query: ${query}` }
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
  onStream?: (text: string) => void
): Promise<Partial<ModelResponse>> {
  const response = await fetch('http://localhost:11434/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama3.2',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: `Query: ${query}` }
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

async function streamResponse(
  response: Response,
  onStream?: (text: string) => void
): Promise<Partial<ModelResponse>> {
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

  return parseModelResponse(fullText);
}

async function streamAnthropicResponse(
  response: Response,
  onStream?: (text: string) => void
): Promise<Partial<ModelResponse>> {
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

  return parseModelResponse(fullText);
}

async function streamOllamaResponse(
  response: Response,
  onStream?: (text: string) => void
): Promise<Partial<ModelResponse>> {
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

  return parseModelResponse(fullText);
}

function parseModelResponse(text: string): Partial<ModelResponse> {
  try {
    // Try to extract JSON from the response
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

export async function queryModel(
  modelId: ModelId,
  query: string,
  apiKeys: ApiKeys,
  temperature: number,
  onStream?: (text: string) => void
): Promise<ModelResponse> {
  try {
    let result: Partial<ModelResponse>;

    switch (modelId) {
      case 'gpt-4o-mini':
        if (!apiKeys.openai) throw new Error('OpenAI API key required');
        result = await queryOpenAI(query, apiKeys.openai, temperature, onStream);
        break;
      case 'claude-3.5-sonnet':
        if (!apiKeys.anthropic) throw new Error('Anthropic API key required');
        result = await queryAnthropic(query, apiKeys.anthropic, temperature, onStream);
        break;
      case 'grok-beta':
        if (!apiKeys.xai) throw new Error('xAI API key required');
        result = await queryXAI(query, apiKeys.xai, temperature, onStream);
        break;
      case 'ollama-local':
        result = await queryOllama(query, temperature, onStream);
        break;
      default:
        throw new Error('Unknown model');
    }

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
