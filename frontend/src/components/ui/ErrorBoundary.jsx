import { Component } from "react";

export default class ErrorBoundary extends Component {
    constructor(props) {
        super(props);
        this.state = { error: null };
    }

    static getDerivedStateFromError(error) {
        return { error };
    }

    componentDidCatch(error, info) {
        console.error("UI error:", error, info);
    }

    componentDidUpdate(prevProps) {
        if (prevProps.resetKey !== this.props.resetKey && this.state.error) this.setState({ error: null });
    }

    render() {
        if (!this.state.error) return this.props.children;

        const isChunkError = /Loading chunk|dynamically imported module|Failed to fetch/i.test(this.state.error?.message || "");

        return (
            <div className="container page" role="alert">
                <div className="panel panel-pad stack" style={{ maxWidth: 560 }}>
                    <h1 style={{ fontSize: "var(--text-lg)" }}>This page hit an error</h1>
                    <p className="muted">
                        {isChunkError
                            ? "Part of VCode couldn't be loaded. This usually happens after an update or a dropped connection, and reloading fixes it. If it keeps happening during development, check the terminal running the dev server for errors."
                            : "Something unexpected happened while showing this page. Reloading usually fixes it."}
                    </p>
                    <div className="row">
                        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>Reload page</button>
                        <a className="btn btn-secondary" href="/">Go to home</a>
                    </div>
                </div>
            </div>
        );
    }
}
