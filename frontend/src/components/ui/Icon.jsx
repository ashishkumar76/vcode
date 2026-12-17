// Small inline icon set (stroke icons, 24px grid).
const PATHS = {
    menu: "M4 7h16M4 12h16M4 17h16",
    close: "M6 6l12 12M18 6L6 18",
    sun: "M12 4V2m0 20v-2m8-8h2M2 12h2m13.66-5.66 1.41-1.41M4.93 19.07l1.41-1.41m0-11.32L4.93 4.93m14.14 14.14-1.41-1.41M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z",
    moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z",
    search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zm10 2-4.35-4.35",
    play: "M7 5v14l11-7z",
    upload: "M12 16V4m0 0-5 5m5-5 5 5M5 20h14",
    check: "M5 12.5l4.5 4.5L19 7.5",
    x: "M7 7l10 10M17 7 7 17",
    lock: "M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z",
    chevronLeft: "M15 6l-6 6 6 6",
    chevronRight: "M9 6l6 6-6 6",
    arrowLeft: "M19 12H5m6-6-6 6 6 6",
    reset: "M4 12a8 8 0 1 0 2.34-5.66L4 8.5M4 4v4.5h4.5",
    code: "M8 8l-4 4 4 4m8-8 4 4-4 4M14 5l-4 14",
    users: "M16 19v-1a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v1M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm13 8v-1a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
    list: "M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01",
    chart: "M4 20V10m6 10V4m6 16v-7m4 7H2",
    message: "M21 12a8 8 0 0 1-11.6 7.14L4 20l1-4.4A8 8 0 1 1 21 12z",
    plus: "M12 5v14M5 12h14",
    trash: "M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3",
    edit: "M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4",
    eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
    eyeOff: "M3 3l18 18M10.6 5.1A10.9 10.9 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2M6.6 6.6C3.9 8.3 2 12 2 12s3.5 7 10 7a9.9 9.9 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2",
    flame: "M12 22c4 0 7-2.7 7-6.6 0-3.9-3-6.4-4-9.4-1.6 2-2.3 3.3-2.5 5C11 9 10 7 10 3 6.5 5.5 5 9.5 5 13c0 5 3 9 7 9z",
    book: "M4 5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2V5zm0 14a2 2 0 0 1 2-2h14",
    terminal: "M4 6l6 6-6 6m8 0h8",
    shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z",
    logout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11",
    user: "M20 21v-1a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v1M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
    history: "M3 12a9 9 0 1 0 3-6.7L3 8m0-5v5h5m4-1v5l3 3",
    split: "M12 3v18M3 5h18v14H3z",
    external: "M14 4h6v6m0-6L10 14M18 14v5H5V6h5",
    settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7.6 7.6 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7.6 7.6 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7.6 7.6 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7.6 7.6 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z",
    maximize: "M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5",
    minimize: "M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5",
    flask: "M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3M7 15h10",
};

export default function Icon({ name, size = 18, strokeWidth = 1.8, className = "", title }) {
    const d = PATHS[name];
    if (!d) return null;
    return (
        <svg
            className={className}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={name === "play" ? "currentColor" : "none"}
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden={title ? undefined : "true"}
            role={title ? "img" : undefined}
        >
            {title && <title>{title}</title>}
            <path d={d} />
        </svg>
    );
}
