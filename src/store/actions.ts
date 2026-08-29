import { AppDispatch, RootState } from '.';
import { decodeChallenge, encodeChallenge } from '../util/challenge';
import { getPokemonNumbers } from '../util/pokemon';
import { goToNextIndex, setNewPokemonList } from './gameSlice';
import { resetRunStats } from './runStatsSlice';
import { processPendingSettings, setAllSettings } from './settingsSlice';

export const resetPokemon = () => ((dispatch: AppDispatch, getState: () => RootState) => {
  let state = getState();

  if (state.persisted.settings.pendingSettings) {
    dispatch(processPendingSettings());
    state = getState(); // get the new state after changing the settings
  }

  dispatch(setNewPokemonList(getPokemonNumbers(state.persisted.settings)));
  dispatch(resetRunStats());
});

/** Goes to the next Pokémon. Checks first to see if there are any settings changes. If there are,
 *  it processes them, and then generates new numbers based on the new settings. */
export const goToNextPokemon = () => ((dispatch: AppDispatch, getState: () => RootState) => {
  if (getState().persisted.settings.pendingSettings) {
    dispatch(resetPokemon());
  } else {
    dispatch(goToNextIndex());
  }
});

/** Starts a fresh shuffled list (applying any pending settings), optionally trimmed to the given
 *  length, and returns its challenge code. */
export const startNewChallenge = (length?: number) => ((dispatch: AppDispatch, getState: () => RootState) => {
  dispatch(resetPokemon());

  let state = getState();
  if (length && length < state.persisted.game.pokemon.numbers.length) {
    dispatch(setNewPokemonList({
      numbers: state.persisted.game.pokemon.numbers.slice(0, length),
      generations: state.persisted.game.pokemon.generations,
    }));
    state = getState();
  }

  dispatch(resetRunStats());
  return encodeChallenge(state.persisted.game.pokemon.numbers, state.persisted.settings.difficulty);
});

/** Replaces the current game with the list from a challenge code. Returns false if the code
 *  is invalid. Applies the code's difficulty immediately and discards any pending settings,
 *  so they can't take effect mid-challenge. */
export const importChallenge = (code: string) => ((dispatch: AppDispatch, getState: () => RootState) => {
  const challenge = decodeChallenge(code);
  if (!challenge) return false;

  const settings = getState().persisted.settings;
  dispatch(setAllSettings({
    ...settings,
    difficulty: challenge.difficulty,
    pendingSettings: null,
  }));
  dispatch(setNewPokemonList({
    numbers: challenge.numbers,
    generations: settings.generations,
  }));
  dispatch(resetRunStats());

  return true;
});
