import axios from 'axios';
import FormData from 'form-data';
import fs from 'fs';

export class AnythingLLMClient {
  constructor(config) {
    this.http = axios.create({
      baseURL: config.apiUrl,
      timeout: config.timeoutMs,
      headers: { Authorization: `Bearer ${config.apiKey}` }
    });
  }

  async testConnection() {
    await this.http.get('/api/v1/auth');
  }

  async createFolder(name) {
    try {
      await this.http.post('/api/v1/document/create-folder', { name });
    } catch (err) {
      return;
    }
  }

  async upload(filePath, fileName) {
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath), fileName);

    const { data } = await this.http.post(
      `/api/v1/document/upload`,
      form,
      {
        headers: form.getHeaders(),
        maxBodyLength: Infinity,
        maxContentLength: Infinity
      }
    );

    return data;
  }

  async uploadToFolder(filePath, fileName, folderName) {
    const form = new FormData();
    form.append('file', fs.createReadStream(filePath), fileName);

    const { data } = await this.http.post(
      `/api/v1/document/upload/${encodeURIComponent(folderName)}`,
      form,
      {
        headers: form.getHeaders(),
        maxBodyLength: Infinity,
        maxContentLength: Infinity
      }
    );

    return data;
  }

  async getOrCreateWorkspace(name) {
    const { data } = await this.http.get('/api/v1/workspaces');
    const existing = data.workspaces.find(
      (workspace) => workspace.name.toLowerCase() === name.toLowerCase()
    );

    if (existing) return [existing, true];

    const { data: created } = await this.http.post('/api/v1/workspace/new', { name });
    return [created.workspace, false];
  }

  async addToWorkspace(slug, locations) {
    await this.http.post(`/api/v1/workspace/${slug}/update-embeddings`, {
      adds: locations
    });
  }
}

export function describeError(err) {
  if (err.response) {
    const body = err.response.data;
    const message =
      typeof body === 'string' ? body : body?.error || body?.message || JSON.stringify(body);
    return `HTTP ${err.response.status}: ${message}`;
  }
  return err.message;
}
