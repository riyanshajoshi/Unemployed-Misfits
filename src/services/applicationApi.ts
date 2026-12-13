import type { TrackedApplication, ApplicationStatus } from '../types';
export const databaseEnabled = import.meta.env.VITE_APPLICATION_DB === 'true';
async function request<T>(path = '', method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch('/api/applications' + path, {method, headers: {'Content-Type':'application/json'}, ...(body === undefined ? {} : {body:JSON.stringify(body)})});
  if (!response.ok) throw new Error(`Application API: ${response.status}`);
  return (response.status === 204 ? undefined : await response.json()) as T;
}
export const applicationApi = {
  list: () => request<TrackedApplication[]>(),
  save: (job: TrackedApplication) => request<TrackedApplication>('', 'POST', job),
  update: (id: string, status: ApplicationStatus) => request<TrackedApplication>('/'+encodeURIComponent(id), 'PUT', {status}),
  remove: (id: string) => request<void>('/'+encodeURIComponent(id), 'DELETE'),
};
