import classNames from 'classnames';
import { useMemo, useState } from 'preact/hooks';

import { DIFFICULTY, GENERATIONS } from '../constants';
import { useAppDispatch } from '../store';
import { importChallenge, startNewChallenge } from '../store/actions';
import { setDifficulty, setForgivingSpellingEnabled, setSound, toggleGeneration } from '../store/settingsSlice';
import { encodeChallenge } from '../util/challenge';
import { useGameState, useLang, useSettings } from '../util/hooks';
import LanguageSelectorFlags from './LanguageSelectorFlags';

/** These props are only used in the mobile view. The settings menu is always visible on desktop. */
type SettingsMenuProps = {
  isOpen: boolean;
  onClose: () => void;
};

const SettingsMenu = ({ isOpen, onClose }: SettingsMenuProps) => {
  const dispatch = useAppDispatch();
  const lang = useLang();

  const settings = useSettings();
  const game = useGameState();

  const [importCode, setImportCode] = useState('');
  const [importFailed, setImportFailed] = useState(false);
  const [copied, setCopied] = useState(false);
  const [challengeLength, setChallengeLength] = useState(25);
  const [confirmingAction, setConfirmingAction] = useState<'new-challenge' | 'import' | null>(null);

  const currentChallengeCode = useMemo(() => (
    game.initialized ? encodeChallenge(game.pokemon.numbers, settings.difficulty) : ''
  ), [game.initialized, game.pokemon.numbers, settings.difficulty]);

  const isMidRun = game.pokemon.currentIndex > 0;

  const copyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable - the code remains selectable in the readonly field
    }
  };

  const runNewChallenge = () => {
    const code = dispatch(startNewChallenge(challengeLength || undefined)) as unknown as string;
    copyCode(code);
  };

  const runImport = () => {
    const succeeded = dispatch(importChallenge(importCode)) as unknown as boolean;
    setImportFailed(!succeeded);
    if (succeeded) setImportCode('');
  };

  const onNewChallengeClick = () => {
    if (isMidRun) {
      setConfirmingAction('new-challenge');
    } else {
      runNewChallenge();
    }
  };

  const onImportClick = () => {
    if (!importCode.trim()) return;

    if (isMidRun) {
      setConfirmingAction('import');
    } else {
      runImport();
    }
  };

  const onConfirm = () => {
    if (confirmingAction === 'new-challenge') runNewChallenge();
    if (confirmingAction === 'import') runImport();
    setConfirmingAction(null);
  };

  return (
    <>
      {isOpen && (
        <div className="open-menu-overlay" onClick={onClose} />
      )}
      <div className={`settings menu ${isOpen ? 'shown' : ''}`}>
        <h1>{lang.settings}</h1>

        <div className="menu-section">
          <h2>{lang.generation}</h2>

          <div className="menu-section-inner settings-generations-grid">
            {Object.values(GENERATIONS).map((generation) => {
              const isActive = settings.generations.includes(generation.id);
              const willBeActiveNextRound = !!(
                (!settings.pendingSettings?.generations && isActive)
                || settings.pendingSettings?.generations?.includes(generation.id)
              );

              return (
                <button
                  onClick={() => dispatch(toggleGeneration(generation.id))}
                  className={classNames({
                    selected: isActive && willBeActiveNextRound,
                    pending: isActive !== willBeActiveNextRound,
                  })}
                  title={generation.games}
                  key={generation.id}
                >
                  {generation.id}
                </button>
              );
            })}
          </div>
        </div>

        <div className="menu-section">
          <h2>{lang.difficulty}</h2>

          <div className="menu-section-inner">
            {Object.values(DIFFICULTY).map((difficulty) => {
              const isActive = difficulty === settings.difficulty;
              const willBecomeActiveNextRound = difficulty === settings.pendingSettings?.difficulty;

              return (
                <button
                  onClick={() => dispatch(setDifficulty(difficulty))}
                  className={classNames({
                    selected: isActive,
                    pending: willBecomeActiveNextRound,
                  })}
                >
                  {lang[`difficulty-${difficulty}`]}
                </button>
              );
            })}
          </div>
        </div>

        {settings.language === 'en' && (
          <div className="menu-section">
            <h2>{lang.spelling}</h2>

            <div className="menu-section-inner">
              <button
                onClick={() => dispatch(setForgivingSpellingEnabled(false))}
                className={`${!settings.forgivingSpellingEnabled ? 'selected' : ''}`}
              >
                {lang['spelling-exact']}
              </button>
              <button
                onClick={() => dispatch(setForgivingSpellingEnabled(true))}
                className={`${settings.forgivingSpellingEnabled ? 'selected' : ''}`}
              >
                {lang['spelling-forgiving']}
              </button>
            </div>
          </div>
        )}

        <div className="menu-section">
          <h2>{lang.sound}</h2>

          <div className="menu-section-inner settings-list-sound">
            <button
              onClick={() => dispatch(setSound(false))}
              className={`${!settings.soundEnabled ? 'selected' : ''}`}
            >
              {lang.off}
            </button>
            <button
              onClick={() => dispatch(setSound(true))}
              className={`${settings.soundEnabled ? 'selected' : ''}`}
            >
              {lang.on}
            </button>
          </div>
        </div>

        <div className="menu-section">
          <h2>{lang.challenge}</h2>

          <div className="menu-section-inner settings-challenge">
            {confirmingAction ? (
              <>
                <p className="challenge-message">{lang.challengeConfirm}</p>
                <button name="confirmChallenge" onClick={onConfirm}>{lang.yes}</button>
                <button name="cancelChallenge" onClick={() => setConfirmingAction(null)}>{lang.no}</button>
              </>
            ) : (
              <>
                <label className="challenge-length">
                  {lang.challengeLength}
                  <select
                    name="challengeLength"
                    value={challengeLength}
                    onChange={(e) => setChallengeLength(parseInt((e.target as HTMLSelectElement).value, 10))}
                  >
                    {[5, 10, 25, 50, 100].map((length) => (
                      <option value={length} key={length}>{length}</option>
                    ))}
                    <option value={0}>{lang.challengeLengthAll}</option>
                  </select>
                </label>
                <button name="newChallenge" onClick={onNewChallengeClick}>{lang.challengeNew}</button>
                <input
                  name="challengeCodeCurrent"
                  className="challenge-code"
                  readOnly
                  value={currentChallengeCode}
                  title={lang.challengeCurrentCode}
                  onFocus={(e) => (e.target as HTMLInputElement).select()}
                />
                <button name="copyChallenge" onClick={() => copyCode(currentChallengeCode)}>
                  {copied ? lang.challengeCopied : lang.challengeCopy}
                </button>
                <input
                  name="challengeCodeImport"
                  className="challenge-code"
                  value={importCode}
                  placeholder={lang.challengePasteCode}
                  onInput={(e) => setImportCode((e.target as HTMLInputElement).value)}
                />
                <button name="importChallenge" onClick={onImportClick}>{lang.challengeImport}</button>
                {importFailed && <p className="challenge-message">{lang.challengeInvalid}</p>}
              </>
            )}
          </div>
        </div>

        <div className="menu-section menu-section-mobile-only">
          <h2>{lang.language}</h2>
          <LanguageSelectorFlags />
        </div>

        <div className="menu-credits" dangerouslySetInnerHTML={{ __html: lang.footer }} />
      </div>
    </>
  );
};

export default SettingsMenu;
