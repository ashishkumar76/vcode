import { useEffect, useState } from "react";
import "./ServerWakeNotice.css";

// Shown while an API request has been pending for a few seconds. On free
// hosting this usually means the server is waking up after being idle.
export default function ServerWakeNotice() {
    const [pending, setPending] = useState(0);

    useEffect(() => {
        const handleSlow = (event) => setPending(event.detail?.pending ?? 0);
        window.addEventListener("vcode:server-slow", handleSlow);
        return () => window.removeEventListener("vcode:server-slow", handleSlow);
    }, []);

    if (pending === 0) return null;

    return (
        <div className="server-wake" role="status" aria-live="polite">
            <span className="server-wake__pulse" aria-hidden="true" />
            <span>
                <strong>Starting the server.</strong> It sleeps when nobody is using it and can take up to a minute to
                wake. Your request will finish on its own.
            </span>
        </div>
    );
}
