import {
  Activity,
  BookOpen,
  Boxes,
  Brain,
  BriefcaseBusiness,
  CalendarCheck,
  ChartNoAxesCombined,
  ClipboardCheck,
  Cloud,
  Code,
  Container,
  Cpu,
  Database,
  FileSearch,
  FlaskConical,
  Globe,
  Languages,
  Layers3,
  Lock,
  MessagesSquare,
  Monitor,
  Network,
  Palette,
  Server,
  Settings,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Terminal,
  Users,
  Workflow,
  type LucideIcon,
} from "lucide-react";

import type { IconType } from "react-icons";

import {
  SiAngular,
  SiApachemaven,
  SiBootstrap,
  SiCplusplus,
  SiCss,
  SiDart,
  SiDocker,
  SiDotnet,
  SiEslint,
  SiExpress,
  SiFastapi,
  SiFlutter,
  SiFlyway,
  SiGit,
  SiGithub,
  SiHibernate,
  SiHotwire,
  SiHtml5,
  SiIntellijidea,
  SiJavascript,
  SiJsonwebtokens,
  SiLinux,
  SiMongodb,
  SiMysql,
  SiNextdotjs,
  SiNodedotjs,
  SiNpm,
  SiOpenjdk,
  SiPhp,
  SiPosit,
  SiPostgresql,
  SiPostman,
  SiPrettier,
  SiPython,
  SiQgis,
  SiR,
  SiRabbitmq,
  SiReact,
  SiRedis,
  SiRuby,
  SiRubyonrails,
  SiSelenium,
  SiSpring,
  SiSpringboot,
  SiStimulus,
  SiTailwindcss,
  SiThreedotjs,
  SiTrello,
  SiTurbo,
  SiTypescript,
  SiVitest,
  SiWebgl,
} from "react-icons/si";

import type { ProfessionalSkill, SkillCategoryId } from "@/types/skill";

import styles from "./SkillTechnologyIcon.module.css";

interface TechnologyIconDefinition {
  readonly icon: IconType;
  readonly tone: string;
}

const TECHNOLOGY_ICONS: Readonly<Partial<Record<string, TechnologyIconDefinition>>> = {
  java: {
    icon: SiOpenjdk,
    tone: "orange",
  },

  python: {
    icon: SiPython,
    tone: "blue",
  },

  javascript: {
    icon: SiJavascript,
    tone: "yellow",
  },

  typescript: {
    icon: SiTypescript,
    tone: "blue",
  },

  php: {
    icon: SiPhp,
    tone: "purple",
  },

  html5: {
    icon: SiHtml5,
    tone: "orange",
  },

  css3: {
    icon: SiCss,
    tone: "purple",
  },

  "c-sharp": {
    icon: SiDotnet,
    tone: "purple",
  },

  cpp: {
    icon: SiCplusplus,
    tone: "blue",
  },

  "r-programming": {
    icon: SiR,
    tone: "blue",
  },

  dart: {
    icon: SiDart,
    tone: "cyan",
  },

  ruby: {
    icon: SiRuby,
    tone: "red",
  },

  react: {
    icon: SiReact,
    tone: "cyan",
  },

  angular: {
    icon: SiAngular,
    tone: "red",
  },

  nextjs: {
    icon: SiNextdotjs,
    tone: "neutral",
  },

  bootstrap: {
    icon: SiBootstrap,
    tone: "purple",
  },

  "tailwind-css": {
    icon: SiTailwindcss,
    tone: "cyan",
  },

  hotwire: {
    icon: SiHotwire,
    tone: "orange",
  },

  turbo: {
    icon: SiTurbo,
    tone: "neutral",
  },

  stimulus: {
    icon: SiStimulus,
    tone: "green",
  },

  threejs: {
    icon: SiThreedotjs,
    tone: "neutral",
  },

  webgl: {
    icon: SiWebgl,
    tone: "red",
  },

  "css-modules": {
    icon: SiCss,
    tone: "purple",
  },

  "spring-boot": {
    icon: SiSpringboot,
    tone: "green",
  },

  "spring-data-jpa": {
    icon: SiSpring,
    tone: "green",
  },

  hibernate: {
    icon: SiHibernate,
    tone: "yellow",
  },

  fastapi: {
    icon: SiFastapi,
    tone: "teal",
  },

  nodejs: {
    icon: SiNodedotjs,
    tone: "green",
  },

  expressjs: {
    icon: SiExpress,
    tone: "neutral",
  },

  aspnet: {
    icon: SiDotnet,
    tone: "purple",
  },

  "ruby-on-rails": {
    icon: SiRubyonrails,
    tone: "red",
  },

  postgresql: {
    icon: SiPostgresql,
    tone: "blue",
  },

  mysql: {
    icon: SiMysql,
    tone: "blue",
  },

  mongodb: {
    icon: SiMongodb,
    tone: "green",
  },

  redis: {
    icon: SiRedis,
    tone: "red",
  },

  flyway: {
    icon: SiFlyway,
    tone: "red",
  },

  rabbitmq: {
    icon: SiRabbitmq,
    tone: "orange",
  },

  flutter: {
    icon: SiFlutter,
    tone: "cyan",
  },

  docker: {
    icon: SiDocker,
    tone: "blue",
  },

  linux: {
    icon: SiLinux,
    tone: "yellow",
  },

  selenium: {
    icon: SiSelenium,
    tone: "green",
  },

  postman: {
    icon: SiPostman,
    tone: "orange",
  },

  vitest: {
    icon: SiVitest,
    tone: "green",
  },

  jwt: {
    icon: SiJsonwebtokens,
    tone: "purple",
  },

  "python-automation": {
    icon: SiPython,
    tone: "blue",
  },

  "trello-api": {
    icon: SiTrello,
    tone: "blue",
  },

  rstudio: {
    icon: SiPosit,
    tone: "blue",
  },

  qgis: {
    icon: SiQgis,
    tone: "green",
  },

  git: {
    icon: SiGit,
    tone: "orange",
  },

  github: {
    icon: SiGithub,
    tone: "neutral",
  },

  intellij: {
    icon: SiIntellijidea,
    tone: "neutral",
  },

  maven: {
    icon: SiApachemaven,
    tone: "red",
  },

  npm: {
    icon: SiNpm,
    tone: "red",
  },

  eslint: {
    icon: SiEslint,
    tone: "purple",
  },

  prettier: {
    icon: SiPrettier,
    tone: "yellow",
  },
};

const SKILL_FALLBACK_ICONS: Readonly<Partial<Record<string, LucideIcon>>> = {
  aws: Cloud,
  sql: Database,
  "sql-server": Database,
  vscode: Code,
  powershell: Terminal,
  playwright: ClipboardCheck,
  "power-bi": ChartNoAxesCombined,
  motion: Activity,
  grpc: Network,
  "rest-api": Network,
  "restful-architecture": Network,
  "ci-cd": Workflow,
  "api-integration": Workflow,
  "browser-automation": Monitor,
  "accessibility-testing": ClipboardCheck,
  "web-accessibility": Monitor,
  "artificial-intelligence": Brain,
  "generative-ai": Sparkles,
  cryptography: Lock,
  cybersecurity: ShieldCheck,
  "smart-glasses": Cpu,
  "sensor-technology": Cpu,
  "internet-of-things": Network,
  "literature-reviews": BookOpen,
};

const CATEGORY_ICONS: Readonly<Record<SkillCategoryId, LucideIcon>> = {
  programming: Code,
  "software-engineering": Layers3,
  frontend: Monitor,
  "creative-web": Sparkles,
  backend: Server,
  "full-stack": Boxes,
  architecture: Network,
  databases: Database,
  integration: Workflow,
  mobile: Smartphone,
  "artificial-intelligence": Brain,
  "generative-ai": Sparkles,
  cloud: Cloud,
  devops: Container,
  observability: Activity,
  "quality-assurance": ClipboardCheck,
  cybersecurity: ShieldCheck,
  cryptography: Lock,
  "business-analysis": FileSearch,
  "project-management": CalendarCheck,
  automation: Workflow,
  "data-analytics": ChartNoAxesCombined,
  "ui-ux": Palette,
  research: FlaskConical,
  "emerging-technologies": Cpu,
  "digital-marketing": Globe,
  "it-operations": Settings,
  "development-tools": Terminal,
  leadership: Users,
  "professional-skills": MessagesSquare,
  "industry-knowledge": BriefcaseBusiness,
  languages: Languages,
};

interface SkillTechnologyIconProps {
  readonly skill: Pick<ProfessionalSkill, "id" | "category">;
}

export function SkillTechnologyIcon({ skill }: SkillTechnologyIconProps) {
  const technology = Object.prototype.hasOwnProperty.call(TECHNOLOGY_ICONS, skill.id)
    ? TECHNOLOGY_ICONS[skill.id]
    : undefined;

  if (technology) {
    const TechnologyIcon = technology.icon;

    return (
      <span
        className={styles.technologyIcon}
        data-skill-icon-kind="technology"
        data-skill-icon-tone={technology.tone}
        aria-hidden="true"
      >
        <TechnologyIcon size={22} focusable="false" />
      </span>
    );
  }

  const specificFallback = Object.prototype.hasOwnProperty.call(SKILL_FALLBACK_ICONS, skill.id)
    ? SKILL_FALLBACK_ICONS[skill.id]
    : undefined;

  const FallbackIcon = specificFallback ?? CATEGORY_ICONS[skill.category] ?? Layers3;

  return (
    <span
      className={styles.technologyIcon}
      data-skill-icon-kind="fallback"
      data-skill-icon-tone="category"
      aria-hidden="true"
    >
      <FallbackIcon size={21} strokeWidth={1.7} focusable="false" />
    </span>
  );
}
