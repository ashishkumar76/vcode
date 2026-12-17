import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import JudgeDemo from "./JudgeDemo";
import "./Hero.css";

export default function Hero() {
    const { currentUser } = useAuth();

    return (
        <section className="hero">
            <div className="container hero-inner">
                <div className="hero-copy">
                    <h1>Solve interview problems against real test cases.</h1>
                    <p>
                        Write a solution in C++, Java, Python or JavaScript, run it on your own input, then submit it to
                        see exactly which test cases pass, with runtime and memory for every one.
                    </p>
                    <div className="hero-actions">
                        <Link to={currentUser ? "/problems/two-sum" : "/signup"} className="btn btn-primary btn-lg">
                            Start coding
                        </Link>
                        <Link to="/problems" className="btn btn-secondary btn-lg">Explore problems</Link>
                    </div>
                </div>
                <div className="hero-visual">
                    <JudgeDemo />
                </div>
            </div>
        </section>
    );
}
