export const ABOUT_CONTENT = {
  eyebrow: "01 / Professional Profile",

  heading: "Engineering with purpose.",

  subtitle: "Bridging software engineering, business understanding and technology innovation.",

  biography: [
    "I am Upetha Laksiluni, a software engineer with a multidisciplinary interest in full-stack development, backend engineering, cloud technologies and intelligent digital systems.",

    "My professional background includes software development and DevOps experience, working with modern programming languages, web technologies, databases, APIs and software deployment practices.",

    "Alongside my technical background, I am pursuing a BSc (Hons) in Business Information Systems, building a broader understanding of how technology supports business operations, decision-making and organisational improvement.",

    "I am particularly interested in the relationship between software architecture, business requirements, emerging technologies and research-driven innovation.",
  ],

  extendedBiography: [
    "My engineering approach begins with understanding the problem, identifying requirements and evaluating suitable technical solutions before moving into implementation.",

    "I value maintainable code, structured system design, accessibility, security, quality assurance and reliable deployment practices throughout the software development lifecycle.",

    "Beyond application development, I explore research areas involving artificial intelligence, cybersecurity, cryptographic communication, wearable technologies and intelligent information systems.",

    "My long-term professional objective is to contribute to meaningful technology solutions that combine practical engineering, analytical thinking and responsible innovation.",
  ],

  profileFacts: [
    {
      id: "profession",

      label: "Professional Identity",

      value: "Software Engineer",
    },

    {
      id: "specialisation",

      label: "Primary Focus",

      value: "Full-Stack & Backend Engineering",
    },

    {
      id: "education",

      label: "Current Education",

      value: "BSc (Hons) Business Information Systems",
    },

    {
      id: "qualification",

      label: "Technical Qualification",

      value: "HND in Software Engineering",
    },

    {
      id: "location",

      label: "Based In",

      value: "Sri Lanka",
    },

    {
      id: "languages",

      label: "Languages",

      value: "English and Sinhala",
    },
  ],

  principles: [
    {
      id: "engineering",

      title: "Engineering Mindset",

      description:
        "Developing structured, maintainable and reliable software solutions with attention to architecture, implementation and long-term quality.",
    },

    {
      id: "business",

      title: "Business-Oriented Thinking",

      description:
        "Understanding stakeholder requirements and connecting technical decisions with practical business objectives.",
    },

    {
      id: "research",

      title: "Research & Innovation",

      description:
        "Exploring emerging technologies through literature reviews, conceptual frameworks and evidence-driven research.",
    },

    {
      id: "learning",

      title: "Continuous Development",

      description:
        "Expanding professional capabilities through practical projects, academic studies and independent technical learning.",
    },
  ],

  interests: [
    {
      id: "software",

      title: "Software Architecture",

      description:
        "Backend architecture, distributed systems, microservices and enterprise application development.",
    },

    {
      id: "artificial-intelligence",

      title: "Artificial Intelligence",

      description:
        "Intelligent applications, AI integration and research into emerging computational technologies.",
    },

    {
      id: "cybersecurity",

      title: "Cybersecurity",

      description:
        "Secure communication, cryptography, information protection and security-aware system design.",
    },

    {
      id: "cloud",

      title: "Cloud & DevOps",

      description:
        "Containerisation, deployment automation and reliable software delivery practices.",
    },

    {
      id: "business-information-systems",

      title: "Business Information Systems",

      description:
        "Business analysis, process improvement, information systems and technology project management.",
    },

    {
      id: "data",

      title: "Data & Analytics",

      description: "Data analysis, business intelligence and evidence-based decision-making.",
    },
  ],

  careerObjective:
    "To contribute to the development of reliable, secure and intelligent digital solutions while continuously strengthening my capabilities across software engineering, enterprise technologies and research-driven innovation.",
} as const;

export type AboutContent = typeof ABOUT_CONTENT;

export type AboutPrinciple = AboutContent["principles"][number];

export type ProfessionalInterest = AboutContent["interests"][number];
