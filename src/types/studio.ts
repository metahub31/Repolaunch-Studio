export type DomainOption =
  | 'Full-Stack & AI'
  | 'Developer Tools'
  | 'Creative UI'
  | 'Data & Automation';

export type ScopeOption =
  | 'First Repo (Weekend)'
  | 'Portfolio Flagship'
  | 'Open-Source Utility';

export type WorkbenchTab = 'blueprint' | 'readme' | 'files' | 'launch';

export interface IdeaCandidate {
  id: string;
  title: string;
  slug: string;
  hook: string;
  problemSolved: string;
  standoutFactor: string;
  techStack: string[];
  estimatedTime: string;
}

export interface ArchitectureStep {
  id: string;
  layer: string;
  title: string;
  detail: string;
}

export interface MilestoneItem {
  id: string;
  phase: 'Setup' | 'Core Build' | 'Polish & Ship';
  title: string;
  description: string;
  completed: boolean;
}

export interface StarterFile {
  path: string;
  language: string;
  description: string;
  content: string;
}

export interface LaunchKit {
  repoDescription: string;
  topics: string[];
  launchPost: string;
}

export interface ProjectBlueprint {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  domain: DomainOption;
  scope: ScopeOption;
  problemStatement: string;
  whyItStandsOut: string;
  techStack: string[];
  architectureSteps: ArchitectureStep[];
  milestones: MilestoneItem[];
  readmeMarkdown: string;
  starterFiles: StarterFile[];
  launchKit: LaunchKit;
  isStarterTemplate?: boolean;
  createdAt: string;
  updatedAt: string;
}
