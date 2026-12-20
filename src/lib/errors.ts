export class DataLoadError extends Error {
  constructor() {
    super("Não foi possível carregar.");
    this.name = "DataLoadError";
  }
}

export function logDataError(error: unknown) {
  if (error && typeof error === "object") {
    const record = error as {
      message?: unknown;
      code?: unknown;
      details?: unknown;
      hint?: unknown;
    };
    console.error({
      message: record.message,
      code: record.code,
      details: record.details,
      hint: record.hint,
    });
    return;
  }
  console.error(error);
}
