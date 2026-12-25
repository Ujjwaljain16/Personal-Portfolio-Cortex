/**
 * One pipeline diagram per project. Every step restates something the project
 * page already says (approach or evidence), so a diagram never claims more than
 * the text does.
 */

export interface DiagramStep {
    title: string;
    detail: string;
    /** What the thing being followed has become by the end of this step. */
    holds?: string;
}

export interface Diagram {
    /** The steps say everything the project's written explanation does, so the page doesn't repeat it. */
    whole?: true;
    caption: string;
    steps: DiagramStep[];
}

export const diagrams: Record<string, Diagram> = {
    recoveryos: {
        caption: "The AI's suggestion goes to the rules, never straight to the part that acts.",
        steps: [
            { title: "Failed payment", detail: "Arrives as a signed Razorpay webhook." },
            { title: "AI investigator", detail: "Works out what went wrong and may recommend an action. It can't move money." },
            { title: "Rules and score", detail: "Fixed code decides what's allowed and what's worth doing." },
            { title: "Worker", detail: "Carries the action out once, then plans again if it failed." },
            { title: "Dashboard", detail: "Every step is saved, so you can replay why a payment was handled the way it was." },
        ],
    },
    firebreak: {
        caption: "Investigating only ever reads. Acting is a separate path: a policy decides, a person approves in staging and production, and a ledger makes sure each fix lands once.",
        steps: [
            { title: "Alert", detail: "A signed webhook. Repeats of an active alert are folded into one run, queued in PostgreSQL." },
            { title: "Investigate", detail: "A LangGraph agent queries metrics, logs, traces and recent deploys with read-only tools. Every result is stored as evidence." },
            { title: "Diagnose", detail: "Causes ranked by confidence. A citation that doesn't match stored evidence is rejected, and a lost backend makes the run inconclusive." },
            { title: "Approve", detail: "The policy parks a rollback until a person agrees. The request expires after 15 minutes and escalates." },
            { title: "Fix and check", detail: "The ledger applies the change once, then the alert's own condition is checked three times. A fix that doesn't help is undone." },
        ],
    },
    warrant: {
        caption: "The agent does the work. It doesn't get to decide whether it's done.",
        steps: [
            { title: "Tasks", detail: "What to do, and what counts as done." },
            { title: "Worker", detail: "A script or an AI agent does the work and reports back." },
            { title: "Check", detail: "Warrant tests the result itself. For coding agents, it uses tests they never saw." },
            { title: "Log", detail: "Every step is saved, so a crashed run can carry on." },
        ],
    },
    minidb: {
        caption: "What happens to a query, from the SQL down to the disk.",
        steps: [
            { title: "SQL", detail: "Turned into a tree by a parser library." },
            { title: "Planner", detail: "Checks the names, then picks the cheapest way to get the rows." },
            { title: "Executor", detail: "Pulls rows through the plan one at a time." },
            { title: "Locks and log", detail: "Keep transactions apart, and bring the data back after a crash." },
            { title: "Pages", detail: "The tables and B+ tree on disk, with the busy ones kept in memory." },
        ],
    },
    fuze: {
        caption: "I never run a browser on the server to get a page's text, and a weak match is flagged, never silently dropped.",
        steps: [
            { title: "Save a page", detail: "From the browser extension, which can send the text the browser already rendered, or from a URL.", holds: "A URL or captured page text" },
            { title: "Acquire the text", detail: "Tries the extension's capture first, then official site APIs, the backend's own fetch, a remote reader and the Wayback Machine. It checks the address is safe before any fetch.", holds: "Extracted page content" },
            { title: "RQ workers on Redis", detail: "Split the text into overlapping passages of about 200 words and embed them with bge-small (384 dimensions); Gemini adds a content profile.", holds: "Overlapping passages, each converted into a 384-dimensional embedding" },
            { title: "PostgreSQL with pgvector", detail: "Passages and profiles stored with HNSW indexes; every vector records its embedding model.", holds: "Indexed passages in PostgreSQL" },
            { title: "Retrieve and rank", detail: "Nearest passages for your project and task, diversified with MMR; a cross-encoder flags weak matches.", holds: "Ranked recommendations" },
        ],
    },
    "sse-observatory": {
        caption: "The browser app and the command-line tool share the same checks.",
        steps: [
            { title: "Your stream", detail: "Straight from the browser, or through a small proxy when the browser blocks it." },
            { title: "One shared connection", detail: "Every tab on the same stream uses it, and it reconnects where it left off." },
            { title: "Record what happened", detail: "Timings, sizes, headers and reconnects." },
            { title: "Fifteen checks", detail: "What they saw, what probably caused it, or that they couldn't tell." },
            { title: "Share it or test it", detail: "A redacted report, or a test that catches the bug if it comes back." },
        ],
    },
    flashflow: {
        caption: "Only the policy changes, so any difference comes from the policy.",
        steps: [
            { title: "Same traffic", detail: "Same servers and failures too, for every policy." },
            { title: "Six policies", detail: "Each decides where every request goes." },
            { title: "Replay", detail: "Rebuilds the line at each server, moment by moment." },
            { title: "Explanation", detail: "Which server filled up, when, and why." },
        ],
    },
    agentbrake: {
        caption: "If it can't read a message, it blocks it.",
        steps: [
            { title: "Agent", detail: "Sends JSON-RPC over stdio." },
            { title: "AgentBrake", detail: "Reads each message. If it can't, it sends back an error." },
            { title: "Policy chain", detail: "Which tools, which paths and sites, how many calls, and whether private data is leaving." },
            { title: "MCP server", detail: "Runs as a child process and only gets the tool calls that passed." },
            { title: "Response", detail: "Checked for failures and for data worth protecting." },
        ],
    },
    vaulttabs: {
        caption: "The tabs are only readable at the two ends.",
        steps: [
            { title: "Extension", detail: "Picks up your open tabs and skips incognito." },
            { title: "Encrypt", detail: "Happens in your browser, before anything is uploaded." },
            { title: "Server", detail: "Stores what it can't read, and passes it on." },
            { title: "Your other device", detail: "Makes the same key from your password and opens it." },
        ],
    },
    campussync: {
        caption: "Change anything that was signed and the check fails.",
        whole: true,
        steps: [
            { title: "Upload", detail: "A student uploads a certificate." },
            { title: "Gemini reads it", detail: "It fills in the details." },
            { title: "Faculty approves", detail: "Someone other than the student says yes or no." },
            { title: "CampusSync signs it", detail: "Signed the way W3C credentials are, and it can be revoked." },
            { title: "Anyone can check it", detail: "A recruiter, or you." },
        ],
    },
    campusslot: {
        caption: "This runs on every code change. The canary and the database failover ran in separate drills.",
        steps: [
            { title: "Push to main", detail: "Changes to the docs skip the heavy steps." },
            { title: "Tests and scans", detail: "If anything fails, it stops here." },
            { title: "Build and sign", detail: "So I can prove where an image came from." },
            { title: "Try it for real", detail: "On a throwaway cluster, and only if the signature checks out." },
            { title: "Watch it", detail: "Metrics, logs and alerts, on a cluster on my laptop." },
        ],
    },
};
