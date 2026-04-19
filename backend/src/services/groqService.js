// Groq API Service - Handles calls to Groq LLM API
const axios = require('axios');
const config = require('../config/config');

const groqClient = axios.create({
  baseURL: config.groq.apiUrl,
  timeout: config.groq.timeout,
  headers: {
    Authorization: `Bearer ${config.groq.apiKey}`,
    'Content-Type': 'application/json',
  },
});

const callGroqAPI = async (prompt, temperature = 0.7) => {
  try {
    const response = await groqClient.post('', {
      model: config.groq.model,
      messages: [
        {
          role: 'system',
          content: 'You are a helpful AI assistant specializing in project management and planning.',
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature,
      max_tokens: 2000,
    });

    return {
      success: true,
      content: response.data.choices[0].message.content,
      usage: response.data.usage,
    };
  } catch (error) {
    console.error('❌ Groq API Error:', error.message);
    return {
      success: false,
      error: error.message,
      content: null,
    };
  }
};

const parseGroqResponse = (responseText) => {
  try {
    // Remove markdown code blocks if present
    let cleanedText = responseText.trim();
    if (cleanedText.startsWith('```json')) {
      cleanedText = cleanedText.replace('```json\n', '').replace('\n```', '');
    } else if (cleanedText.startsWith('```')) {
      cleanedText = cleanedText.replace('```\n', '').replace('\n```', '');
    }

    // Parse JSON
    const parsed = JSON.parse(cleanedText);
    return {
      success: true,
      data: parsed,
    };
  } catch (error) {
    console.error('❌ JSON Parse Error:', error.message);
    console.error('Response text:', responseText.substring(0, 200));
    return {
      success: false,
      error: 'Failed to parse JSON response',
      data: null,
    };
  }
};

const executeAgent = async (agentName, prompt) => {
  const startTime = Date.now();
  console.log(`🤖 Executing ${agentName} agent...`);

  const result = await callGroqAPI(prompt);

  if (!result.success) {
    return {
      success: false,
      agent: agentName,
      error: result.error,
      executionTimeMs: Date.now() - startTime,
    };
  }

  const parsed = parseGroqResponse(result.content);

  return {
    success: parsed.success,
    agent: agentName,
    data: parsed.data,
    error: parsed.error,
    executionTimeMs: Date.now() - startTime,
    tokens: result.usage,
  };
};

const validateGroqConnection = async () => {
  try {
    console.log('🔄 Validating Groq API connection...');
    
    const result = await callGroqAPI('Respond with: OK');
    
    if (result.success) {
      console.log('✅ Groq API connection verified');
      return { connected: true };
    } else {
      console.error('❌ Groq API connection failed');
      return { connected: false, error: result.error };
    }
  } catch (error) {
    console.error('❌ Groq connection validation error:', error.message);
    return { connected: false, error: error.message };
  }
};

module.exports = {
  callGroqAPI,
  parseGroqResponse,
  executeAgent,
  validateGroqConnection,
};
