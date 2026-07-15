export async function retry<T>(
    fn: () => Promise<T>,
    retries = 3,
    delay = 1000
): Promise<T> {
    let lastError: unknown;

    for (let attempt = 1; attempt <= retries; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error;

            if (error instanceof Error) {
                const message = error.message;

                const shouldRetry =
                    message.includes("429") ||
                    message.includes("500") ||
                    message.includes("502") ||
                    message.includes("503") ||
                    message.includes("504");

                if (!shouldRetry || attempt === retries) {
                    throw error;
                }
            }

            await new Promise(resolve =>
                setTimeout(resolve, delay * attempt)
            );
        }
    }

    throw lastError;
}