import type { ReactNode } from "react";

/** The site's own icons: square ends, one stroke weight, drawn on a 20-unit grid like the mark. */
function Icon({ children, className = "h-5 w-5" }: { children: ReactNode; className?: string }) {
    return (
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
            {children}
        </svg>
    );
}
type Props = { className?: string };

export const SearchIcon = (p: Props) => (
    <Icon {...p}>
        <circle cx="8.5" cy="8.5" r="5.2" />
        <path d="M12.4 12.4 17 17" />
    </Icon>
);
export const MenuIcon = (p: Props) => (
    <Icon {...p}>
        <path d="M2 6h16M9 10h9M5 14h13" />
    </Icon>
);
export const CloseIcon = (p: Props) => (
    <Icon {...p}>
        <path d="m4 4 12 12M16 4 4 16" />
    </Icon>
);
export const ReplayIcon = (p: Props) => (
    <Icon {...p}>
        <path d="M4.2 7.2A6.6 6.6 0 1 1 3.4 10M4 3v4.6h4.6" />
    </Icon>
);
export const ArrowIcon = (p: Props) => (
    <Icon {...p}>
        <path d="M2 10h15M11.5 4.5 17 10l-5.5 5.5" />
    </Icon>
);
/** A disc half in shade: the filled half is the side that is lit now. */
export const ThemeIcon = ({ dark, ...p }: Props & { dark: boolean }) => (
    <Icon {...p}>
        <circle cx="10" cy="10" r="6.6" />
        <path d={dark ? "M10 3.4a6.6 6.6 0 0 0 0 13.2Z" : "M10 3.4a6.6 6.6 0 0 1 0 13.2Z"} fill="currentColor" />
    </Icon>
);
