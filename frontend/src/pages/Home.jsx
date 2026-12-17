import Hero from "../components/home/Hero";
import StatsBand from "../components/home/StatsBand";
import Features from "../components/home/Features";
import PopularProblems from "../components/home/PopularProblems";
import HowItWorks from "../components/home/HowItWorks";
import CallToAction from "../components/home/CallToAction";
import useDocumentTitle from "../hooks/useDocumentTitle";

export default function Home() {
    useDocumentTitle(null);
    return (
        <>
            <Hero />
            <StatsBand />
            <Features />
            <PopularProblems />
            <HowItWorks />
            <CallToAction />
        </>
    );
}
