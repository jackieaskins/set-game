<script lang="ts">
  import { getGameContext } from "$lib/context/gameContext";
  import { getShortTimeFormat } from "$lib/utils/timeFormatter.svelte";
  import Modal from "./Modal.svelte";

  let dialog = $state<HTMLDialogElement>();

  // eslint-disable-next-line @typescript-eslint/unbound-method
  const canShare = Boolean(navigator.share);

  let justCopied = $state(false);

  const gameState = getGameContext();
  let shortTime = $derived(getShortTimeFormat(gameState.timeElapsed));
  const bestTime = $derived(
    gameState.stats.bestTime ? getShortTimeFormat(gameState.stats.bestTime) : "-",
  );

  $effect(() => {
    if (gameState.hasWon) {
      dialog?.showModal();
    }
  });

  $effect(() => {
    if (!justCopied) {
      return;
    }

    const timeout = setTimeout(() => {
      justCopied = false;
    }, 500);

    return () => {
      clearTimeout(timeout);
    };
  });
</script>

{#snippet header()}
  Yayyy! You did it!
{/snippet}

{#snippet content()}
  <p>Wow you're so smart!</p>
  <p>You solved today's Set Game puzzle in <b>{shortTime}</b>.</p>

  <br />

  <p><b>Current streak:</b> {gameState.stats.streak} games</p>
  <p><b>Best time:</b> {bestTime}</p>
{/snippet}

{#snippet actions()}
  <button
    class="share"
    disabled={justCopied}
    onclick={async () => {
      const text = [
        `Set Game #${String(gameState.gameNumber)} | ${shortTime} 🎉`,
        window.location.host,
      ].join("\n");

      if (canShare) {
        await navigator.share({ text });
      } else {
        await navigator.clipboard.writeText(text);
        justCopied = true;
      }
    }}
  >
    {#if justCopied}
      Successfully copied results
    {:else}
      {canShare ? "Share" : "Copy"} results
    {/if}
  </button>

  <button
    class="close"
    onclick={() => {
      dialog?.close();
    }}
  >
    Close
  </button>
{/snippet}

<Modal bind:dialog {header} {content} {actions} />

<style>
  .close {
    color: inherit;
    background-color: light-dark(#e8e8e8, #444);
  }

  .share {
    color: white;

    &:enabled {
      background-color: light-dark(#3d53e6, #4d63f6);
    }

    &:disabled {
      background-color: light-dark(#c0c7f7, #3a4080);
      color: light-dark(white, #888);
    }
  }
</style>
