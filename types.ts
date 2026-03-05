
export type Mode = 'landing' | 'pit' | 'match' | 'data' | 'teams' | 'chat' | 'manual' | 'admin';

export interface User {
  name: string;
  role: 'scout' | 'admin';
  deviceId: string;
  assignedTeam?: string;
}

export interface PitData {
  id: string;
  teamNumber: string;
  teamName: string;
  driveType: string;
  weight: number;
  autoCapabilities: string[];
  intakeType: string;
  dimensions: string;
  climbLevel?: string;
  indexType: string;
  swerveModel: string;
  intakeEfficiency: number;
  indexEfficiency: number;
  shooterEfficiency: number;
  imageUrl?: string;
  videoUrl?: string;
  notes: string;
  timestamp: number;
  flagged?: boolean; // New flag for data validation
}

export type AlliancePosition = 'Red 1' | 'Red 2' | 'Red 3' | 'Blue 1' | 'Blue 2' | 'Blue 3';

export type RobotRole = 'cycling' | 'scoring' | 'feeding' | 'defending' | 'immobile';
export type AccuracyRange = '90-100%' | '80-90%' | '70-80%' | '60-70%' | '50-60%' | '<50%';
export type FeederType = 'continuous' | 'stop_to_shoot' | 'dump';
export type DefenseEffectiveness = 'great' | 'good' | 'average' | 'poor' | 'terrible';
export type DriverAbility = 'exceptional' | 'great' | 'average' | 'below_average' | 'poor';

export interface MatchData {
  id: string;
  matchNumber: number;
  alliancePosition: AlliancePosition;
  teamNumber: string;
  startingPosition?: number;
  
  // Tactical Timeline Events
  events: {
    time: number; // seconds from start
    type: 'intake_fuel' | 'score_high' | 'score_low' | 'feed' | 'cross_obstacle' | 'tower_climb_start' | 'tower_climb_end' | 'auto_mobility' | 'defense_start' | 'defense_end' | 'robot_break';
    duration?: number; // for drag actions or duration-based actions
    count?: number; // for count-based shooting
    x?: number;
    y?: number;
  }[];

  // Post Match Questions
  roles: RobotRole[];
  accuracy?: AccuracyRange;
  feederTypes: FeederType[];
  defenseEffectiveness?: DefenseEffectiveness;
  intakeGround: boolean;
  intakeOutpost: boolean;
  traversedObstacles: string[];
  autoMobility: boolean;
  towerClimbStatus: 'none' | 'parked' | 'shallow' | 'deep' | 'failed';
  fuelScoredHigh: number;
  fuelScoredLow: number;
  beachedOnFuel: boolean;
  beachedOnBump: boolean;
  driverAbility: DriverAbility;
  scoresWhileMoving: boolean;
  robotBroke: boolean;
  breakDescription?: string;

  // Legacy/Summary fields (for dashboard compatibility)
  autoFuelScored: number;
  autoClimb: boolean;
  active1Score: number;
  active2Score: number;
  minorFouls: number;
  majorFouls: number;
  winStatus?: boolean;
  finalRedScore?: number;
  finalBlueScore?: number;
  rankingPoints?: number;
  generalNotes: string;
  scoutName?: string;
  timestamp: number;
  flagged?: boolean;
}

export interface Team {
  number: string;
  name: string;
  location: string;
  summary?: string;
}

export interface PresenceData {
  deviceId: string;
  userName: string;
  lastActive: number;
  currentMode: string;
  currentTeamTarget?: string;
  batteryLevel?: number;
  platform?: string;
  status: 'active' | 'offline';
  version?: string;
}
