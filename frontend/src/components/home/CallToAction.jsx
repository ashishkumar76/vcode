import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./CallToAction.css";

export default function CallToAction() {
    const { currentUser } = useAuth();

    return (
        <section className="cta">
            <div className="container cta-inner">
                <div>
                    <h2>{currentUser ? `Ready for the next one, ${currentUser.name.split(" ")[0]}?` : "Your first accepted solution is a few minutes away."}</h2>
                    <p>{currentUser ? "Pick up where you left off or try a problem you haven't attempted yet." : "Create a free account to save submissions and track the problems you've solved."}</p>
                </div>
                <div className="cta-actions">
                    {currentUser ? (
                        <Link to="/problems?status=todo" className="btn btn-primary btn-lg">Find an unsolved problem</Link>
                    ) : (
                        <>
                            <Link to="/signup" className="btn btn-primary btn-lg">Create account</Link>
                            <Link to="/problems" className="btn btn-secondary btn-lg">Browse first</Link>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}
