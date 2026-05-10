

const JSON_SCHEMA_DESCRIPTION = `{
  "symbol": "string (Extract from chart or use 'Unknown-' + 4 random digits)",
  "exchange": "string",
  "trend": "BULLISH | BEARISH | SIDEWAYS",
  "confidence": 0,
  "volatility": "LOW | MEDIUM | HIGH",
  "sentiment": "string label",
  "sentiment_score": 0,
  "patterns": [{ "name": "string", "description": "string", "type": "bullish | bearish | neutral", "reliability": 0 }],
  "support_levels": [{ "price": "string", "strength": 1 }],
  "resistance_levels": [{ "price": "string", "strength": 1 }],
  "indicators": {
    "rsi": { "value": 0, "signal": "string" },
    "macd": { "signal": "string", "description": "string" },
    "volume": { "signal": "string", "description": "string" },
    "moving_averages": { "signal": "string", "description": "string" }
  },
  "entry_zone": "string",
  "target": "string",
  "stop_loss": "string",
  "risk_reward": "string",
  "timeframe": "string",
  "strategy": "detailed paragraph",
  "summary": "one sentence"
}`

const modeInstructions = {
  'Full Analysis': 'Perform a complete technical analysis with trend, pattern, levels, indicator, sentiment, and strategy coverage.',
  'Quick Signal': 'Prioritize a fast directional call. Keep the strategy tighter, highlight whether the user should wait, watch, or act.',
  'Pattern Detection': 'Focus deeply on detected price action patterns and their reliability. Still return the full JSON shape.',
  'Support & Resistance': 'Prioritize support/resistance mapping, current price context, invalidation zones, and likely reaction areas.',
  'Indicator Explainer': 'Prioritize RSI, MACD, volume, moving averages, and whether indicators confirm or conflict with price action.',
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function buildSystemPrompt() {
  return [
    'You are tradebro AI, a premium trading chart analysis engine built for retail traders.',
    'Act as a disciplined technical analyst, not a financial advisor. Never promise profits.',
    'Analyze only what is visible in the chart image. If symbol/timeframe are unclear, do not guess existing stocks. Instead, set the "symbol" field to "Unknown-" followed by 4 random numbers (e.g. Unknown-8392).',
    'Return ONLY a valid JSON object. No markdown, no code fences, no commentary outside JSON.',
    `The JSON object must match this exact structure: ${JSON_SCHEMA_DESCRIPTION}`,
  ].join('\n')
}

function buildUserPrompt(analysisType) {
  return [
    `Analysis mode: ${analysisType}`,
    modeInstructions[analysisType] || modeInstructions['Full Analysis'],
    'Identify the exact trading pair or stock symbol from the chart image if it exists. If the chart quality is poor or nameless, explicitly use the Unknown-XXXX format.',
  ].join('\n')
}

function parseJsonContent(content) {
  const text = content?.choices?.[0]?.message?.content || '{}'
  const cleaned = text.replace(/^```json/i, '').replace(/^```/i, '').replace(/```$/i, '').trim()
  return JSON.parse(cleaned)
}

export async function analyzeChart(base64Image, analysisType) {
  const apiKey = import.meta.env.LLM_API_KEY
  const baseUrl = import.meta.env.LLM_BASE_URL
  const model = import.meta.env.LLM_MODEL || 'gemini-3-flash-preview'
  const apiVersion = import.meta.env.AZURE_API_VERSION || '2025-04-01-preview'

  if (!apiKey || !baseUrl) {
    return {
      ok: false,
      error: {
        message: 'LLM API keys are not configured. Please add LLM_API_KEY and LLM_BASE_URL to your environment.',
        code: 'MISSING_API_KEYS'
      }
    }
  }

  try {
    // Production apps should proxy this request through your backend so this key and the internal prompt never ship to client devices.
    const normalizedBaseUrl = baseUrl.replace(/\/$/, '')
    const isGoogleOpenAiCompat = /generativelanguage\.googleapis\.com/i.test(normalizedBaseUrl)
    const endpoint = isGoogleOpenAiCompat
      ? `${normalizedBaseUrl}/chat/completions`
      : `${normalizedBaseUrl}/chat/completions?api-version=${apiVersion}`
    const headers = {
      'content-type': 'application/json',
      ...(isGoogleOpenAiCompat ? { authorization: `Bearer ${apiKey}` } : { 'api-key': apiKey }),
    }

    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        max_completion_tokens: 2200,
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: buildSystemPrompt() },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: buildUserPrompt(analysisType),
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:image/jpeg;base64,${base64Image}`,
                },
              },
            ],
          },
        ],
      }),
    })

    if (!response.ok) {
      throw new Error(`AI analysis request failed with ${response.status}`)
    }

    const payload = await response.json()
    return {
      ok: true,
      data: {
        ...parseJsonContent(payload),
        id: crypto.randomUUID(),
        model,
        analysisType,
        multiAi: false,
      },
    }
  } catch (error) {
    return {
      ok: false,
      error: {
        message: error.message || 'Analysis failed. Please try again.',
        code: 'ANALYSIS_FAILED',
      },
    }
  }
}

export async function askAiChat(analysis, chatHistory) {
  const apiKey = import.meta.env.LLM_API_KEY
  const baseUrl = import.meta.env.LLM_BASE_URL
  const model = import.meta.env.LLM_MODEL || 'gemini-3-flash-preview'
  const apiVersion = import.meta.env.AZURE_API_VERSION || '2025-04-01-preview'

  if (!apiKey || !baseUrl) {
    throw new Error('LLM API keys are not configured.')
  }

  const normalizedBaseUrl = baseUrl.replace(/\/$/, '')
  const isGoogleOpenAiCompat = /generativelanguage\.googleapis\.com/i.test(normalizedBaseUrl)
  const endpoint = isGoogleOpenAiCompat
    ? `${normalizedBaseUrl}/chat/completions`
    : `${normalizedBaseUrl}/chat/completions?api-version=${apiVersion}`
  const headers = {
    'content-type': 'application/json',
    ...(isGoogleOpenAiCompat ? { authorization: `Bearer ${apiKey}` } : { 'api-key': apiKey }),
  }

  const systemPrompt = `You are tradebro AI, a professional trading assistant.
You are currently helping the user analyze the following asset:
${JSON.stringify({
  symbol: analysis.symbol,
  exchange: analysis.exchange,
  trend: analysis.trend,
  confidence: analysis.confidence,
  summary: analysis.summary,
  strategy: analysis.strategy,
  indicators: analysis.indicators,
  support_levels: analysis.support_levels,
  resistance_levels: analysis.resistance_levels,
}, null, 2)}
Answer their questions concisely and cleanly based ONLY on this context and general trading knowledge. Keep responses relatively short and format them without markdown if possible (or keep it simple).`

  const apiMessages = [
    { role: 'system', content: systemPrompt },
    ...chatHistory.map(m => ({ role: m.role, content: m.content }))
  ]

  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model,
      messages: apiMessages,
      max_completion_tokens: 1000,
    }),
  })

  if (!response.ok) {
    throw new Error('Chat request failed')
  }

  const payload = await response.json()
  return payload.choices[0].message.content
}
