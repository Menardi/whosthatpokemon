import { DIFFICULTY, Difficulty } from '../constants';
import { POKEMON_NAMES, type PokemonNumber } from '../constants/pokemon';

const CHALLENGE_CODE_PREFIX = 'wtp1:';

type ChallengePayload = {
  v: number;
  d: Difficulty;
  n: PokemonNumber[];
};

// JSON payloads are ASCII-only (numbers), so btoa/atob are safe here
const toBase64Url = (str: string) => btoa(str).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromBase64Url = (str: string) => atob(str.replace(/-/g, '+').replace(/_/g, '/'));

export const encodeChallenge = (numbers: PokemonNumber[], difficulty: Difficulty): string => {
  const payload: ChallengePayload = { v: 1, d: difficulty, n: numbers };
  return CHALLENGE_CODE_PREFIX + toBase64Url(JSON.stringify(payload));
};

const VALID_DIFFICULTIES: readonly number[] = Object.values(DIFFICULTY);

export const decodeChallenge = (code: string): { numbers: PokemonNumber[]; difficulty: Difficulty } | null => {
  try {
    const trimmed = code.trim();
    if (!trimmed.startsWith(CHALLENGE_CODE_PREFIX)) return null;

    const payload = JSON.parse(fromBase64Url(trimmed.slice(CHALLENGE_CODE_PREFIX.length)));

    if (payload?.v !== 1) return null;
    if (!VALID_DIFFICULTIES.includes(payload.d)) return null;
    if (!Array.isArray(payload.n) || payload.n.length === 0) return null;

    const numbers: unknown[] = payload.n;
    const allValid = numbers.every((n) => (
      Number.isInteger(n) && (n as number) >= 1 && (n as number) <= POKEMON_NAMES.length
    ));
    if (!allValid) return null;
    if (new Set(numbers).size !== numbers.length) return null;

    return { numbers: numbers as PokemonNumber[], difficulty: payload.d };
  } catch {
    return null;
  }
};
