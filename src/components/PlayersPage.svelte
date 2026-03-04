<script lang="ts">
  import { onMount } from "svelte";

  import Button from "$lib/components/ui/button/button.svelte";
  import Table from "$lib/components/ui/table/table.svelte";
  import TableHeader from "$lib/components/ui/table/table-header.svelte";
  import TableBody from "$lib/components/ui/table/table-body.svelte";
  import TableRow from "$lib/components/ui/table/table-row.svelte";
  import TableHead from "$lib/components/ui/table/table-head.svelte";
  import TableCell from "$lib/components/ui/table/table-cell.svelte";
  import Label from "$lib/components/ui/label/label.svelte";
  import Input from "$lib/components/ui/input/input.svelte";

  import { Pencil, Trash2, Plus, Star } from "lucide-svelte";

  import Dialog from "$lib/components/ui/dialog/dialog.svelte";
  import DialogTrigger from "$lib/components/ui/dialog/dialog-trigger.svelte";
  import DialogContent from "$lib/components/ui/dialog/dialog-content.svelte";
  import DialogHeader from "$lib/components/ui/dialog/dialog-header.svelte";
  import DialogTitle from "$lib/components/ui/dialog/dialog-title.svelte";
  import type { Player } from "../types";
  import {
    createPlayer,
    deletePlayer,
    getPlayers,
    updatePlayer,
  } from "$lib/api";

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

  const handleInputChange = (field: string, value: string | number) => {
    formData = { ...formData, [field]: value };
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

      <Dialog bind:open={isOpen}>
        <DialogTrigger>
          <Button onclick={openAdd}>
            <Plus class="w-4 h-4 mr-2" />
            Add Player
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingPlayer ? "Edit Player" : "Add New Player"}
            </DialogTitle>
          </DialogHeader>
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
            <Button type="submit" class="w-full">
              {editingPlayer ? "Update" : "Create"} Player
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>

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
