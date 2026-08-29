import { useState } from 'preact/hooks';

import { useAppDispatch } from '../store';
import { resetPokemon } from '../store/actions';
import { useLang, useRunStats } from '../util/hooks';
import StatsModal from './StatsModal';

const GenerationFinished = () => {
  const dispatch = useAppDispatch();
  const lang = useLang();
  const runStats = useRunStats();

  const [isModalOpen, setIsModalOpen] = useState(true);

  const startAgain = () => {
    dispatch(resetPokemon());
  };

  return (
    <div className="generation-finished">
      <p>{lang.genfinished}</p>

      <button onClick={() => setIsModalOpen(true)}>
        {lang.seeAllStats}
      </button>

      <button onClick={startAgain}>
        {lang.startAgain}
      </button>

      {isModalOpen && (
        <StatsModal onClose={() => setIsModalOpen(false)} runStats={runStats} />
      )}
    </div>
  );
};

export default GenerationFinished;