export interface Player {
  _id: string;
  name: string;
  email: string;
  rating: number;
  country: string;
  wins: number;
  losses: number;
  draws: number;
  totalMatches: number;
}

export interface Enrollment {
  _id: string;
  tournament: string;
  player: Player;
  status: "active" | "eliminated" | "withdrawn";
  totalPoints: number;
  matchesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  totalTime: number;
  byes: number;
}

export interface Tournament {
  _id: string;
  name: string;
  description: string;
  startDate: string;
  status: "upcoming" | "ongoing" | "completed";
  maxRounds: number;
  currentRound: number;
  players: Player[];
  format: "knockout" | "swiss";
  maxLosses: number;
}

export interface Standing {
  _id: string;
  tournament: string;
  player: Player;
  totalPoints: number;
  matchesPlayed: number;
  wins: number;
  losses: number;
  draws: number;
  totalTime: number;
  byes: number;
  status: "active" | "eliminated";
  eliminationRound: number | null;
  opponents: string[];
}

export interface Match {
  _id: string;
  tournament: string;
  round: number;
  player1: Player;
  player2: Player;
  result: "pending" | "player1-win" | "player2-win" | "draw";
  player1Score: number;
  player2Score: number;
  duration: number;
}
