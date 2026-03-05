<script lang="ts">
  import favicon from "$lib/assets/favicon.svg";
  import "../app.css";
  import Navbar from "../components/Navbar.svelte";

  let { children } = $props();
</script>

<Navbar />
<svelte:head>
  <link rel="icon" href={favicon} />
</svelte:head>

{@render children()}
