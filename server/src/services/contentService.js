import {
  getContent,
  saveContent,
} from '../repositories/contentRepository.js';

export async function readContent(options) {
  return getContent(options);
}

export async function writeContent(content) {
  if (!content || typeof content !== 'object' || Array.isArray(content)) {
    const error = new Error('Content must be a JSON object.');
    error.status = 400;
    throw error;
  }

  await saveContent(content);
}
