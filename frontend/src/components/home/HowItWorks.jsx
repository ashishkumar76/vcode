import "./HowItWorks.css";

const STEPS = [
    { title: "Pick a problem", text: "Filter by difficulty, topic or tag and open the statement with its samples and constraints." },
    { title: "Write your solution", text: "Code in the browser editor. Programs read from standard input and print to standard output." },
    { title: "Run on your input", text: "Check your output, compiler messages and runtime before you commit to a submission." },
    { title: "Submit for a verdict", text: "Your code runs against every test case, including hidden ones, and the result is saved to your history." },
];

export default function HowItWorks() {
    return (
        <section className="how">
            <div className="container">
                <div className="section-head">
                    <h2>How it works</h2>
                    <p>From problem statement to verdict in four steps.</p>
                </div>
                <ol className="how-steps">
                    {STEPS.map((s, i) => (
                        <li key={s.title} className="how-step">
                            <span className="how-num" aria-hidden="true">{i + 1}</span>
                            <h3>{s.title}</h3>
                            <p>{s.text}</p>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
