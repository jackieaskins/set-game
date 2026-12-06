<script lang="ts">
  import { getGameContext } from "$lib/context/gameContext";
  import { getShortTimeFormat } from "$lib/utils/timeFormatter.svelte";
  import Modal from "./Modal.svelte";

  let dialog = $state<HTMLDialogElement>();

  const gameState = getGameContext();

  const isPaused = $derived(
    !gameState.hasWon && ["idle", "paused"].includes(gameState.timerStatus),
  );
  const hasStartedGame = $derived(gameState.timeElapsed > 0);

  $effect(() => {
    if (isPaused) {
      dialog?.showModal();
    } else {
      dialog?.close();
    }
  });
</script>

{#snippet header()}
  {hasStartedGame ? "Game paused" : "Play today's Set Game"}
{/snippet}

{#snippet content()}
  {#if hasStartedGame}
    You've been playing for {getShortTimeFormat(gameState.timeElapsed)}.
  {:else}
    {gameState.stats.streak > 0
      ? `Add another day to your ${String(gameState.stats.streak)} day streak!`
      : "Start a new streak!"}
  {/if}
{/snippet}

{#snippet actions()}
  <button
    onclick={() => {
      gameState.startTimer();
    }}
  >
    {hasStartedGame ? "Resume game" : "Start game"}
  </button>
{/snippet}

<!-- Dismissing the modal (e.g. with Escape) resumes the game so it can't be played while paused -->
<Modal
  bind:dialog
  onclose={() => {
    gameState.startTimer();
  }}
  {header}
  {content}
  {actions}
  --backdrop-opacity={0.85}
/>

<style>
  button {
    color: white;
    background-color: light-dark(#3d53e6, #4d63f6);
  }
</style>
