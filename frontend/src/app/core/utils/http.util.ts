export function asArray<T>(response: unknown): T[] {
  if (Array.isArray(response)) {
    return response;
  }
  if (response && typeof response === 'object') {
    const data = response as { content?: T[]; value?: T[] };
    if (Array.isArray(data.content)) {
      return data.content;
    }
    if (Array.isArray(data.value)) {
      return data.value;
    }
  }
  return [];
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  const err = error as {
    status?: number;
    error?: { message?: string; details?: string[] } | string;
  };

  if (err.error && typeof err.error === 'object' && err.error.message) {
    const msg = err.error.message;
    if (msg.includes('Content-Type') && msg.includes('not supported')) {
      return 'customer-service no aceptó la petición. Reinicia customer-service (8082) tras actualizar el código.';
    }
    if (!msg.startsWith('Error interno del servidor')) {
      return msg;
    }
    if (msg.length > 30) {
      return msg.replace(/^Error interno del servidor:\s*/, '');
    }
  }

  if (typeof err.error === 'string' && err.error.trim()) {
    return err.error;
  }

  if (err.status === 0) {
    return 'No hay conexión con el servidor. Verifica que los microservicios estén activos.';
  }
  if (err.status === 401) {
    return 'Sesión expirada. Vuelve a iniciar sesión como ADMIN.';
  }
  if (err.status === 403) {
    return 'Acceso denegado. No tienes permiso para esta acción.';
  }
  if (err.status === 502 || err.status === 503 || err.status === 500) {
    return fallback;
  }

  return fallback;
}
