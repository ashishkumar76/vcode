import { Suspense } from "react";
import { Outlet, useLocation, useMatch } from "react-router-dom";
import Navbar from "./Navbar";
import Footer from "./Footer";
import ErrorBoundary from "../ui/ErrorBoundary";
import { LoadingState } from "../ui/StateMessage";
import "./MainLayout.css";

export default function MainLayout() {
    const location = useLocation();
    // The coding workspace is a full-height app view without the footer.
    const isWorkspace = Boolean(useMatch("/problems/:problemSlug"));

    return (
        <div className={`app-shell${isWorkspace ? " app-shell-workspace" : ""}`}>
            <a href="#main-content" className="skip-link">Skip to content</a>
            <Navbar />
            <main id="main-content" className="site-main" tabIndex={-1}>
                <ErrorBoundary resetKey={location.pathname}>
                    <Suspense fallback={<LoadingState label="Loading page…" />}>
                        <Outlet />
                    </Suspense>
                </ErrorBoundary>
            </main>
            {!isWorkspace && <Footer />}
        </div>
    );
}
