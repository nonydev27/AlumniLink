import { normalizeDashboardData } from './dashboardModel.js';
import { dashboardPreviewData } from './dashboardPreviewData.js';

function throwIfAborted(signal) {
  if (signal?.aborted) {
    const error = new Error('Dashboard preview request was cancelled.');
    error.name = 'AbortError';
    throw error;
  }
}

export async function getDashboardPreview({ signal } = {}) {
  throwIfAborted(signal);
  await Promise.resolve();
  throwIfAborted(signal);

  return normalizeDashboardData(dashboardPreviewData);
}

export const dashboardPreviewService = Object.freeze({
  getDashboardPreview,
});
