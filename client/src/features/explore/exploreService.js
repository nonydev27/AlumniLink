import { normalizeExplorePreviewData } from './exploreModel.js';
import { explorePreviewData } from './explorePreviewData.js';

function throwIfAborted(signal) {
  if (signal?.aborted) {
    const error = new Error('Explore preview request was cancelled.');
    error.name = 'AbortError';
    throw error;
  }
}

export async function getExplorePreview({ signal } = {}) {
  throwIfAborted(signal);
  await Promise.resolve();
  throwIfAborted(signal);

  return normalizeExplorePreviewData(explorePreviewData);
}

export const explorePreviewService = Object.freeze({
  getExplorePreview,
});
