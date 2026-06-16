import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { LETTERS } from '../data/letters.js';
import { COMMON_WORDS, THEMATIC_WORDS } from '../data/words.js';
import { PANGRAMS, EVERYDAY_PHRASES } from '../data/sentences.js';
import styles from './ReadPage.module.css';

function shuffle(arr) {
  return [...arr].sort(() => Math.random() - 0.5);
}
function pickRandom(arr, n) {
  return shuffle(arr).slice(0, n);
}

// ─── Shared display components ────────────────────────────────────────────────

function CursiveDisplay({ text, size = 'letter' }) {
  return (
    <span className={`${styles.cursiveDisplay} ${styles[`cursive_${size}`]}`}>
      {text}
    </span>
  );
}

// ─── Level selector ───────────────────────────────────────────────────────────

function LevelSelector({ level, onChange }) {
  const { t } = useTranslation();
  const levels = [
    { key: 'letters', icon: 'A', label: t('read.level_letters'), desc: t('read.level_letters_desc') },
    { key: 'words',   icon: 'abc', label: t('read.level_words'),   desc: t('read.level_words_desc') },
    { key: 'sentences', icon: '…', label: t('read.level_sentences'), desc: t('read.level_sentences_desc') },
  ];

  return (
    <div className={styles.levelSelector}>
      {levels.map((l, i) => (
        <button
          key={l.key}
          className={`${styles.levelCard} ${level === l.key ? styles.levelActive : ''}`}
          onClick={() => onChange(l.key)}
        >
          <span className={styles.levelNum}>{i + 1}</span>
          <span className={styles.levelIcon}>{l.icon}</span>
          <span className={styles.levelLabel}>{l.label}</span>
          <span className={styles.levelDesc}>{l.desc}</span>
        </button>
      ))}
    </div>
  );
}

// ─── Category filter (words level only) ──────────────────────────────────────

const WORD_CATEGORIES = {
  common: COMMON_WORDS,
  ...THEMATIC_WORDS,
};

function CategoryFilter({ category, onChange }) {
  const { t } = useTranslation();
  const cats = Object.keys(WORD_CATEGORIES);
  return (
    <div className={styles.categoryFilter}>
      {cats.map((c) => (
        <button
          key={c}
          className={`${styles.catBtn} ${category === c ? styles.catActive : ''}`}
          onClick={() => onChange(c)}
        >
          {t(`read.category_${c}`)}
        </button>
      ))}
    </div>
  );
}

// ─── Sentence category filter ─────────────────────────────────────────────────

function SentenceCategoryFilter({ category, onChange }) {
  const { t } = useTranslation();
  return (
    <div className={styles.categoryFilter}>
      {['all', 'pangrams', 'phrases'].map((c) => (
        <button
          key={c}
          className={`${styles.catBtn} ${category === c ? styles.catActive : ''}`}
          onClick={() => onChange(c)}
        >
          {c === 'all' ? '★' : t(`read.category_${c}`)}
        </button>
      ))}
    </div>
  );
}

// ─── Flashcards ───────────────────────────────────────────────────────────────

function Flashcards({ items, level }) {
  const { t } = useTranslation();
  const [deck] = useState(() => shuffle(items));
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const item = deck[idx % deck.length];
  const answerKey =
    level === 'letters' ? 'read.flashcard_answer_letter' :
    level === 'words'   ? 'read.flashcard_answer_word' :
                          'read.flashcard_answer_sentence';
  const size = level === 'letters' ? 'letter' : level === 'words' ? 'word' : 'sentence';

  function next() { setIdx((i) => i + 1); setRevealed(false); }
  function prev() { setIdx((i) => Math.max(0, i - 1)); setRevealed(false); }

  return (
    <div className={styles.exercise}>
      <p className={styles.exerciseCount}>{(idx % deck.length) + 1} / {deck.length}</p>
      <button
        className={`${styles.flashcard} paper-card`}
        onClick={() => setRevealed((r) => !r)}
      >
        <CursiveDisplay text={item} size={size} />
        {revealed ? (
          <div className={styles.reveal}>
            <span className={styles.printedAnswer}>{item}</span>
            <span className={styles.revealLabel}>{t(answerKey)}: <strong>{item}</strong></span>
          </div>
        ) : (
          <span className={styles.tapHint}>{t('read.flashcard_tap')}</span>
        )}
      </button>
      <div className={styles.navRow}>
        <button className="btn-ghost" onClick={prev} disabled={idx === 0}>← {t('read.prev')}</button>
        <button className="btn-ink" onClick={next}>{t('read.next')} →</button>
      </div>
    </div>
  );
}

// ─── Quiz ─────────────────────────────────────────────────────────────────────

function Quiz({ items, level }) {
  const { t } = useTranslation();
  const questions = useMemo(() =>
    shuffle(items).map((item) => ({
      item,
      options: shuffle([item, ...pickRandom(items.filter((x) => x !== item), 3)]),
    }))
  , [items]);

  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);

  const q = questions[idx % questions.length];
  const qKey =
    level === 'letters' ? 'read.quiz_question_letter' :
    level === 'words'   ? 'read.quiz_question_word' :
                          'read.quiz_question_sentence';
  const size = level === 'letters' ? 'letter' : level === 'words' ? 'word' : 'sentence';

  function handleSelect(opt) {
    if (selected) return;
    setSelected(opt);
    if (opt === q.item) setScore((s) => s + 1);
  }

  function next() { setIdx((i) => i + 1); setSelected(null); }

  return (
    <div className={styles.exercise}>
      <p className={styles.exerciseCount}>
        {t('read.score')}: {score} &nbsp;|&nbsp; {(idx % questions.length) + 1} / {questions.length}
      </p>
      <div className={`${styles.quizCard} paper-card`}>
        <p className={styles.quizQuestion}>{t(qKey)}</p>
        <CursiveDisplay text={q.item} size={size} />
      </div>
      <div className={`${styles.quizOptions} ${level !== 'letters' ? styles.quizOptionsWide : ''}`}>
        {q.options.map((opt) => {
          let state = '';
          if (selected) {
            if (opt === q.item) state = styles.correct;
            else if (opt === selected) state = styles.wrong;
          }
          return (
            <button
              key={opt}
              className={`${styles.optionBtn} ${level !== 'letters' ? styles.optionBtnText : ''} ${state}`}
              onClick={() => handleSelect(opt)}
              disabled={!!selected}
            >
              {opt}
            </button>
          );
        })}
      </div>
      {selected && (
        <p className={styles.feedback}>
          {selected === q.item
            ? `✓ ${t('read.quiz_correct')}`
            : `✗ ${t('read.quiz_wrong')}: "${q.item}"`}
        </p>
      )}
      {selected && (
        <button className="btn-ink" onClick={next}>{t('read.next')} →</button>
      )}
    </div>
  );
}

// ─── Matching ─────────────────────────────────────────────────────────────────

function Matching({ items, level }) {
  const { t } = useTranslation();
  const COUNT = level === 'sentences' ? 4 : 6;

  const [pool] = useState(() => pickRandom(items, COUNT));
  const [cursiveOrder] = useState(() => shuffle(pool));
  const [printOrder] = useState(() => shuffle(pool));

  const [selectedCursive, setSelectedCursive] = useState(null);
  const [selectedPrint, setSelectedPrint] = useState(null);
  const [matched, setMatched] = useState([]);
  const [wrongFlash, setWrongFlash] = useState(null);

  const instrKey = level === 'letters' ? 'read.match_instruction_letters' : 'read.match_instruction_words';
  const size = level === 'letters' ? 'letter' : level === 'words' ? 'word' : 'sentence';

  function handleCursive(item) {
    if (matched.includes(item)) return;
    const newSel = item;
    setSelectedCursive(newSel);
    if (selectedPrint) check(newSel, selectedPrint);
  }

  function handlePrint(item) {
    if (matched.includes(item)) return;
    const newSel = item;
    setSelectedPrint(newSel);
    if (selectedCursive) check(selectedCursive, newSel);
  }

  function check(c, p) {
    if (c === p) {
      setMatched((m) => [...m, c]);
      setSelectedCursive(null);
      setSelectedPrint(null);
    } else {
      setWrongFlash(`${c}|||${p}`);
      setTimeout(() => {
        setSelectedCursive(null);
        setSelectedPrint(null);
        setWrongFlash(null);
      }, 600);
    }
  }

  function restart() {
    setMatched([]);
    setSelectedCursive(null);
    setSelectedPrint(null);
    setWrongFlash(null);
  }

  const allDone = matched.length === COUNT;
  const isSentences = level === 'sentences';

  return (
    <div className={styles.exercise}>
      <p className={styles.exerciseCount}>{matched.length} / {COUNT} {t('read.score')}</p>
      {allDone ? (
        <div className={styles.successBox}>
          <p className={styles.successMsg}>✦ {t('read.match_success')}</p>
          <button className="btn-gold" onClick={restart}>{t('read.restart')}</button>
        </div>
      ) : (
        <div className={`${styles.matchGrid} ${isSentences ? styles.matchGridCol : ''}`}>
          <div className={styles.matchCol}>
            {cursiveOrder.map((item) => (
              <button
                key={item}
                className={`${styles.matchBtn} ${matched.includes(item) ? styles.matchedBtn : ''} ${selectedCursive === item ? styles.selectedBtn : ''} ${wrongFlash?.startsWith(item + '|||') ? styles.wrongBtn : ''}`}
                onClick={() => handleCursive(item)}
                disabled={matched.includes(item)}
              >
                <CursiveDisplay text={item} size={size} />
              </button>
            ))}
          </div>
          <div className={styles.matchConnector} aria-hidden>↔</div>
          <div className={styles.matchCol}>
            {printOrder.map((item) => (
              <button
                key={item}
                className={`${styles.matchBtn} ${styles.matchBtnPrint} ${matched.includes(item) ? styles.matchedBtn : ''} ${selectedPrint === item ? styles.selectedBtn : ''} ${wrongFlash?.endsWith('|||' + item) ? styles.wrongBtn : ''}`}
                onClick={() => handlePrint(item)}
                disabled={matched.includes(item)}
              >
                <span className={`${styles.printLabel} ${isSentences ? styles.printLabelSm : ''}`}>{item}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Read Page ────────────────────────────────────────────────────────────────

export default function ReadPage() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'he';

  const [level, setLevel] = useState('letters');
  const [mode, setMode] = useState('flashcard');
  const [wordCategory, setWordCategory] = useState('common');
  const [sentenceCategory, setSentenceCategory] = useState('all');

  // Derive the active item pool from level + category
  const items = useMemo(() => {
    if (level === 'letters') return LETTERS.map((l) => l.upper);
    if (level === 'words')   return WORD_CATEGORIES[wordCategory] ?? COMMON_WORDS;
    // sentences
    if (sentenceCategory === 'pangrams') return PANGRAMS;
    if (sentenceCategory === 'phrases')  return EVERYDAY_PHRASES;
    return [...PANGRAMS, ...EVERYDAY_PHRASES];
  }, [level, wordCategory, sentenceCategory]);

  const modes = [
    { key: 'flashcard', label: t('read.mode_flashcard') },
    { key: 'quiz',      label: t('read.mode_quiz') },
    { key: 'match',     label: t('read.mode_match') },
  ];

  // Reset mode state when level changes
  function handleLevelChange(newLevel) {
    setLevel(newLevel);
  }

  const exerciseKey = `${level}-${mode}-${wordCategory}-${sentenceCategory}`;

  return (
    <main className={styles.page} dir={isRTL ? 'rtl' : 'ltr'}>
      <h1 className={styles.pageTitle}>{t('read.title')}</h1>

      <LevelSelector level={level} onChange={handleLevelChange} />

      {level === 'words' && (
        <CategoryFilter category={wordCategory} onChange={setWordCategory} />
      )}
      {level === 'sentences' && (
        <SentenceCategoryFilter category={sentenceCategory} onChange={setSentenceCategory} />
      )}

      <div className={styles.modeTabs}>
        {modes.map((m) => (
          <button
            key={m.key}
            className={`${styles.modeTab} ${mode === m.key ? styles.modeTabActive : ''}`}
            onClick={() => setMode(m.key)}
          >
            {m.label}
          </button>
        ))}
      </div>

      {mode === 'flashcard' && <Flashcards key={exerciseKey} items={items} level={level} />}
      {mode === 'quiz'      && <Quiz      key={exerciseKey} items={items} level={level} />}
      {mode === 'match'     && <Matching  key={exerciseKey} items={items} level={level} />}
    </main>
  );
}
