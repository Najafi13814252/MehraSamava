export function errorMessage(error: unknown, fallback: string) {
    if (!(error instanceof Error) || /failed to fetch|fetch failed|load failed|networkerror|network request failed/i.test(error.message)) return fallback
    return error.message || fallback
}
