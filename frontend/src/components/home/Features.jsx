import Icon from "../ui/Icon";
import "./Features.css";

const FEATURES = [
    { icon: "terminal", title: "Run before you submit", text: "Try your program on custom input and see stdout, compiler messages and runtime errors without it counting against you." },
    { icon: "check", title: "Per-test verdicts", text: "Every submission is judged test by test. You see which ones passed, the first one that failed, and how long each took." },
    { icon: "lock", title: "Hidden tests stay hidden", text: "Sample cases show their input and expected output. Hidden cases report only pass or fail, like a real interview judge." },
    { icon: "chart", title: "Progress from real data", text: "Solved problems, acceptance rate and your activity calendar are calculated from your actual submissions." },
    { icon: "code", title: "Four languages, one editor", text: "The Monaco editor with starter code for C++, Java, Python and JavaScript. Your draft is kept per problem and language." },
    { icon: "message", title: "Discuss approaches", text: "Ask about a problem or share an approach, linked to the problem it is about." },
];

export default function Features() {
    return (
        <section className="features">
            <div className="container">
                <div className="section-head">
                    <h2>Built around the judge</h2>
                    <p>Everything on VCode serves one loop: write code, test it, and learn from the verdict.</p>
                </div>
                <ul className="features-grid">
                    {FEATURES.map((f) => (
                        <li key={f.title} className="feature">
                            <span className="feature-icon"><Icon name={f.icon} size={20} /></span>
                            <h3>{f.title}</h3>
                            <p>{f.text}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
