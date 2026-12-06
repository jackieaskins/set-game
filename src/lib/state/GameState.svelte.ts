import { getCardsFor } from "$lib/cards";
import { CardDetails, type CardDetailsJSON } from "$lib/types";
import { isValidSet } from "$lib/utils/set";
import { SvelteDate } from "svelte/reactivity";
import type { MessageState } from "./MessageState.svelte";
import GameTimerState, { type TimerStatus } from "./GameTimerState.svelte";
import { getPageVisibilityContext } from "$lib/context/pageVisibilityContext";
import { NUM_SETS, ONE_DAY_MS } from "$lib/constants";
import StatsState, { type Stats } from "./StatsState.svelte";
import { getDateId } from "$lib/utils/dateId";

interface GameStateStorage {
  dateId: string;
  timeElapsed: number;
  sets: CardDetailsJSON[][];
}

const DAY_ZERO_DATE = new Date(2025, 10, 26); // November 26, 2025
const EXPECTED_SETS = 6;

const GAME_STATE_LOCAL_STORAGE_KEY = "set-game-game-state";

export default class GameState {
  public readonly date = new SvelteDate();
  public readonly gameNumber = Math.floor(
    (this.date.valueOf() - DAY_ZERO_DATE.valueOf()) / ONE_DAY_MS,
  );
  readonly dateId = getDateId(this.date);

  // Must be declared after date and dateId, since StatsState reads them when constructed
  readonly #statsState = new StatsState(this);

  readonly #cards = getCardsFor(this.dateId);

  readonly #pageVisibilityState = getPageVisibilityContext();
  readonly #timer = new GameTimerState();
  readonly #messageState: MessageState;

  readonly #timerOffset: number;

  #sets: CardSet[];

  public constructor(messageState: MessageState) {
    this.#messageState = messageState;

    const { timeElapsed, sets } = this.getSavedGameState();

    this.#timerOffset = timeElapsed;
    this.#sets = $state(sets.map((cards) => new CardSet(cards)));

    $effect(() => {
      if (!this.#pageVisibilityState.isVisible) {
        this.#timer.pause();
      }
    });

    $effect(() => {
      if (this.sets.length >= EXPECTED_SETS) {
        this.#timer.stop();
        this.#statsState.updateStats();
      }
    });

    $effect(() => {
      const newGameState: GameStateStorage = {
        dateId: this.dateId,
        sets: this.sets.map(({ cards }) => cards),
        timeElapsed: this.timeElapsed,
      };

      localStorage.setItem(GAME_STATE_LOCAL_STORAGE_KEY, JSON.stringify(newGameState));
    });
  }

  private getSavedGameState() {
    const {
      dateId,
      timeElapsed = 0,
      sets = [],
    } = JSON.parse(
      localStorage.getItem(GAME_STATE_LOCAL_STORAGE_KEY) ?? "{}",
    ) as Partial<GameStateStorage>;

    const hasSavedGameState = this.dateId === dateId;

    return {
      timeElapsed: hasSavedGameState ? timeElapsed : 0,
      sets: hasSavedGameState
        ? sets.map((cards) => cards.map((card) => CardDetails.fromJSON(card)))
        : [],
    };
  }

  public get timerStatus(): TimerStatus {
    return this.#timer.status;
  }

  public get timeElapsed(): number {
    return this.#timer.timeElapsed + this.#timerOffset;
  }

  public get cards(): CardDetails[] {
    return this.#cards;
  }

  public get sets(): CardSet[] {
    return this.#sets;
  }

  public startTimer(): void {
    this.#timer.start();
  }

  public get hasWon(): boolean {
    return this.sets.length >= NUM_SETS;
  }

  public get stats(): Stats {
    return this.#statsState.stats;
  }

  public tryAddSet(cards: CardDetails[]): void {
    if (!isValidSet(cards)) {
      this.#messageState.message = { type: "error", text: "Not a set. :(" };
      return;
    }

    if (this.sets.some((set) => set.hasAllCards(cards))) {
      this.#messageState.message = { type: "warning", text: "You already found that set. :(" };
      return;
    }

    this.#sets = [new CardSet(cards), ...this.sets];
    this.#messageState.message = { type: "success", text: "Yay! You found a new set!" };
  }
}

class CardSet {
  public constructor(public readonly cards: CardDetails[]) {}

  public get cardKeys() {
    return this.cards.map((card) => card.key);
  }

  public get key() {
    return this.cardKeys.join("&&");
  }

  public hasAllCards(cards: CardDetails[]) {
    return cards.every((card) => this.cardKeys.includes(card.key));
  }
}
