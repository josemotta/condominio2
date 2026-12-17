export function appName(): string {
  const value = process.env.APP_NAME?.trim();
  return value || "CondoManager";
}

export function condoName(): string {
  const value = process.env.CONDO_NAME?.trim();
  return value || "Residencial Aurora";
}
