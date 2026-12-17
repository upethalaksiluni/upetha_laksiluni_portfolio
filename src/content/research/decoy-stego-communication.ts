import "server-only";

import type { ResearchRecord } from "@/types/research";

export const DECOY_STEGO_RESEARCH = {
  id: "decoy-stego-cryptography",

  slug: "decoy-stego-cryptography",

  title: "A Decoy-Stego-Based Cryptographic Communication Framework for Enterprise Security",

  shortTitle: "Decoy-Stego Enterprise Communication",

  subtitle: "Undergraduate Dissertation in Business Information Systems",

  summary:
    "Secondary-data-based research investigating an evidence-informed conceptual communication framework for confidential enterprise voice messages.",

  description:
    "This undergraduate dissertation investigates how cryptographic protection, binary data splitting, audio steganography, defensive decoy mechanisms and secure communication channels could complement one another within an enterprise communication framework. The research considers confidential voice-message communication between authorised executives in Sri Lanka and the United Kingdom. Its scope is secondary research and conceptual framework development rather than implementation or experimental security testing.",

  category: "cybersecurity",

  secondaryCategories: ["cryptography", "systems-engineering"],

  type: "undergraduate-dissertation",

  status: "ongoing",

  publicationStatus: "draft",

  verification: "source-reviewed",

  validation: "conceptual-only",

  academicContext: {
    programme: "BSc (Hons) Business Information Systems",
    moduleCode: "CIS6000",
    moduleName: "Dissertation",
    awardingInstitution: "Cardiff Metropolitan University",
    deliveryInstitution: "ICBT Campus",
  },

  background:
    "Enterprises regularly exchange sensitive information between authorised organisational stakeholders. Protecting this information involves more than message encryption alone because communication security also depends on authentication, endpoint security, key management, access control and the protection of communication channels. The research examines the complementary roles and limitations of multiple existing security techniques.",

  problemStatement:
    "Existing security techniques address different aspects of confidential communication, but each has limitations. The research investigates how these techniques could be combined in a conceptual enterprise voice-message communication framework while accounting for security requirements, recovery challenges, key management and communication overhead.",

  /*
   * Research aim preserved from the written research proposal.
   */

  aim: "To analyze existing research on cryptographic protection, binary data splitting, audio steganography, cyber deception and secure communication, and to design an evidence-based framework for confidential enterprise voice-message communication.",

  /*
   * Main research question followed by the seven supporting
   * research questions from the written proposal.
   */

  researchQuestions: [
    "How can cryptographic protection, binary data splitting, audio steganography, decoy mechanisms and secure communication channels be integrated into a proposed framework for confidential enterprise voice-message communication?",
    "What security risks affecting enterprise communication are identified in published research and cybersecurity reports?",
    "What cryptographic techniques are suitable for protecting the confidentiality and integrity of voice-message data?",
    "What benefits and limitations of binary data splitting and reconstruction are reported in existing research?",
    "Which audio-steganography techniques have suitable characteristics for concealing encrypted voice-message data?",
    "How can decoy mechanisms and honeytokens help identify suspicious interactions, and what limitations are reported?",
    "What security considerations arise when message data and reconstruction information are transmitted through separate communication channels?",
    "How can these techniques be integrated into a proposed communication framework, and what limitations should be considered?",
  ],

  /*
   * General objective followed by the nine specific objectives
   * from the written proposal.
   */

  objectives: [
    "To investigate existing security techniques and design an evidence-based communication framework that integrates cryptographic protection, binary data splitting, audio steganography, decoy mechanisms and secure communication channels for confidential enterprise voice-message communication.",
    "To examine existing methods of confidential communication and identify their security benefits and limitations.",
    "To analyse published research on cryptography and authenticated encryption, particularly AES-256-GCM.",
    "To investigate existing data-fragmentation and reconstruction methods and their security implications.",
    "To compare audio-steganography techniques using published experimental results and performance measurements.",
    "To examine research on decoy files, honeytokens and cyber-deception mechanisms.",
    "To analyse relevant cybersecurity incidents and technical reports involving communication platforms, user accounts, endpoints and VPN infrastructure.",
    "To investigate the security considerations of separating message data from reconstruction information.",
    "To design a proposed communication framework based on the findings of the secondary data analysis.",
    "To identify the security requirements, limitations and implementation challenges associated with the proposed framework.",
  ],

  methodology: {
    approach: "secondary-data-only",

    summary:
      "The research uses a secondary-data-based approach supported by comparative analysis and conceptual framework development. It does not involve questionnaires, interviews, working prototype development or original experimental security testing.",

    researchDesign:
      "A research-led conceptual design supported by the review and critical assessment of existing academic publications, technical standards, cybersecurity reports and previously published experimental evidence.",

    dataCollection:
      "Relevant peer-reviewed publications, technical standards, cybersecurity incident reports, government and industry publications, suitable public datasets and existing system evaluations are selected using defined relevance and credibility criteria.",

    analysisApproach:
      "The planned analysis combines thematic analysis, comparative analysis, analysis of published quantitative results, cybersecurity incident analysis, research gap analysis and evidence-based conceptual framework assessment.",

    referenceIds: ["alsabhany-2020", "dworkin-2007", "javadpour-2024"],

    evidenceIds: ["dissertation-proposal-review", "dissertation-presentation-review"],
  },

  technologies: [
    {
      id: "authenticated-encryption",
      usage: "examined",
      description: "Research into cryptographic confidentiality and integrity protection.",
      featured: true,
    },
    {
      id: "aes-256-gcm",
      usage: "examined",
      description: "Authenticated encryption considered within the proposed research framework.",
      featured: true,
    },
    {
      id: "data-fragmentation",
      usage: "examined",
      description:
        "Research into published data-fragmentation and reconstruction methods, their reported benefits and their security limitations.",
      featured: true,
    },
    {
      id: "audio-steganography",
      usage: "examined",
      description:
        "Review of published audio-steganography research, its reported benefits and limitations.",
      featured: true,
    },
    {
      id: "defensive-decoys",
      usage: "examined",
      description:
        "Defensive deception mechanisms considered for identifying suspicious interactions.",
      featured: true,
    },
    {
      id: "honeytokens",
      usage: "examined",
      description:
        "Research into monitored decoy resources and their defensive security applications.",
      featured: true,
    },
    {
      id: "secure-communication",
      usage: "examined",
      description:
        "Security considerations relating to enterprise communication, data fragmentation and information recovery.",
      featured: true,
    },
    {
      id: "key-management",
      usage: "proposed",
      description:
        "Cryptographic key protection and lifecycle requirements within the conceptual framework.",
      featured: false,
    },
    {
      id: "identity-and-access-management",
      usage: "proposed",
      description:
        "Consideration of authentication, authorisation and access-control requirements.",
      featured: false,
    },
    {
      id: "privacy-engineering",
      usage: "proposed",
      description:
        "Consideration of privacy, responsible information handling and cross-border communication requirements.",
      featured: false,
    },
  ],

  literatureOverview: [
    {
      id: "authenticated-encryption-literature",
      title: "Cryptography and Authenticated Encryption",
      description:
        "The proposal examines authenticated encryption as a component of confidential communication. It distinguishes cryptographic protection from the broader security requirements of communication infrastructure and user endpoints.",
      referenceIds: ["dworkin-2007"],
      evidenceIds: ["dissertation-proposal-review"],
      displayOrder: 1,
    },
    {
      id: "audio-steganography-literature",
      title: "Digital Audio Steganography",
      description:
        "The proposal reviews existing digital audio steganography research and identifies the importance of evaluating media suitability, robustness, detectability and limitations.",
      referenceIds: ["alsabhany-2020"],
      evidenceIds: ["dissertation-proposal-review"],
      displayOrder: 2,
    },
    {
      id: "defensive-deception-literature",
      title: "Cyber Deception and Defensive Monitoring",
      description:
        "The proposal examines research concerning defensive deception techniques and their potential contribution to suspicious-activity monitoring. It also recognises limitations involving false alerts and the identification of decoy mechanisms.",
      referenceIds: ["javadpour-2024"],
      evidenceIds: ["dissertation-proposal-review", "dissertation-presentation-review"],
      displayOrder: 3,
    },
  ],

  conceptualFramework: {
    title: "Decoy-Stego Enterprise Communication Framework",

    description:
      "The proposed conceptual framework investigates the complementary relationships between cryptographic protection, data fragmentation, audio steganography, defensive deception, secure communication and authorised information recovery. The framework must be assessed against relevant security requirements and existing research evidence. It is not presented as an implemented enterprise security product.",

    diagramIds: [],

    referenceIds: ["alsabhany-2020", "dworkin-2007", "javadpour-2024"],

    evidenceIds: ["dissertation-proposal-review"],
  },

  /*
   * This is an ongoing dissertation.
   * Do not introduce uncompleted findings or fabricated metrics.
   */

  findings: [],

  limitations: [
    "The research depends on the availability and quality of published information.",
    "Existing studies may use different experimental conditions, datasets and measurement approaches.",
    "Cybersecurity incident reports may provide incomplete technical information.",
    "Published steganography findings may not generalise to every audio format or processing condition.",
    "Decoy mechanisms may produce false alerts or be recognised.",
    "Cryptographic key exposure and compromised endpoints remain relevant security concerns.",
    "Using separate communication channels does not automatically establish their security or independence.",
    "The main research scope is confidential voice-message communication. Document-based communication is a potential additional application rather than part of the main evaluation.",
    "The dissertation does not develop a working prototype or provide original experimental validation of the proposed framework.",
  ],

  ethicalConsiderations: [
    "The study uses secondary information and does not conduct interviews or questionnaires.",
    "Academic sources must be appropriately acknowledged.",
    "Dataset licences and access conditions must be respected.",
    "Information obtained from cybersecurity reports must be handled responsibly.",
    "Unnecessary operational details that could support unauthorised activities must not be included.",
    "Relevant privacy and cross-border information-handling considerations require appropriate review.",
  ],

  safetyConsiderations: [
    "The conceptual framework must not be interpreted as proof of production-level security.",
    "The study does not establish guaranteed confidentiality, protection against every threat or resistance to all forms of analysis.",
    "Confidential academic documents and unpublished technical details must not be exposed through the public portfolio.",
  ],

  futureWork: [
    "Complete the secondary research, evidence matrix and comparative analysis.",
    "Complete the evidence-based assessment of the conceptual framework.",
    "Document the final research findings and limitations when the dissertation has been completed.",
    "Consider controlled future implementation and experimental evaluation only as separate work outside the current dissertation scope.",
  ],

  gallery: [],

  documents: [],

  /*
   * Bibliographic records transcribed from the proposal and
   * proposal presentation.
   *
   * The original publications have not yet been independently
   * checked for this catalogue, so their public approval and
   * verification remain pending.
   */

  references: [
    {
      id: "alsabhany-2020",
      type: "journal-article",
      title:
        "Digital audio steganography: Systematic review, classification, and analysis of the current state of the art",
      citation:
        "AlSabhany, A.A., Ali, A.H., Mohd Ridzuan, F.H., Ab Halim, A.H. and Mokhtar, M.R. (2020) Digital audio steganography: Systematic review, classification, and analysis of the current state of the art. Computer Science Review, 38, 100316.",
      publicationYear: 2020,
      doi: "10.1016/j.cosrev.2020.100316",
      href: "https://doi.org/10.1016/j.cosrev.2020.100316",
      approval: "pending-review",
      verification: "pending-review",
      displayOrder: 1,
    },
    {
      id: "dworkin-2007",
      type: "technical-standard",
      title:
        "Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC",
      citation:
        "Dworkin, M. (2007) Recommendation for Block Cipher Modes of Operation: Galois/Counter Mode (GCM) and GMAC. NIST Special Publication 800-38D. National Institute of Standards and Technology.",
      publicationYear: 2007,
      doi: "10.6028/NIST.SP.800-38D",
      href: "https://doi.org/10.6028/NIST.SP.800-38D",
      approval: "pending-review",
      verification: "pending-review",
      displayOrder: 2,
    },
    {
      id: "javadpour-2024",
      type: "journal-article",
      title: "A comprehensive survey on cyber deception techniques to improve honeypot performance",
      citation:
        "Javadpour, A., Ja'fari, F., Taleb, T., Shojafar, M. and Benzaïd, C. (2024) A comprehensive survey on cyber deception techniques to improve honeypot performance. Computers & Security, 140, 103792.",
      publicationYear: 2024,
      doi: "10.1016/j.cose.2024.103792",
      href: "https://doi.org/10.1016/j.cose.2024.103792",
      approval: "pending-review",
      verification: "pending-review",
      displayOrder: 3,
    },
  ],

  evidence: [
    {
      id: "dissertation-proposal-review",
      type: "academic-document",
      title: "Dissertation Research Proposal",
      description:
        "The written research proposal was reviewed to establish the research title, aim, questions, objectives, proposed methodology, conceptual scope and limitations. The full academic document is not included as a public portfolio asset.",
      referenceIds: ["alsabhany-2020", "dworkin-2007", "javadpour-2024"],
      documentIds: [],
      imageIds: [],
      verification: "source-reviewed",
      approval: "pending-review",
      displayOrder: 1,
    },
    {
      id: "dissertation-presentation-review",
      type: "academic-document",
      title: "Research Proposal Presentation",
      description:
        "The presentation was reviewed to confirm the dissertation context and conceptual research boundaries. The original written proposal remains authoritative for the complete research aim, questions and objectives.",
      referenceIds: ["alsabhany-2020", "dworkin-2007", "javadpour-2024"],
      documentIds: [],
      imageIds: [],
      verification: "source-reviewed",
      approval: "pending-review",
      displayOrder: 2,
    },
  ],

  relatedResearchIds: [],

  relatedProjectIds: [],

  relatedSkillIds: [],

  featured: true,

  displayOrder: 2,

  seo: {
    title: "Decoy-Stego Enterprise Communication Research",

    description:
      "An ongoing undergraduate dissertation investigating a conceptual enterprise communication security framework through secondary data analysis.",

    keywords: [
      "Enterprise Security",
      "Cryptography",
      "Authenticated Encryption",
      "AES-256-GCM",
      "Audio Steganography",
      "Data Fragmentation",
      "Cyber Deception",
      "Honeytokens",
      "Communication Security",
      "Secondary Data Research",
    ],

    indexable: false,
  },
} as const satisfies ResearchRecord;
