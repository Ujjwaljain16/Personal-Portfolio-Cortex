"use client";

import { useSyncExternalStore } from "react";
import { ThemeIcon } from "@/components/site/icons";
import { cn } from "@/lib/utils";

// The <html> class is the single source of truth. An inline script in the root layout applies the saved theme, or the
// system's, before first paint; this component only reads the class and toggles it.
function subscribe(onChange: () => void) {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
}

const getIsDark = () => document.documentElement.classList.contains("dark");
const getServerIsDark = () => false;

export function ThemeToggle({ className }: { className?: string }) {
    const isDark = useSyncExternalStore(subscribe, getIsDark, getServerIsDark);

    function toggle() {
        document.documentElement.classList.toggle("dark", !isDark);
        try {
            // Key and shape shared with the inline script in app/layout.tsx.
            localStorage.setItem("pos-darkMode", JSON.stringify(!isDark));
        } catch {
            /* storage unavailable: theme still applies for this session */
        }
    }

    const label = isDark ? "Switch to light theme" : "Switch to dark theme";

    return (
        <button type="button" onClick={toggle} aria-label={label} title={label} className={cn("icon-button needs-js", className)}>
            <ThemeIcon dark={isDark} />
        </button>
    );
}
