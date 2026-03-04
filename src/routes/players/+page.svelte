<script lang="ts">
  import { onMount } from "svelte";
  import { Button } from "$lib/components/ui/button";
  import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
  } from "$lib/components/ui/dialog";
  import { Input } from "$lib/components/ui/input";
  import { Label } from "$lib/components/ui/label";
  import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from "$lib/components/ui/table";
  import { Pencil, Trash2, Plus, Star } from "lucide-svelte";
  import {
    getPlayers,
    createPlayer,
    updatePlayer,
    deletePlayer,
  } from "$lib/api";
  import type { Player } from "../../types";

  let players: Player[] = [];
  let loading = true;
  let isOpen = false;
  let editingPlayer: Player | null = null;
  let formData = {
    name: "",
    email: "",
    rating: 1200,
    country: "",
  };

  const fetchPlayers = async () => {
    try {
      const response = await getPlayers();
      players = response.data;
    } catch (error) {
      console.error("Failed to fetch players");
    } finally {
      loading = false;
    }
  };

  onMount(() => {
    fetchPlayers();
  });

  const handleSubmit = async (e: Event) => {
    e.preventDefault();
    try {
      if (editingPlayer) {
        await updatePlayer(editingPlayer._id, formData);
      } else {
        await createPlayer(formData);
      }
      isOpen = false;
      editingPlayer = null;
      formData = { name: "", email: "", rating: 1200, country: "" };
      fetchPlayers();
    } catch (error) {
      console.error("Operation failed");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure?")) return;
    try {
      await deletePlayer(id);
      fetchPlayers();
    } catch (error) {
      console.error("Delete failed");
    }
  };

  const openEdit = (player: Player) => {
    editingPlayer = player;
    formData = {
      name: player.name,
      email: player.email,
      rating: player.rating,
      country: player.country,
    };
    isOpen = true;
  };

  const openAdd = () => {
    editingPlayer = null;
    formData = { name: "", email: "", rating: 1200, country: "" };
    isOpen = true;
  };
</script>

{#if loading}
  <div class="text-center py-8">Loading...</div>
{:else}
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <div>
        <h1 class="text-3xl font-bold text-slate-900">Player Management</h1>
        <p class="text-slate-600 mt-1">
          Manage chess players and their ratings
        </p>
      </div>

      <Button onclick={openAdd}>
        <Plus class="w-4 h-4 mr-2" />
        Add Player
      </Button>
    </div>

    <!-- Dialog -->
    {#if isOpen}
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      >
        <div class="bg-white rounded-lg p-6 w-full max-w-md">
          <h2 class="text-lg font-bold mb-4">
            {editingPlayer ? "Edit Player" : "Add New Player"}
          </h2>
          <form on:submit={handleSubmit} class="space-y-4">
            <div class="space-y-2">
              <Label for="name">Name</Label>
              <Input id="name" bind:value={formData.name} required />
            </div>
            <div class="space-y-2">
              <Label for="email">Email</Label>
              <Input
                id="email"
                type="email"
                bind:value={formData.email}
                required
              />
            </div>
            <div class="grid grid-cols-2 gap-4">
              <div class="space-y-2">
                <Label for="rating">Rating</Label>
                <Input
                  id="rating"
                  type="number"
                  bind:value={formData.rating}
                  required
                />
              </div>
              <div class="space-y-2">
                <Label for="country">Country</Label>
                <Input id="country" bind:value={formData.country} />
              </div>
            </div>
            <div class="flex gap-2">
              <Button type="submit" class="flex-1">
                {editingPlayer ? "Update" : "Create"} Player
              </Button>
              <Button
                type="button"
                variant="outline"
                onclick={() => (isOpen = false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </div>
      </div>
    {/if}

    <div
      class="bg-white rounded-lg shadow overflow-hidden border border-slate-200"
    >
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Rating</TableHead>
            <TableHead>Country</TableHead>
            <TableHead>Stats (W/L/D)</TableHead>
            <TableHead class="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {#each players as player (player._id)}
            <TableRow>
              <TableCell class="font-medium flex items-center gap-2">
                {player.name}
                {#if player.rating >= 2000}
                  <Star class="w-4 h-4 text-yellow-500 fill-yellow-500" />
                {/if}
              </TableCell>
              <TableCell>{player.email}</TableCell>
              <TableCell>{player.rating}</TableCell>
              <TableCell>{player.country}</TableCell>
              <TableCell>{player.wins}/{player.losses}/{player.draws}</TableCell
              >
              <TableCell class="text-right space-x-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onclick={() => openEdit(player)}
                >
                  <Pencil class="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onclick={() => handleDelete(player._id)}
                >
                  <Trash2 class="w-4 h-4 text-red-500" />
                </Button>
              </TableCell>
            </TableRow>
          {/each}
        </TableBody>
      </Table>
    </div>
  </div>
{/if}
