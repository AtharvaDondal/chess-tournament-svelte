<script lang="ts">
  import { goto } from "$app/navigation";
  import { onMount } from "svelte";
  import Button from "$lib/components/ui/button/button.svelte";
  import * as Dialog from "$lib/components/ui/dialog";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import { Badge } from "$lib/components/ui/badge";
  import { Trash2, Plus, Eye, Users } from "lucide-svelte";
  import { getTournaments, createTournament, deleteTournament } from "$lib/api";
  import type { Tournament } from "../../types";
  let tournaments: Tournament[] = [];
  let loading = true;
  let isOpen = false;
  let formData = {
    name: "",
    description: "",
    startDate: "",
    maxRounds: 7,
  };

  const fetchTournaments = async () => {
    try {
      const response = await getTournaments();
      tournaments = response.data;
    } catch (error) {
      console.error("Failed to fetch tournaments", error);
    } finally {
      loading = false;
    }
  };

  onMount(() => {
    fetchTournaments();
  });

  const handleSubmit = async (e: SubmitEvent) => {
    e.preventDefault();
    try {
      await createTournament({
        ...formData,
        startDate: new Date(formData.startDate).toISOString(),
      });
      isOpen = false;
      formData = { name: "", description: "", startDate: "", maxRounds: 7 };
      fetchTournaments();
    } catch (error) {
      console.error("Failed to create tournament", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    try {
      await deleteTournament(id);
      fetchTournaments();
    } catch (error) {
      console.log("Failed to delete tournament", error);
      console.error("Delete failed");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ongoing":
        return "bg-green-100 text-green-800";
      case "completed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-blue-100 text-blue-800";
    }
  };

  const navigateToTournament = (id: string) => {
    goto(`/tournaments/${id}`);
  };
</script>

{#if loading}
  <div class="text-center py-8">Loading...</div>
{:else}
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-3xl font-bold text-slate-900">Tournament Management</h1>
        <p class="text-slate-600 mt-1">Create and manage chess tournaments</p>
      </div>

      <Dialog.Root bind:open={isOpen}>
        <Dialog.Trigger>
          <Button>
            <Plus class="w-4 h-4 mr-2" />
            Create Tournament
          </Button>
        </Dialog.Trigger>
        <Dialog.Content>
          <Dialog.Header>
            <Dialog.Title>Create New Tournament</Dialog.Title>
          </Dialog.Header>
          <form on:submit={handleSubmit} class="space-y-4">
            <div class="space-y-2">
              <Label for="name">Tournament Name</Label>
              <Input id="name" bind:value={formData.name} required />
            </div>
            <div class="space-y-2">
              <Label for="description">Description</Label>
              <Input id="description" bind:value={formData.description} />
            </div>
            <div class="space-y-2">
              <Label for="startDate">Start Date</Label>
              <Input
                id="startDate"
                type="date"
                bind:value={formData.startDate}
                required
              />
            </div>
            <div class="space-y-2">
              <Label for="maxRounds">Max Rounds</Label>
              <Input
                id="maxRounds"
                type="number"
                min={1}
                max={20}
                bind:value={formData.maxRounds}
                required
              />
            </div>
            <Button type="submit" class="w-full">Create Tournament</Button>
          </form>
        </Dialog.Content>
      </Dialog.Root>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {#each tournaments as tournament (tournament._id)}
        {@const effectiveMaxRounds =
          tournament.format === "knockout"
            ? Math.ceil(Math.log2(tournament.players.length))
            : tournament.maxRounds}

        {@const isCompleted =
          tournament.status === "completed" ||
          (tournament.format === "knockout" &&
            tournament.currentRound >= effectiveMaxRounds) ||
          (tournament.maxLosses === 1 &&
            tournament.currentRound >= effectiveMaxRounds)}

        {@const displayStatus = isCompleted ? "completed" : tournament.status}

        <div class="bg-white rounded-lg shadow border border-slate-200 p-6">
          <div class="flex justify-between items-start mb-4">
            <div>
              <h3 class="text-xl font-bold text-slate-900">
                {tournament.name}
              </h3>
              <Badge class="mt-2 {getStatusColor(displayStatus)}">
                {displayStatus}
              </Badge>
            </div>
            <div class="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onclick={() => navigateToTournament(tournament._id)}
              >
                <Eye class="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onclick={() => handleDelete(tournament._id)}
              >
                <Trash2 class="w-4 h-4 text-red-500" />
              </Button>
            </div>
          </div>

          <p class="text-slate-600 text-sm mb-4">
            {tournament.description}
          </p>

          <div class="flex items-center justify-between text-sm text-slate-500">
            <div class="flex items-center gap-1">
              <Users class="w-4 h-4" />
              {tournament.players.length} players
            </div>
            <div>
              Round {tournament.currentRound} / {effectiveMaxRounds}
            </div>
          </div>

          <div class="mt-4 pt-4 border-t border-slate-100">
            <div class="text-xs text-slate-500">
              Starts: {new Date(tournament.startDate).toLocaleDateString()}
            </div>
          </div>
        </div>
      {/each}
    </div>
  </div>
{/if}
