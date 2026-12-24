/**
 * Facts about the person that appear on more than one page, and in what /ask can
 * say. Change them here, once.
 */
export const profile = {
    name: "Ujjwal Jain",
    role: "Full-stack engineer, backend-focused, building GenAI products end to end",
    degree: "BSc Computer Science",
    school: "BITS Pilani Digital",
    campus: "Scaler School of Technology, Bengaluru",
    years: "2024–2028",
    cgpa: "8.82",
    github: "https://github.com/Ujjwaljain16",
    location: "Bengaluru, India",
    aiUse: "I use Claude as a coding assistant, for code as well as some of the tests and docs.",
    lookingFor: "Looking for SDE internships in full-stack, backend, AI, and forward-deployed engineering roles",
} as const;

/** The education line shown on the home page. */
export const educationLine = `${profile.degree} · ${profile.school} · ${profile.cgpa} CGPA · ${profile.years}`;
