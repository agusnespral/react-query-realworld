import { request, FullConfig } from '@playwright/test';

// Corre UNA vez antes de toda la suite. Siembra la data que los tests necesitan.
async function globalSetup(_config: FullConfig) {
  const apiURL = process.env.API_URL || 'http://localhost:3000';
  const api = await request.newContext({ baseURL: apiURL });

  // Dato único por corrida → nunca choca con corridas anteriores
  const unique = Date.now();
  const email = `seed-${unique}@test.com`;
  const username = `seed${unique}`;
  const password = 'Password123';

    // 1) Crear usuario y obtener su token
    const userRes = await api.post('/api/users', {
        data: { user: { username, email, password } },
      });
    
      const body = await userRes.json();
    
      const { user } = body;  

  // 2) Crear un artículo (requiere estar autenticado)
  await api.post('/api/articles', {
    headers: { Authorization: `Token ${user.token}` },
    data: {
      article: {
        title: `Seed article ${unique}`,
        description: 'creado por el seed',
        body: 'contenido de prueba',
        tagList: ['seed'],
      },
    },
  });

  await api.dispose();
}

export default globalSetup;