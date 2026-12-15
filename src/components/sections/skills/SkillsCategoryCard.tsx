import {
  Activity,
  BookOpen,
  Bot,
  Brain,
  Building,
  CalendarCheck,
  ChartNoAxesCombined,
  ChevronRight,
  ClipboardCheck,
  Cloud,
  Code2,
  Container,
  Cpu,
  Database,
  FileSearch,
  FlaskConical,
  Globe,
  Languages,
  Layers,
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
  Boxes,
} from "lucide-react";

import type { SkillCategoryGroup, SkillCategoryId } from "@/types/skill";

import styles from "./SkillsCatalogue.module.css";

const CATEGORY_ICONS = {
  programming: Code2,
  "software-engineering": Layers,
  frontend: Monitor,
  "creative-web": Sparkles,
  backend: Server,
  "full-stack": Boxes,
  architecture: Network,
  databases: Database,
  integration: Workflow,
  mobile: Smartphone,
  "artificial-intelligence": Brain,
  "generative-ai": Bot,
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
  "industry-knowledge": Building,
  languages: Languages,
} satisfies Record<SkillCategoryId, typeof Code2>;

export function CategoryIcon({
  category,
  size = 28,
}: {
  readonly category: SkillCategoryId;
  readonly size?: number;
}) {
  const Icon = CATEGORY_ICONS[category] ?? BookOpen;

  return <Icon size={size} strokeWidth={1.7} aria-hidden="true" />;
}

interface SkillsCategoryCardProps {
  readonly group: SkillCategoryGroup;
  readonly index: number;
  readonly view: "grid" | "list";
  readonly onSelect: (id: SkillCategoryId) => void;
}

export function SkillsCategoryCard({ group, index, view, onSelect }: SkillsCategoryCardProps) {
  const { category, count } = group;

  return (
    <button
      type="button"
      className={styles.categoryCard}
      data-accent={category.accent}
      data-view={view}
      data-skill-category={category.id}
      aria-label={`Explore ${category.name}, ${count} skills`}
      onClick={() => onSelect(category.id)}
    >
      {view === "list" && (
        <span className={styles.categoryIndex} aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
      )}

      <span className={styles.categoryIcon}>
        <CategoryIcon category={category.id} />
      </span>

      <span className={styles.categoryContent}>
        <span className={styles.categoryName}>{category.name}</span>

        <span className={styles.categoryCount}>
          {count} {count === 1 ? "skill" : "skills"}
        </span>

        <span className={styles.categoryDescription}>{category.description}</span>
      </span>

      <ChevronRight size={19} className={styles.categoryArrow} aria-hidden="true" />
    </button>
  );
}
