export class DataLoadError extends Error {
  constructor() {
    super("Não foi possível carregar.");
    this.name = "DataLoadError";
  }
}

export function logDataError(error: unknown) {
  console.error(error);
}
