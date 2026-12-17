import { useTheme } from "../../context/ThemeContext";
import Icon from "./Icon";

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();
    const next = theme === "dark" ? "light" : "dark";
    return (
        <button type="button" className="icon-btn" onClick={toggleTheme} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}>
            <Icon name={theme === "dark" ? "sun" : "moon"} />
        </button>
    );
}
