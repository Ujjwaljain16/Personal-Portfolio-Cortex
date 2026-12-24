import { CommandPalette } from "@/components/layout/CommandPalette";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import type { SearchEntry } from "@/lib/searchIndex";

export function LayoutShell({ children, searchEntries }: { children: React.ReactNode; searchEntries: SearchEntry[] }) {
    return (
        <div id="top">
            <a href="#main" className="skip-link">
                Skip to content
            </a>
            <SiteHeader />
            {children}
            <SiteFooter />
            <CommandPalette entries={searchEntries} />
        </div>
    );
}
