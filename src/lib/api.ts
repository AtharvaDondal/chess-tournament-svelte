import { PUBLIC_API_URL } from "$env/static/public";

import axios from "axios";

const API_URL = PUBLIC_API_URL;

export const api = axios.create({
  baseURL: API_URL,
});

// Tournaments
export const getTournaments = () => api.get("/tournaments");
export const getTournament = (id: string) => api.get(`/tournaments/${id}`);
export const createTournament = (data: any) => api.post("/tournaments", data);
export const deleteTournament = (id: string) =>
  api.delete(`/tournaments/${id}`);
export const getStandings = (id: string) =>
  api.get(`/tournaments/${id}/standings`);
export const enrollMultiplePlayers = (
  tournamentId: string,
  playerIds: string[],
) => api.post("/tournaments/enroll-multiple", { tournamentId, playerIds });

// Players
export const getPlayers = () => api.get("/players");
export const createPlayer = (data: any) => api.post("/players", data);
export const updatePlayer = (id: string, data: any) =>
  api.put(`/players/${id}`, data);
export const deletePlayer = (id: string) => api.delete(`/players/${id}`);

// Matches
export const getMatches = (tournamentId: string) =>
  api.get(`/matches/tournament/${tournamentId}`);
export const createRound = (tournamentId: string) =>
  api.post(`/matches/round/${tournamentId}`);
export const updateMatchResult = (matchId: string, data: any) =>
  api.put(`/matches/${matchId}/result`, data);
