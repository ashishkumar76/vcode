import { useState } from "react";
import Icon from "./Icon";

export default function PasswordInput({ id, ...props }) {
    const [visible, setVisible] = useState(false);
    return (
        <div className="password-wrap">
            <input id={id} className="input" type={visible ? "text" : "password"} {...props} />
            <button
                type="button"
                className="password-toggle"
                onClick={() => setVisible((v) => !v)}
                aria-label={visible ? "Hide password" : "Show password"}
                aria-controls={id}
            >
                <Icon name={visible ? "eyeOff" : "eye"} size={18} />
            </button>
        </div>
    );
}
