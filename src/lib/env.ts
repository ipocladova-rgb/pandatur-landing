/** Обязательная переменная окружения: понятная ошибка вместо undefined. */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Не задана переменная окружения ${name} (см. .env.example)`);
  return value;
}
