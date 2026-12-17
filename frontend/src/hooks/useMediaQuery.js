import { useSyncExternalStore } from "react";

export default function useMediaQuery(query) {
    return useSyncExternalStore(
        (callback) => {
            const mql = window.matchMedia(query);
            mql.addEventListener("change", callback);
            return () => mql.removeEventListener("change", callback);
        },
        () => window.matchMedia(query).matches,
        () => false
    );
}
