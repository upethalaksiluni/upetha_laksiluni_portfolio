import type { ServiceRecord } from "./types";

export const research_innovation = [
  {
    slug: "technical-research",
    title: "Technical Research & Feasibility Studies",
    category: "research-innovation",
    icon: "research",
    summary:
      "Investigate technologies, existing solutions and technical feasibility to support informed research and development decisions.",
    overview:
      "Structured technical research support focused on understanding emerging technologies, analysing existing solutions and evaluating potential approaches to scientific and engineering problems.",
    capabilities: [
      "Technology landscape investigation",
      "Academic literature search guidance",
      "Existing research comparison",
      "Technology comparison matrices",
      "Research gap exploration",
      "Technical feasibility studies",
      "Research methodology guidance",
      "Conceptual framework development",
      "Research architecture diagrams",
      "Technical research documentation",
      "Experimental evaluation planning",
    ],
    deliverables: [
      "Technology comparison and source register",
      "Conceptual framework or research planning notes",
      "Feasibility and evaluation plan",
    ],
    technologies: [
      "Artificial Intelligence",
      "Cybersecurity",
      "Software Engineering",
      "Augmented Reality",
      "Spatial Computing",
      "Wearable Computing",
      "Business Information Systems and emerging technologies",
    ],
    audience: "Researchers, students, startups and technology innovation initiatives.",
    positioning: "Research and exploratory",
    projects: [],
    limitations: [
      "Research guidance only: no invented evidence, misrepresented authorship or dishonest completion of assessed work. No licensed engineering services.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "Do you provide research methodology guidance?",
        answer:
          "Yes, research questions, evidence and evaluation approaches can be discussed while preserving the researcher’s authorship.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "research-workspace",
    galleryIds: ["simulation-research", "experimental-visualisation"],
  },
  {
    slug: "technology-prototyping",
    title: "Proof-of-Concept & Emerging Technology Development",
    category: "research-innovation",
    icon: "research",
    summary:
      "Explore innovative technology concepts through conceptual frameworks, simulations and early-stage software prototypes.",
    overview:
      "Research-oriented development support for investigating emerging technology ideas before committing to full-scale product implementation.",
    capabilities: [
      "Proof-of-concept development",
      "Conceptual system design",
      "AI application prototypes",
      "Interactive 3D web prototypes",
      "AR and spatial computing concept exploration",
      "Software simulations",
      "Technology integration experiments",
      "Technical architecture visualisation",
      "Prototype evaluation planning",
      "Innovation feasibility analysis",
    ],
    deliverables: [
      "Agreed prototype",
      "Conceptual architecture and evaluation notes",
      "Documented limitations and next steps",
    ],
    technologies: [
      "Python",
      "JavaScript",
      "TypeScript",
      "Three.js",
      "React",
      "FastAPI and relevant research tools",
    ],
    audience:
      "Researchers, startups, innovators and individuals exploring new technology concepts.",
    positioning: "Research and exploratory",
    projects: [],
    limitations: [
      "Exploratory prototype work only. Scientific novelty, hardware feasibility, production readiness and structural or mechanical safety require separate specialist validation.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "Is a proof of concept a finished product?",
        answer: "No. It tests selected assumptions before a decision on further development.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "spatial-prototype",
    galleryIds: ["augmented-reality-concept", "experimental-visualisation", "simulation-research"],
  },
] satisfies readonly ServiceRecord[];
