"use client";

import { useSyncExternalStore } from "react";
import { FRAGMENTS, type FragmentId } from "./content";

/**
 * Tiny external store for the "game" layer: which chapter the visitor is in,
 * which checkpoints they have reached, and which fragments they have found.
 * Components subscribe to slices with useSyncExternalStore, so a chapter change
 * re-renders only the HUD pieces that read it.
 */

type JourneyState = {
  chapter: number;
  reached: number[];
  fragments: FragmentId[];
  ready: boolean;
};

const STORAGE_KEY = "ochre:fragments";

let state: JourneyState = { chapter: 0, reached: [0], fragments: [], ready: false };
const listeners = new Set<() => void>();
let hydrated = false;

function emit() {
  listeners.forEach((l) => l());
}

function set(patch: Partial<JourneyState>) {
  state = { ...state, ...patch };
  emit();
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const valid = new Set<string>(FRAGMENTS.map((f) => f.id));
    const found = (JSON.parse(raw) as string[]).filter((id) => valid.has(id)) as FragmentId[];
    state = { ...state, fragments: found };
  } catch {
    /* storage unavailable: fragments simply won't persist */
  }
}

function subscribe(listener: () => void) {
  hydrate();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

const SERVER_STATE: JourneyState = { chapter: 0, reached: [0], fragments: [], ready: false };

export function useJourney<T>(select: (s: JourneyState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => select(state),
    () => select(SERVER_STATE),
  );
}

export const journey = {
  get: () => state,
  setChapter(index: number) {
    if (index === state.chapter) return;
    const reached = state.reached.includes(index) ? state.reached : [...state.reached, index];
    set({ chapter: index, reached });
  },
  setReady() {
    if (!state.ready) set({ ready: true });
  },
  collect(id: FragmentId) {
    if (state.fragments.includes(id)) return false;
    const fragments = [...state.fragments, id];
    set({ fragments });
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fragments));
    } catch {
      /* ignore */
    }
    return true;
  },
};

/** Fired once the loader has finished, so intro timelines can start. */
export const READY_EVENT = "ochre:ready";
