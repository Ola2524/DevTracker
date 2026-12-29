export interface MarketSkill {
  skillName: string;
  demandRank: number;
  inUserRoadmap?: boolean;
  userNodeStatus?: string | null;
}

export interface MarketSkillsResponse {
  track: string;
  lastUpdated: string;
  isStale: boolean;
  skills: MarketSkill[];
}

export interface MarketInsightsResponse {
  track: string;
  lastUpdated: string;
  isStale: boolean;
  topSkills: MarketSkill[];
  missingFromRoadmap: MarketSkill[];
  roadmapCoverage: number;
}
