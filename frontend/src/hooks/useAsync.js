import { useCallback, useEffect, useRef, useState } from "react";
import { getErrorMessage } from "../utils/errors";

// Runs an async loader when deps change; ignores stale responses.
export default function useAsync(loader, deps = []) {
    const [state, setState] = useState({ data: null, loading: true, error: "" });
    const requestId = useRef(0);

    // eslint-disable-next-line react-hooks/exhaustive-deps
    const run = useCallback(loader, deps);

    const reload = useCallback(async () => {
        const id = ++requestId.current;
        setState((s) => ({ ...s, loading: true, error: "" }));
        try {
            const data = await run();
            if (id === requestId.current) setState({ data, loading: false, error: "" });
        } catch (error) {
            if (id === requestId.current) setState((s) => ({ ...s, loading: false, error: getErrorMessage(error) }));
        }
    }, [run]);

    useEffect(() => {
        reload();
        const ids = requestId;
        // Invalidate in-flight requests when deps change or the component unmounts.
        return () => { ids.current += 1; };
    }, [reload]);

    return { ...state, reload, setData: (updater) => setState((s) => ({ ...s, data: typeof updater === "function" ? updater(s.data) : updater })) };
}
