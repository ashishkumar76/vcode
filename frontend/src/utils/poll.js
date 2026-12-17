// Repeatedly calls fetchFn until isDone(result) or the signal aborts.
// Uses a gentle back-off so long judging runs do not hammer the API.
export const pollUntil = async (fetchFn, { isDone, onUpdate, signal, interval = 700, maxInterval = 2000, timeoutMs = 120000 }) => {
    const started = Date.now();
    let delay = interval;

    for (;;) {
        if (signal?.aborted) throw new DOMException("Polling aborted", "AbortError");

        const result = await fetchFn();
        onUpdate?.(result);
        if (isDone(result)) return result;

        if (Date.now() - started > timeoutMs) {
            const error = new Error("Judging is taking longer than expected. Check your submission history in a moment.");
            error.code = "POLL_TIMEOUT";
            error.lastResult = result;
            throw error;
        }

        await new Promise((resolve, reject) => {
            const timer = setTimeout(resolve, delay);
            signal?.addEventListener("abort", () => {
                clearTimeout(timer);
                reject(new DOMException("Polling aborted", "AbortError"));
            }, { once: true });
        });
        delay = Math.min(maxInterval, Math.round(delay * 1.25));
    }
};
