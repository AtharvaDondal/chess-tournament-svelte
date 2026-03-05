<script lang="ts">
  import { goto } from "$app/navigation";
  import { page } from "$app/state";
  import { Trophy, Home, Users, Swords } from "lucide-svelte";
  import Button from "$lib/components/ui/button/button.svelte";

  let currentPath = $derived(page.url.pathname);

  const navigate = (path: string) => {
    goto(path);
  };
</script>

<nav class="bg-white border-b border-slate-200 sticky top-0 z-50">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex justify-between h-16">
      <button
        type="button"
        class="flex items-center cursor-pointer bg-transparent border-none p-0"
        onclick={() => navigate("/")}
      >
        <Trophy class="h-8 w-8 text-blue-600 mr-2" />
        <span class="font-bold text-xl text-slate-900">ChessMaster</span>
      </button>
      <div class="flex space-x-4 items-center">
        <Button
          variant="ghost"
          class="gap-2 {currentPath === '/' ? 'bg-slate-100' : ''}"
          onclick={() => navigate("/")}
        >
          <Home class="w-4 h-4" />
          Home
        </Button>
        <Button
          variant="ghost"
          class="gap-2 {currentPath === '/players' ? 'bg-slate-100' : ''}"
          onclick={() => navigate("/players")}
        >
          <Users class="w-4 h-4" />
          Players
        </Button>
        <Button
          variant="ghost"
          class="gap-2 {currentPath === '/tournaments' ? 'bg-slate-100' : ''}"
          onclick={() => navigate("/tournaments")}
        >
          <Swords class="w-4 h-4" />
          Tournaments
        </Button>
      </div>
    </div>
  </div>
</nav>
