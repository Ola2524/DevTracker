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

export interface AuthUser {
 id: string;
 email: string;
 name: string | null;
}

export interface AuthResponse {
 user: AuthUser;
 accessToken: string;
 refreshToken: string;
}

export interface RefreshResponse {
 accessToken: string;
 refreshToken: string;
}

export interface MeResponse {
 user: AuthUser;
 profile: {
  assessedLevel: string;
  track: string | null;
  xp: number;
  gamifiedLevel: number;
  streakCount: number;
  lastActiveDate: string | null;
  isProfilePublic: boolean;
 } | null;
}
