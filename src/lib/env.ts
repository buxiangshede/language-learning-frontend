const apiBase = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8787'

export const env = {
  apiBase,
  useMocks: import.meta.env.VITE_USE_API_MOCKS === 'true',
}
