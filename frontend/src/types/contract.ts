export enum Outcome {
  Home = 0,
  Draw = 1,
  Away = 2,
  Void = 3,
}

export interface MatchPool {
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  creator: string;
  baseStake: bigint;
  deadline: bigint;
  prizePool: bigint;
  settled: boolean;
  cancelled: boolean;
  revealPending: boolean;
  winningOutcome: Outcome;
  outcomeCounts: [bigint, bigint, bigint];
  totalBets: bigint;
}

export interface BetInfo {
  claimed: boolean;
  exists: boolean;
  decryptedDirection: number;
}

export interface MatchData extends MatchPool {
  status: "live" | "upcoming" | "settled";
  timeRemaining?: string;
}
