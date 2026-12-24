const Ajv = require('ajv');
const logger = require('../utils/logger');

class APIClient {
  constructor(requestContext) {
    this.request = requestContext;
    this.ajv = new Ajv({ allErrors: true, verbose: true });
  }

  async get(endpoint, options = {}) {
    logger.info(`[API GET] ${endpoint}`);
    return this.request.get(endpoint, options);
  }

  async post(endpoint, data, options = {}) {
    logger.info(`[API POST] ${endpoint}`);
    return this.request.post(endpoint, { data, ...options });
  }

  async put(endpoint, data, options = {}) {
    logger.info(`[API PUT] ${endpoint}`);
    return this.request.put(endpoint, { data, ...options });
  }

  async delete(endpoint, options = {}) {
    logger.info(`[API DELETE] ${endpoint}`);
    return this.request.delete(endpoint, options);
  }

  async validateSchema(response, schema) {
    const data = await response.json();
    const validate = this.ajv.compile(schema);
    if (!validate(data)) throw new Error(`JSON Schema mismatch: ${JSON.stringify(validate.errors)}`);
    return true;
  }
}

module.exports = { APIClient };
