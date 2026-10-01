export function errorMessage(error: unknown): string {
  const code = typeof error === 'object' && error !== null && 'code' in error
    ? String(error.code).replace('firestore/', '') : '';
  if (code === 'permission-denied') return 'O Firebase bloqueou o acesso. Verifique as regras de acesso do projeto.';
  if (code === 'unauthenticated') return 'O Firebase exige autenticação para acessar os chamados.';
  if (code === 'unavailable' || code === 'deadline-exceeded') return 'Não foi possível conectar ao banco. Verifique a internet e tente novamente.';
  if (code === 'resource-exhausted') return 'O banco atingiu seu limite de uso. Tente novamente mais tarde.';
  return error instanceof Error ? error.message : 'Ocorreu um erro inesperado. Tente novamente.';
}

// Somente para leituras: uma escrita pode continuar no servidor após um timeout.
export async function withTimeout<T>(operation: Promise<T>, milliseconds = 20000): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([operation, new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('A conexão demorou demais. Verifique sua internet e tente novamente.')), milliseconds);
    })]);
  } finally { if (timer) clearTimeout(timer); }
}
