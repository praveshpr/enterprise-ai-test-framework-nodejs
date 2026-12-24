const logger = require('../utils/logger');

class LLMService {
  constructor() {
    this.baseUrl = process.env.OLLAMA_BASE_URL || 'http://localhost:11434';
    this.model = process.env.OLLAMA_MODEL || 'llama3';
  }

  async queryLocalLLM(prompt, systemInstruction = '') {
    const endpoint = `${this.baseUrl}/api/generate`;
    const payload = {
      model: this.model,
      prompt: `${systemInstruction}\n\nUser Input:\n${prompt}`,
      stream: false,
    };

    try {
      logger.info(`Sending request to local LLM (${this.model})...`);
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) throw new Error(`LLM API HTTP Error! Status: ${response.status}`);
      const data = await response.json();
      return data.response ? data.response.trim() : '';
    } catch (error) {
      logger.error(`Error communicating with LLM at ${endpoint}: ${error.message}`);
      return null;
    }
  }
}

module.exports = new LLMService();
