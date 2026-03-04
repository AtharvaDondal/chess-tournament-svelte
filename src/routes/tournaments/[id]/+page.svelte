<script lang="ts">
  import { page } from "$app/stores";
  import { onMount } from "svelte";
  import Button from "$lib/components/ui/button/button.svelte";
  import * as Dialog from "$lib/components/ui/dialog";
  import { Checkbox } from "$lib/components/ui/checkbox";
  import { Label } from "$lib/components/ui/label";
  import * as Table from "$lib/components/ui/table";
  import * as Tabs from "$lib/components/ui/tabs";
  import { Badge } from "$lib/components/ui/badge";
  import {
    Users,
    Swords,
    Clock,
    Crown,
    CheckSquare,
    Trophy,
  } from "lucide-svelte";
  import {
    getTournaments,
    getStandings,
    getMatches,
    enrollMultiplePlayers,
    createRound,
    updateMatchResult,
    getPlayers,
  } from "$lib/api";
  import type { Match, Player, Tournament, Enrollment } from "../../../types";
  // Get id from URL params
  $: id = $page.params.id;

  let tournament: Tournament | null = null;
  let standings: Enrollment[] = [];
  let matches: Match[] = [];
  let players: Player[] = [];
  let loading = true;
  let isEnrollOpen = false;
  let selectedPlayers: string[] = [];

  // Store for duration inputs
  let durationValues: Record<string, string> = {};

  const fetchData = async () => {
    if (!id) return;
    try {
      const [tourRes, standRes, matchRes, playerRes] = await Promise.all([
        getTournaments(),
        getStandings(id),
        getMatches(id),
        getPlayers(),
      ]);
      tournament = tourRes.data.find((t: Tournament) => t._id === id) || null;
      standings = standRes.data;
      matches = matchRes.data;
      players = playerRes.data.filter(
        (p: Player) =>
          !tourRes.data
            .find((t: Tournament) => t._id === id)
            ?.players.some((tp: Player) => tp._id === p._id),
      );
    } catch (error) {
      console.error("Failed to fetch data:", error);
      alert("Failed to fetch data");
    } finally {
      loading = false;
    }
  };

  onMount(() => {
    fetchData();
  });

  // Re-fetch when id changes
  $: if (id) fetchData();

  const togglePlayerSelection = (playerId: string) => {
    selectedPlayers = selectedPlayers.includes(playerId)
      ? selectedPlayers.filter((pid) => pid !== playerId)
      : [...selectedPlayers, playerId];
  };

  const selectAllPlayers = () => {
    if (selectedPlayers.length === players.length) {
      selectedPlayers = [];
    } else {
      selectedPlayers = players.map((p) => p._id);
    }
  };

  const handleEnrollMultiple = async () => {
    if (!id || selectedPlayers.length === 0) return;
    try {
      await enrollMultiplePlayers(id, selectedPlayers);
      isEnrollOpen = false;
      selectedPlayers = [];
      fetchData();
      alert(`Successfully enrolled ${selectedPlayers.length} players!`);
    } catch (error) {
      console.error("Failed to enroll players:", error);
      alert("Failed to enroll players");
    }
  };

  const handleCreateRound = async () => {
    if (!id) return;
    try {
      const response = await createRound(id);
      alert(response.data.message || "New round created!");
      fetchData();
    } catch (error) {
      console.log(error);
      alert("Failed to create round");
    }
  };

  const handleMatchResult = async (
    matchId: string,
    result: string,
    duration: number,
  ) => {
    try {
      await updateMatchResult(matchId, { result, duration });
      fetchData();
    } catch (error) {
      console.error("Failed to update match result:", error);
      alert("Failed to update match");
    }
  };

  const handleAutoResult = async (matchId: string) => {
    try {
      await updateMatchResult(matchId, { auto: true });
      fetchData();
    } catch (error) {
      console.error("Failed to generate auto result:", error);
      alert("Failed to generate auto result");
    }
  };

  const getDuration = (matchId: string): number => {
    const val = durationValues[matchId];
    return val ? parseInt(val) : 30;
  };

  // Derived values
  $: currentRoundMatches = matches.filter(
    (m) => m.round === tournament?.currentRound,
  );
  $: isCompleted = tournament?.status === "completed";
  $: activePlayersCount = standings.filter((s) => s.status === "active").length;
  $: hasPendingMatches = currentRoundMatches.some(
    (m) => m.result === "pending",
  );
  $: isMaxRoundsReached = tournament
    ? tournament.currentRound >= tournament.maxRounds
    : false;
  $: rounds = Array.from(new Set(matches.map((m) => m.round))).sort(
    (a, b) => a - b,
  );
</script>

{#if loading}
  <div class="text-center py-8">Loading...</div>
{:else if !tournament}
  <div class="text-center py-8">Tournament not found</div>
{:else}
  <div class="space-y-6">
    <div class="flex justify-between items-start">
      <div>
        <h1 class="text-3xl font-bold text-slate-900">
          {tournament.name}
        </h1>
        <div class="flex items-center gap-4 mt-2">
          <Badge
            variant={tournament.status === "ongoing" ? "default" : "secondary"}
          >
            {tournament.status}
          </Badge>
          <span class="text-slate-600">
            Round {tournament.currentRound} of {tournament.maxRounds}
          </span>
          <span class="text-slate-600">
            {tournament.players.length} players
          </span>
        </div>
      </div>
      <div class="flex gap-2">
        <Button onclick={() => (isEnrollOpen = true)} variant="outline">
          <Users class="w-4 h-4 mr-2" />
          Enroll Players
        </Button>

        {#if isCompleted || activePlayersCount <= 1}
          <Button disabled variant="secondary">
            <Trophy class="w-4 h-4 mr-2" />
            Tournament Completed
          </Button>
        {:else if hasPendingMatches}
          <Button disabled variant="secondary">
            <Clock class="w-4 h-4 mr-2" />
            Complete Current Round
          </Button>
        {:else if isMaxRoundsReached}
          <Button disabled variant="secondary">
            <Trophy class="w-4 h-4 mr-2" />
            Max Rounds Reached
          </Button>
        {:else}
          <Button onclick={handleCreateRound}>
            <Swords class="w-4 h-4 mr-2" />
            Start Next Round
          </Button>
        {/if}
      </div>
    </div>

    <Tabs.Root value="standings" class="w-full">
      <Tabs.List>
        <Tabs.Trigger value="standings">Standings</Tabs.Trigger>
        <Tabs.Trigger value="matches">Matches</Tabs.Trigger>
        <Tabs.Trigger value="current">Current Round</Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content value="standings" class="space-y-4">
        {#if tournament.status !== "upcoming" && standings.length >= 3}
          <!-- Winner Podium -->
          <div
            class="bg-gradient-to-b from-slate-50 to-white rounded-2xl p-6 mb-6"
          >
            <h2 class="text-xl font-bold text-center mb-6 text-slate-800">
              🏆 Top 3 Winners 🏆
            </h2>

            <div class="flex justify-center items-end gap-4">
              <!-- 2nd Place -->
              <div class="flex flex-col items-center">
                <div
                  class="w-20 h-24 bg-gray-300 rounded-t-lg flex items-center justify-center text-3xl"
                >
                  🥈
                </div>
                <div
                  class="bg-white border border-gray-200 rounded-b-lg p-2 w-24 text-center -mt-1"
                >
                  <p class="font-bold text-xs truncate">
                    {standings[1].player.name}
                  </p>
                  <p class="text-lg font-bold text-blue-600">
                    {standings[1].totalPoints}
                  </p>
                </div>
              </div>

              <!-- 1st Place -->
              <div class="flex flex-col items-center -mt-4">
                <div
                  class="w-24 h-32 bg-yellow-300 rounded-t-lg flex items-center justify-center text-4xl relative"
                >
                  🥇
                  <Crown
                    class="absolute -top-3 w-6 h-6 text-yellow-600 fill-yellow-600"
                  />
                </div>
                <div
                  class="bg-white border-2 border-yellow-300 rounded-b-lg p-2 w-28 text-center -mt-1"
                >
                  <p class="font-bold text-sm truncate">
                    {standings[0].player.name}
                  </p>
                  <p class="text-xl font-bold text-blue-600">
                    {standings[0].totalPoints}
                  </p>
                </div>
              </div>

              <!-- 3rd Place -->
              <div class="flex flex-col items-center">
                <div
                  class="w-20 h-20 bg-orange-300 rounded-t-lg flex items-center justify-center text-3xl"
                >
                  🥉
                </div>
                <div
                  class="bg-white border border-orange-200 rounded-b-lg p-2 w-24 text-center -mt-1"
                >
                  <p class="font-bold text-xs truncate">
                    {standings[2].player.name}
                  </p>
                  <p class="text-lg font-bold text-blue-600">
                    {standings[2].totalPoints}
                  </p>
                </div>
              </div>
            </div>
          </div>
        {:else if tournament.status === "upcoming" && standings.length > 0}
          <div class="bg-blue-50 rounded-2xl p-8 mb-6 text-center">
            <Swords class="w-12 h-12 text-blue-500 mx-auto mb-4" />
            <h2 class="text-xl font-bold text-slate-800">
              Tournament Starting Soon
            </h2>
            <p class="text-slate-600 mt-2">
              {standings.length} players enrolled. Click "Start Next Round" to begin!
            </p>
          </div>
        {/if}

        <!-- Standings Table -->
        <div class="bg-white rounded-lg shadow border border-slate-200">
          <Table.Root>
            <Table.Header>
              <Table.Row>
                <Table.Head class="w-16">Rank</Table.Head>
                <Table.Head>Player</Table.Head>
                <Table.Head>Points</Table.Head>
                <Table.Head>Matches</Table.Head>
                <Table.Head>Wins</Table.Head>
                <Table.Head>Byes</Table.Head>
                <Table.Head>Total Time</Table.Head>
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {#each standings as standing, index (standing._id)}
                {@const rowClass =
                  standing.status === "eliminated" && index >= 3
                    ? "bg-red-50 opacity-60"
                    : index < 3
                      ? "bg-yellow-50/30"
                      : ""}
                <Table.Row class={rowClass}>
                  <Table.Cell class="font-medium">
                    {#if index === 0}<span class="text-xl mr-1">🥇</span>{/if}
                    {#if index === 1}<span class="text-xl mr-1">🥈</span>{/if}
                    {#if index === 2}<span class="text-xl mr-1">🥉</span>{/if}
                    {#if index > 2}{index + 1}{/if}
                  </Table.Cell>

                  <Table.Cell class="font-medium">
                    {standing.player.name}
                    {#if index === 0}
                      <Badge class="ml-2 bg-yellow-500 text-white"
                        >Champion</Badge
                      >
                    {/if}
                    {#if index === 1}
                      <Badge class="ml-2 bg-gray-400 text-white"
                        >Runner-up</Badge
                      >
                    {/if}
                    {#if index === 2}
                      <Badge class="ml-2 bg-orange-400 text-white"
                        >3rd Place</Badge
                      >
                    {/if}
                  </Table.Cell>

                  <Table.Cell class="text-lg font-bold text-blue-600">
                    {standing.totalPoints}
                  </Table.Cell>
                  <Table.Cell>{standing.matchesPlayed}</Table.Cell>
                  <Table.Cell>{standing.wins}</Table.Cell>
                  <Table.Cell>{standing.byes}</Table.Cell>
                  <Table.Cell>
                    <div class="flex items-center gap-1">
                      <Clock class="w-4 h-4" />
                      {standing.totalTime}m
                    </div>
                  </Table.Cell>
                </Table.Row>
              {/each}
            </Table.Body>
          </Table.Root>
        </div>
      </Tabs.Content>

      <Tabs.Content value="matches" class="space-y-4">
        {#each rounds as round}
          <div class="bg-white rounded-lg shadow border border-slate-200 p-4">
            <h3 class="font-bold text-lg mb-4">Round {round}</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              {#each matches.filter((m) => m.round === round) as match (match._id)}
                <div class="border rounded-lg p-4">
                  <div class="flex justify-between items-center">
                    <div class="flex-1 text-center">
                      <div class="font-bold">{match.player1.name}</div>
                      <div class="text-2xl font-bold text-blue-600">
                        {match.player1Score}
                      </div>
                    </div>
                    <div class="px-4 text-slate-400 font-bold">VS</div>
                    <div class="flex-1 text-center">
                      <div class="font-bold">{match.player2.name}</div>
                      <div class="text-2xl font-bold text-blue-600">
                        {match.player2Score}
                      </div>
                    </div>
                  </div>
                  <div class="mt-2 text-center text-sm text-slate-500">
                    {#if match.result === "pending"}
                      In Progress
                    {:else}
                      Completed in {match.duration}m
                    {/if}
                  </div>
                </div>
              {/each}
            </div>
          </div>
        {/each}
      </Tabs.Content>

      <Tabs.Content value="current" class="space-y-4">
        {#if currentRoundMatches.length === 0}
          <div class="text-center py-8 text-slate-500">
            No matches in current round. Start a new round!
          </div>
        {:else}
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            {#each currentRoundMatches as match (match._id)}
              <div
                class="bg-white rounded-lg shadow border border-slate-200 p-6"
              >
                <div class="flex justify-between items-center mb-4">
                  <div class="flex-1 text-center">
                    <div class="font-bold text-lg">{match.player1.name}</div>
                  </div>
                  <div class="px-4 font-bold text-slate-400">VS</div>
                  <div class="flex-1 text-center">
                    <div class="font-bold text-lg">{match.player2.name}</div>
                  </div>
                </div>

                {#if match.result === "pending"}
                  <div class="space-y-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      class="w-full mb-2"
                      onclick={() => handleAutoResult(match._id)}
                    >
                      🎲 Auto Result
                    </Button>

                    <div class="space-y-2">
                      <div class="flex items-center gap-2 mb-2">
                        <Clock class="w-4 h-4" />
                        <input
                          type="number"
                          class="border rounded px-2 py-1 text-sm w-full"
                          bind:value={durationValues[match._id]}
                          placeholder="30"
                        />
                      </div>

                      <div class="grid grid-cols-3 gap-2">
                        <Button
                          size="sm"
                          onclick={() =>
                            handleMatchResult(
                              match._id,
                              "player1-win",
                              getDuration(match._id),
                            )}
                        >
                          {match.player1.name} Wins
                        </Button>

                        <Button
                          size="sm"
                          variant="outline"
                          onclick={() =>
                            handleMatchResult(
                              match._id,
                              "draw",
                              getDuration(match._id),
                            )}
                        >
                          Draw
                        </Button>

                        <Button
                          size="sm"
                          onclick={() =>
                            handleMatchResult(
                              match._id,
                              "player2-win",
                              getDuration(match._id),
                            )}
                        >
                          {match.player2.name} Wins
                        </Button>
                      </div>
                    </div>
                  </div>
                {:else}
                  <div class="text-center text-green-600 font-medium">
                    {#if match.result === "player1-win"}
                      {match.player1.name}
                    {:else if match.result === "player2-win"}
                      {match.player2.name}
                    {:else}
                      Draw
                    {/if}
                    - {match.duration}m
                  </div>
                {/if}
              </div>
            {/each}
          </div>
        {/if}
      </Tabs.Content>
    </Tabs.Root>

    <!-- Multiple Enrollment Dialog -->
    <Dialog.Root bind:open={isEnrollOpen}>
      <Dialog.Content class="max-w-md">
        <Dialog.Header>
          <Dialog.Title>Enroll Players in Tournament</Dialog.Title>
        </Dialog.Header>

        <div class="space-y-4">
          <div class="flex items-center justify-between pb-2 border-b">
            <span class="text-sm text-slate-600">
              {selectedPlayers.length} of {players.length} selected
            </span>
            <Button variant="outline" size="sm" onclick={selectAllPlayers}>
              <CheckSquare class="w-4 h-4 mr-2" />
              {selectedPlayers.length === players.length
                ? "Deselect All"
                : "Select All"}
            </Button>
          </div>

          <div class="max-h-80 overflow-y-auto space-y-2">
            {#if players.length === 0}
              <p class="text-center text-slate-500 py-4">
                No available players to enroll
              </p>
            {:else}
              {#each players as player (player._id)}
                <button
                  type="button"
                  class="flex items-center space-x-3 p-3 border rounded-lg hover:bg-slate-50 cursor-pointer w-full text-left bg-white"
                  on:click={() => togglePlayerSelection(player._id)}
                >
                  <Checkbox
                    checked={selectedPlayers.includes(player._id)}
                    onCheckedChange={() => togglePlayerSelection(player._id)}
                  />
                  <div class="flex-1">
                    <Label class="font-medium cursor-pointer">
                      {player.name}
                    </Label>
                    <p class="text-sm text-slate-500">
                      Rating: {player.rating} • {player.country}
                    </p>
                  </div>
                </button>
              {/each}
            {/if}
          </div>

          <Button
            onclick={handleEnrollMultiple}
            disabled={selectedPlayers.length === 0}
            class="w-full"
          >
            <Users class="w-4 h-4 mr-2" />
            Enroll {selectedPlayers.length} Player{selectedPlayers.length !== 1
              ? "s"
              : ""}
          </Button>
        </div>
      </Dialog.Content>
    </Dialog.Root>
  </div>
{/if}
