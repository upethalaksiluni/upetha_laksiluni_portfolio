import type { ServiceRecord } from "./types";

export const ai_data = [
  {
    slug: "ai-integration",
    title: "Artificial Intelligence Integration",
    category: "ai-data",
    icon: "ai",
    summary:
      "Integrate AI-powered functionality into software applications and existing digital workflows.",
    overview:
      "Practical AI integration services focused on connecting suitable artificial intelligence capabilities with conventional software applications while considering reliability, privacy, human oversight and operational requirements.",
    capabilities: [
      "AI API integration",
      "AI-powered application features",
      "Intelligent chatbot integration",
      "AI-assisted document processing",
      "Text analysis functionality",
      "AI-assisted recommendations",
      "Prompt engineering",
      "AI workflow automation",
      "AI proof-of-concept development",
      "AI integration feasibility assessment",
    ],
    deliverables: [
      "AI-enabled prototype or scoped feature",
      "Integration configuration",
      "Evaluation and limitation notes",
    ],
    technologies: [
      "Python",
      "FastAPI",
      "JavaScript",
      "REST APIs",
      "LLM APIs",
      "AI service interfaces",
    ],
    audience:
      "Startups, software applications, research prototypes and businesses exploring AI adoption.",
    positioning: "Research and exploratory",
    projects: [
      {
        slug: "ai-chat",
        title: "AI Chat",
        context: "Related conversational application project.",
      },
      {
        slug: "skillbridge-ai",
        title: "SkillBridge AI",
        context: "Related software engineering and application development work.",
      },
    ],
    limitations: [
      "AI responses require human review. Custom model training, guaranteed accuracy and unapproved data sharing are out of scope.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "Can AI functionality be added to an existing system?",
        answer: "Yes, where appropriate interfaces and privacy requirements can be established.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "ai-business-integration",
    galleryIds: ["statistical-modelling"],
  },
  {
    slug: "data-analytics-business-intelligence",
    title: "Data Analytics & Business Intelligence",
    category: "ai-data",
    icon: "ai",
    summary:
      "Convert structured business data into meaningful reports, visualisations and decision-support insights.",
    overview:
      "Data analytics services supporting the understanding of business performance, operational trends and relationships within datasets through structured analysis and visual reporting.",
    capabilities: [
      "Exploratory data analysis",
      "Data cleaning and preparation",
      "Descriptive statistical analysis",
      "Business performance analysis",
      "KPI development",
      "Interactive dashboards",
      "Business intelligence reporting",
      "Trend analysis",
      "Data visualisation",
      "Analytical report preparation",
    ],
    deliverables: [
      "Prepared dataset and documented transformations",
      "Dashboard or visual report",
      "Interpretation and reproducible analysis notes",
    ],
    technologies: ["R", "RStudio", "Python", "Power BI", "Microsoft Excel", "SQL", "PostgreSQL"],
    audience:
      "Small businesses, researchers, operational teams and organisations requiring data-driven insights.",
    positioning: "Academic and applied knowledge",
    projects: [],
    limitations: [
      "Applied and academic capability; analysis depends on data quality. Business outcomes are not guaranteed.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "What data is needed?",
        answer: "An authorised dataset, clear questions and definitions of the relevant measures.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "analytics-dashboard",
    galleryIds: ["spatial-dashboard", "statistical-modelling"],
  },
  {
    slug: "statistical-predictive-analytics",
    title: "Statistical Analysis & Predictive Analytics",
    category: "ai-data",
    icon: "ai",
    summary:
      "Investigate data relationships and develop statistical models to support evidence-based decision-making.",
    overview:
      "Applied statistical analysis and exploratory predictive modelling services based on academic knowledge and practical analytical projects. Methods are selected according to dataset characteristics, research objectives and statistical assumptions.",
    capabilities: [
      "Descriptive statistics",
      "Correlation analysis",
      "Simple linear regression",
      "Multiple linear regression",
      "Hypothesis testing",
      "Statistical visualisation",
      "Exploratory forecasting",
      "Model evaluation",
      "Statistical interpretation",
      "Reproducible analysis scripts",
    ],
    deliverables: [
      "Reproducible analysis scripts",
      "Diagnostic and model evaluation outputs",
      "Interpretation and assumptions report",
    ],
    technologies: ["R", "RStudio", "Python", "Excel", "statistical libraries"],
    audience:
      "Researchers, students requiring methodological guidance, small businesses and exploratory analytical projects.",
    positioning: "Academic and applied knowledge",
    projects: [],
    limitations: [
      "Academic and project-based capability; advanced statistical consulting requires separate assessment. Predictions are not guarantees.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "How is a model selected?",
        answer:
          "Methods are selected according to the question, data quality and assumptions, with suitable validation.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "statistical-modelling",
    galleryIds: ["analytics-dashboard"],
  },
  {
    slug: "gis-spatial-analysis",
    title: "GIS & Spatial Data Analysis",
    category: "ai-data",
    icon: "database",
    summary:
      "Explore geographical information and spatial relationships using digital mapping and analytical tools.",
    overview:
      "Project-based geographical information system services supporting spatial data visualisation, geographical analysis and preliminary location-based decision-making.",
    capabilities: [
      "Digital map creation",
      "Spatial data visualisation",
      "Geographical data preparation",
      "Spatial database exploration",
      "Location suitability analysis",
      "Weighted overlay analysis",
      "Geospatial reporting",
      "Basic spatial decision-support models",
      "Thematic map development",
    ],
    deliverables: [
      "Thematic maps",
      "Documented spatial data preparation",
      "Preliminary suitability analysis and limitations",
    ],
    technologies: ["QGIS", "Google Earth", "PostgreSQL", "PostGIS", "spatial datasets"],
    audience:
      "Academic research, preliminary planning studies and small-scale geographical analysis projects.",
    positioning: "Academic and applied knowledge",
    projects: [],
    limitations: [
      "Academic and project-based capability; not professional land surveying or a certified geographical assessment.",
      "Availability, cost, scope and deliverables are agreed before an engagement.",
    ],
    faqs: [
      {
        question: "Can you compare potential locations?",
        answer:
          "Preliminary comparisons can be explored using suitable spatial datasets and transparent criteria.",
      },
      {
        question: "How do we agree on the scope?",
        answer:
          "Send your requirements and desired outcomes for an initial discussion. Scope, availability and deliverables are agreed before work begins.",
      },
    ],
    coverId: "spatial-dashboard",
    galleryIds: ["analytics-dashboard"],
  },
] satisfies readonly ServiceRecord[];
