import { SvelteDate } from "svelte/reactivity";
import type GameState from "./GameState.svelte";
import { getDateId } from "$lib/utils/dateId";

const STATS_LOCAL_STORAGE_KEY = "set-game-stats";

export interface Stats {
  lastWonDateId?: string;
  streak: number;
  bestTime?: number;
}

export default class StatsState {
  readonly #gameState: GameState;
  #stats: Stats;

  constructor(gameState: GameState) {
    this.#gameState = gameState;

    this.#stats = $state(this.#localStorageStats);
  }

  public get stats(): Stats {
    return this.#stats;
  }

  get #yesterdayDateId(): string {
    const yesterdayDate = new SvelteDate(this.#gameState.date);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    return getDateId(yesterdayDate);
  }

  get #localStorageStats(): Stats {
    const storedStats = localStorage.getItem(STATS_LOCAL_STORAGE_KEY);
    if (!storedStats) return { streak: 0 };

    const parsedStats = JSON.parse(storedStats) as Stats;

    return {
      ...parsedStats,
      streak:
        parsedStats.lastWonDateId &&
        [this.#yesterdayDateId, this.#gameState.dateId].includes(parsedStats.lastWonDateId)
          ? parsedStats.streak
          : 0,
    };
  }

  public updateStats(): void {
    const { lastWonDateId, bestTime, streak } = this.#localStorageStats;

    if (!this.#gameState.hasWon || lastWonDateId === this.#gameState.dateId) {
      return;
    }

    const newStats: Stats = {
      lastWonDateId: this.#gameState.dateId,
      streak: this.#yesterdayDateId === lastWonDateId ? streak + 1 : 1,
      bestTime:
        bestTime != undefined
          ? Math.min(bestTime, this.#gameState.timeElapsed)
          : this.#gameState.timeElapsed,
    };

    this.#stats = newStats;
    localStorage.setItem(STATS_LOCAL_STORAGE_KEY, JSON.stringify(newStats));
  }
}
