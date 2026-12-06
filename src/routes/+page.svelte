<script lang="ts">
  import { Alert, Card } from "$lib/components";
  import SVG from "$lib/components/SVG/SVG.svelte";
  import {
    CARD_SELECTION_TIMEOUT_MS,
    CARD_SVG_HEIGHT,
    CARD_SVG_WIDTH,
    NUM_SETS,
  } from "$lib/constants";
  import { setGameContext } from "$lib/context/gameContext";
  import { setMessageContext } from "$lib/context/messageContext";
  import GameState from "$lib/state/GameState.svelte";
  import { MessageState } from "$lib/state/MessageState.svelte";
  import { CardDetails } from "$lib/types";
  import Confetti from "./Confetti.svelte";
  import GamePausedModal from "./GamePausedModal.svelte";
  import GameWonModal from "./GameWonModal.svelte";
  import PageHeader from "./PageHeader.svelte";

  let selectedCardTimeout: number | undefined;

  let selectedCards: CardDetails[] = $state([]);
  let hasSelectedMaxCards = $derived(selectedCards.length >= 3);

  function isCardSelected({ key }: CardDetails) {
    return selectedCards.some((card) => card.key === key);
  }

  const alertState = setMessageContext(
    new MessageState({
      type: "default",
      text: "Select 3 cards to see if they form a set.",
    }),
  );
  const gameState = setGameContext(new GameState(alertState));

  $effect(() => {
    if (selectedCardTimeout != undefined) {
      return () => {
        clearTimeout(selectedCardTimeout);
      };
    }
  });
</script>

<svelte:head>
  <title>Set Game #{gameState.gameNumber}</title>
</svelte:head>

<GameWonModal />
<GamePausedModal />
<Confetti />

<main class="wrapper">
  <PageHeader />

  <div class="cards">
    {#each gameState.cards as card (card.key)}
      <Card
        cardDetails={card}
        disabled={gameState.hasWon || (hasSelectedMaxCards && !isCardSelected(card))}
        isSelected={isCardSelected(card)}
        onclick={() => {
          const { key } = card;

          if (isCardSelected(card)) {
            selectedCards = selectedCards.filter((card) => card.key !== key);
          } else if (!hasSelectedMaxCards) {
            selectedCards = [...selectedCards, card];
          }

          if (hasSelectedMaxCards) {
            gameState.tryAddSet(selectedCards);

            selectedCardTimeout = setTimeout(() => {
              selectedCards = [];
            }, CARD_SELECTION_TIMEOUT_MS);
          }
        }}
      />
    {/each}
  </div>

  {#if !gameState.hasWon}
    <Alert variant={alertState.message.type}>
      {alertState.message.text}
    </Alert>
  {/if}

  <!-- TODO: Fix semantics -->
  <div class="matches">
    <h2>Found sets ({gameState.sets.length} / {NUM_SETS}):</h2>

    {#each gameState.sets as { key, cards } (key)}
      <div class="match">
        {#each cards as card (card.key)}
          <Card cardDetails={card} />
        {/each}
      </div>
    {/each}

    {#each new Array(NUM_SETS - gameState.sets.length)}
      <div class="match">
        {#each new Array(3)}
          <SVG width={CARD_SVG_WIDTH} height={CARD_SVG_HEIGHT}>
            <rect width="100%" height="100%" fill="var(--placeholder-color)" />
          </SVG>
        {/each}
      </div>
    {/each}
  </div>
</main>

<style>
  .wrapper {
    max-width: 500px;
    margin: 0 auto;
    display: flex;
    flex-direction: column;
    gap: 16px;
  }

  .cards {
    width: 100%;
    display: grid;
    gap: 8px;
    grid-template-columns: repeat(3, 1fr);
  }

  .matches {
    --placeholder-color: light-dark(#e8e8e8, #333333);

    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
    gap: 4px;
  }

  .match {
    width: 50%;
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 4px;
  }
</style>
