import { PayloadAction, createSlice } from '@reduxjs/toolkit';

import type { Difficulty } from '../constants';
import type { PokemonNumber } from '../constants/pokemon';

type RunPokemonStat = {
  timesCorrect: number;
  timesSeen: number;
  totalTime: number;
};

type RunAnswerPayload = {
  isCorrect: boolean;
  difficulty: Difficulty;
  timeStarted: number;
  pokemonNumber: PokemonNumber;
};

const MAX_TIME_TO_RECORD = 90000;

export type RunStatsState = {
  pokemon: { [num in PokemonNumber]?: RunPokemonStat };
  correct: number;
  total: number;
};

const initialState: RunStatsState = {
  pokemon: {},
  correct: 0,
  total: 0,
};

export const runStatsSlice = createSlice({
  name: 'runStats',
  initialState,
  reducers: {
    setRunAnswered: (state, { payload }: PayloadAction<RunAnswerPayload>) => {
      const timeTaken = Math.min(Date.now() - payload.timeStarted, MAX_TIME_TO_RECORD);
      const existing = state.pokemon[payload.pokemonNumber] ?? { timesCorrect: 0, timesSeen: 0, totalTime: 0 };

      state.pokemon[payload.pokemonNumber] = {
        timesCorrect: existing.timesCorrect + (payload.isCorrect ? 1 : 0),
        timesSeen: existing.timesSeen + 1,
        totalTime: existing.totalTime + timeTaken,
      };

      state.total += 1;
      if (payload.isCorrect) state.correct += 1;
    },
    resetRunStats: () => initialState,
  },
});

export const { setRunAnswered, resetRunStats } = runStatsSlice.actions;
