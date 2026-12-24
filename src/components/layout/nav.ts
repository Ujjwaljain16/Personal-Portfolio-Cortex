export interface NavItem {
    href: string;
    label: string;
}

export const EMAIL = "jainujjwal1609@gmail.com";

export const MAIN_NAV: NavItem[] = [
    { href: "/projects", label: "Work" },
    { href: "/#open-source", label: "Open source" },
    { href: "/blogs", label: "Writing" },
    { href: "/#about", label: "About" },
    { href: "#contact", label: "Contact" },
];

/** The rest of the engineering record: linked from the menu, the footer and search. */
export const RECORD_NAV: NavItem[] = [
    { href: "/investigations", label: "Investigations" },
    { href: "/decisions", label: "Decisions" },
    { href: "/deployments", label: "Deployments" },
    { href: "/system", label: "System" },
    { href: "/minidb", label: "MiniDB demo" },
];

export const CONTACT_LINKS = [
    { label: "GitHub", href: "https://github.com/Ujjwaljain16", external: true },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/ujjwal-jain-306b60323", external: true },
    { label: "Email", href: `mailto:${EMAIL}`, external: false },
    { label: "Resume", href: "/resume.pdf", external: true },
] as const;

/** `/blogs/some-slug` should still highlight `/blogs`. */
export function isActivePath(pathname: string, href: string): boolean {
    return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
