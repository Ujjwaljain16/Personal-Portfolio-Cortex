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
        caption: "Authority flows one way. The model's output is an input to the policy engine and never reaches the executor; a test walks the syntax tree to check that.",
        steps: [
            { title: "Failed payment", detail: "Arrives as a Razorpay webhook, verified with HMAC-SHA256." },
            { title: "LLM investigator", detail: "Diagnoses the failure and may recommend an action. It cannot move money." },
            { title: "Policy and expected-value engine", detail: "Deterministic. Decides whether the action is allowed." },
            { title: "Idempotent executor", detail: "Idempotency key plus a PostgreSQL advisory lock. Replans from the outcome." },
            { title: "Audit trail and dashboard", detail: "Control tower, per-payment replanning and an audit explorer." },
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
        caption: "A worker's report is an input, never a verdict. Only the host-side gate can mark a task succeeded, and every step is written to a log that can be re-audited without the engine.",
        steps: [
            { title: "Spec", detail: "A DAG of tasks, each with requirements the author wrote." },
            { title: "Worker", detail: "A subprocess, a model or a coding agent. Its result envelope is untrusted." },
            { title: "Host-side gate", detail: "Checks the output against the requirements; hidden tests run in Docker for agents." },
            { title: "Hash-chained log", detail: "Every state change, crash-recoverable; resume continues from it." },
            { title: "Verify and sign", detail: "verify-log re-audits the chain; an Ed25519 signature catches a re-hashed forgery." },
        ],
    },
    minidb: {
        caption: "Storage at the bottom, a query path in the middle, and transactions wrapped around both.",
        steps: [
            { title: "SQL", detail: "Parsed with sql-parser-cst." },
            { title: "Binder and cost-based planner", detail: "ANALYZE statistics and EXPLAIN." },
            { title: "Executors", detail: "Volcano-style and vectorized." },
            { title: "Locks and write-ahead log", detail: "Strict two-phase locking, a wait-for-graph deadlock detector, ARIES-style recovery." },
            { title: "Buffer pool and B+ tree", detail: "LRU-K buffer pool over slotted-page heap files and a disk-backed B+ tree." },
        ],
    },
    fuze: {
        caption: "I never run a browser on the server to get a page's text, and a weak match is flagged, never silently dropped.",
        steps: [
            { title: "Save a page", detail: "From the browser extension, which can send the text the browser already rendered, or from a URL.", holds: "A URL or captured page text" },
            { title: "Acquire the text", detail: "Tries the extension's capture first, then official site APIs, the backend's own fetch, a remote reader and the Wayback Machine, with SSRF and robots.txt checks before any fetch.", holds: "Extracted page content" },
            { title: "RQ workers on Redis", detail: "Split the text into overlapping passages of about 200 words and embed them with bge-small (384 dimensions); Gemini adds a content profile.", holds: "Overlapping passages, each converted into a 384-dimensional embedding" },
            { title: "PostgreSQL with pgvector", detail: "Passages and profiles stored with HNSW indexes; every vector records its embedding model.", holds: "Indexed passages in PostgreSQL" },
            { title: "Retrieve and rank", detail: "Nearest passages for your project and task, diversified with MMR; a cross-encoder flags weak matches.", holds: "Ranked recommendations" },
        ],
    },
    "sse-observatory": {
        caption: "One upstream connection is shared by every tab; user code only ever runs in a worker that can be killed.",
        steps: [
            { title: "Express proxy", detail: "CORS and auth headers, SSRF guard, rate limiting, one-time tickets." },
            { title: "SharedWorker", detail: "One SSE connection multiplexed across tabs, with reconnect backoff." },
            { title: "Interceptor workers", detail: "Sandboxed pool with a 100 ms timeout; hung workers are terminated." },
            { title: "Query language", detail: "Recursive descent, compiled to closures (AND, OR, parentheses)." },
            { title: "Timeline and replay", detail: "Canvas timeline with seek, step and return to live." },
        ],
    },
    flashflow: {
        caption: "Everything outside the policy is held fixed, so a difference between two runs can only come from the policy.",
        steps: [
            { title: "Seeded scenario", detail: "The same traffic, topology, failures and seed for every policy." },
            { title: "Six routing policies", detail: "Each makes its own decisions in a virtual-time engine, or in a real net/http engine over a simulated link." },
            { title: "Event log", detail: "Dispatch and completion events." },
            { title: "Backlog reconstruction", detail: "Per-target queue depth rebuilt from the events." },
            { title: "Classifier", detail: "STABLE, ACUTE, CHRONIC or RECOVERY_LIMITED, from concentration and committed work." },
            { title: "Report", detail: "Explanation, stress map and dashboard." },
        ],
    },
    agentbrake: {
        caption: "Anything the proxy cannot classify is blocked, not forwarded.",
        steps: [
            { title: "Agent", detail: "Sends JSON-RPC over stdio." },
            { title: "AgentBrake", detail: "Buffers and parses each message. Unparseable input gets an error." },
            { title: "Policy chain", detail: "Allow and deny rules, argument regexes, rate and budget limits, circuit breaker." },
            { title: "MCP server", detail: "Started as a child process; receives only calls that passed." },
            { title: "Response", detail: "Tool errors are reported back to the circuit breaker." },
        ],
    },
    vaulttabs: {
        caption: "Snapshots are encrypted in the browser and the password never leaves the device. The server holds ciphertext, wrapped keys and metadata.",
        steps: [
            { title: "Extension", detail: "Captures open http(s) tabs and skips incognito tabs." },
            { title: "Derive keys", detail: "PBKDF2 (600,000 iterations or more), then HKDF splits an authentication key, which is sent, from a wrapping key, which never is." },
            { title: "Encrypt in the browser", detail: "Random AES-256-GCM master key; each snapshot is bound to the user, device and time." },
            { title: "Fastify and PostgreSQL", detail: "Store ciphertext, wrapped keys, an scrypt hash of the authentication key, and metadata." },
            { title: "PWA or another extension", detail: "Derives the same keys from the password, unwraps the master key and decrypts locally." },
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
        caption: "Nothing is installed unless every gate passed and the image's signed attestation verifies. The cluster runs in CI (kind) and on a laptop (Minikube), not in production.",
        steps: [
            { title: "Push to main", detail: "Documentation-only changes skip the heavy jobs; the secret scan always runs." },
            { title: "Gates", detail: "Backend and frontend tests, PostgreSQL tests, static analysis, and Trivy on the images, the Terraform and the Helm chart." },
            { title: "Build, scan, attest", detail: "Both images are built in parallel, pushed by digest, and given signed provenance and an SBOM." },
            { title: "Verify, then deploy", detail: "The deploy job refuses an image without a valid attestation, installs the chart into a throw-away kind cluster and smoke-tests it through the ingress." },
            { title: "Observe", detail: "Prometheus SLO alerts, Loki logs and a Grafana dashboard on the local cluster; Argo CD applies the promoted values." },
        ],
    },
};
