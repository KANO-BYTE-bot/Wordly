/**
 * WORDLY — app.js
 * ─────────────────────────────────────────────────
 * TASK 1: Define the Problem
 *   - Users search for a word and get definitions,
 *     pronunciation, synonyms, examples, and audio.
 *   - API: https://api.dictionaryapi.dev/api/v2/entries/en/{word}
 *
 * TASK 2: Determine the Design
 *   - SPA: no page reloads, all DOM updates in JS
 *   - Data structure from API:
 *     [ { word, phonetic, phonetics:[{text, audio}],
 *         meanings:[{ partOfSpeech, definitions:[{definition, example}],
 *         synonyms:[]}], sourceUrls:[] } ]
 *
 * TASK 3: Develop the Code  ← main logic below
 * TASK 4: Test and Refine   ← error handling throughout
 * TASK 5: Document and Maintain ← comments throughout
 * ─────────────────────────────────────────────────
 */

// ── API ──
const API_BASE = 'https://api.dictionaryapi.dev/api/v2/entries/en/';

// ── DOM REFERENCES ──
const searchForm      = document.getElementById('searchForm');
const searchInput     = document.getElementById('searchInput');
const loader          = document.getElementById('loader');
const errorCard       = document.getElementById('errorCard');
const errorMsg        = document.getElementById('errorMsg');
const resultSection   = document.getElementById('resultSection');
const resultWord      = document.getElementById('resultWord');
const resultPhonetic  = document.getElementById('resultPhonetic');
const audioBtn        = document.getElementById('audioBtn');
const saveBtn         = document.getElementById('saveBtn');
const meaningsContainer = document.getElementById('meaningsContainer');
const synonymsSection = document.getElementById('synonymsSection');
const synonymsList    = document.getElementById('synonymsList');
const sourceSection   = document.getElementById('sourceSection');
const sourceLink      = document.getElementById('sourceLink');
const savedSection    = document.getElementById('savedSection');
const savedList       = document.getElementById('savedList');
const clearBtn        = document.getElementById('clearBtn');
const themeToggle     = document.getElementById('themeToggle');
const themeIcon       = document.getElementById('themeIcon');
const audioPlayer     = document.getElementById('audioPlayer');
const wodBtns         = document.querySelectorAll('.wod-btn');

// ── STATE ──
let currentWord   = '';
let currentAudio  = '';
let savedWords    = JSON.parse(localStorage.getItem('wordly_saved') || '[]');

// ─────────────────────────────────────────────────
// TASK 3A: THEME TOGGLE
// Allows users to switch between light and dark mode
// for better readability in different environments.
// ─────────────────────────────────────────────────
const savedTheme = localStorage.getItem('wordly_theme') || 'light';
document.documentElement.setAttribute('data-theme', savedTheme);
themeIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next    = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  themeIcon.textContent = next === 'dark' ? '☀️' : '🌙';
  localStorage.setItem('wordly_theme', next);
});

// ─────────────────────────────────────────────────
// TASK 3B: FORM SUBMISSION — Event Handling
// Listens for the form submit event, prevents default
// browser reload behavior, and triggers the search.
// ─────────────────────────────────────────────────
searchForm.addEventListener('submit', (e) => {
  e.preventDefault(); // prevent page reload — SPA behavior
  const word = searchInput.value.trim();
  if (!word) return;
  fetchWord(word);
});

// ─────────────────────────────────────────────────
// TASK 3C: WORD OF THE DAY BUTTONS
// Quick-search buttons so users can explore example
// words without typing — improves discoverability.
// ─────────────────────────────────────────────────
wodBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const word = btn.getAttribute('data-word');
    searchInput.value = word;
    fetchWord(word);
  });
});

// ─────────────────────────────────────────────────
// TASK 3D: FETCH API — Core Data Retrieval
// Fetches word data from the Free Dictionary API.
// Handles loading state, errors, and success display.
// ─────────────────────────────────────────────────
async function fetchWord(word) {
  // Reset UI
  showLoader(true);
  hideAll();
  currentWord  = word.toLowerCase();
  currentAudio = '';

  try {
    const response = await fetch(`${API_BASE}${encodeURIComponent(word)}`);

    // TASK 4: Error Handling — word not found
    if (!response.ok) {
      throw new Error(response.status === 404
        ? `"${word}" was not found in the dictionary.`
        : 'Something went wrong. Please try again.'
      );
    }

    const data = await response.json();
    displayResult(data[0]); // use first result entry

  } catch (err) {
    showError(err.message);
  } finally {
    showLoader(false);
  }
}

// ─────────────────────────────────────────────────
// TASK 3E: DOM MANIPULATION — Display Results
// Dynamically builds and injects HTML into the page
// based on the API response — no page reload needed.
// ─────────────────────────────────────────────────
function displayResult(entry) {
  // ── Word & Phonetic ──
  resultWord.textContent     = entry.word;
  resultPhonetic.textContent = entry.phonetic || '';

  // ── Audio Pronunciation ──
  // Find the first phonetic entry that has an audio file
  const audioSource = entry.phonetics?.find(p => p.audio)?.audio || '';
  if (audioSource) {
    currentAudio = audioSource;
    audioBtn.removeAttribute('hidden');
  } else {
    audioBtn.setAttribute('hidden', '');
  }

  // ── Save Button State ──
  updateSaveBtn();

  // ── Meanings ──
  meaningsContainer.innerHTML = ''; // clear previous results

  entry.meanings.forEach(meaning => {
    const block = document.createElement('div');
    block.className = 'meaning-block';

    // Part of speech tag
    const pos = document.createElement('div');
    pos.className   = 'part-of-speech';
    pos.textContent = meaning.partOfSpeech;
    block.appendChild(pos);

    // Definitions (show max 4 to keep it clean)
    const defs = meaning.definitions.slice(0, 4);
    defs.forEach((def, i) => {
      const item = document.createElement('div');
      item.className = 'definition-item';
      item.style.animationDelay = `${i * 0.08}s`;

      item.innerHTML = `
        <div class="def-number">${i + 1}</div>
        <div class="def-content">
          <p class="def-text">${def.definition}</p>
          ${def.example
            ? `<p class="def-example">"${def.example}"</p>`
            : ''}
        </div>
      `;
      block.appendChild(item);
    });

    meaningsContainer.appendChild(block);
  });

  // ── Synonyms ──
  // Collect all synonyms across all meanings
  const allSynonyms = [
    ...new Set(
      entry.meanings.flatMap(m => m.synonyms || [])
    )
  ].slice(0, 12); // limit to 12 tags

  if (allSynonyms.length > 0) {
    synonymsList.innerHTML = '';
    allSynonyms.forEach(syn => {
      const tag = document.createElement('button');
      tag.className   = 'synonym-tag';
      tag.textContent = syn;
      // Clicking a synonym searches for it
      tag.addEventListener('click', () => {
        searchInput.value = syn;
        fetchWord(syn);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      synonymsList.appendChild(tag);
    });
    synonymsSection.removeAttribute('hidden');
  } else {
    synonymsSection.setAttribute('hidden', '');
  }

  // ── Source URL ──
  if (entry.sourceUrls?.[0]) {
    sourceLink.href        = entry.sourceUrls[0];
    sourceLink.textContent = entry.sourceUrls[0];
    sourceSection.removeAttribute('hidden');
  } else {
    sourceSection.setAttribute('hidden', '');
  }

  // Show result section
  resultSection.removeAttribute('hidden');
}

// ─────────────────────────────────────────────────
// TASK 3F: AUDIO PLAYBACK
// Plays the pronunciation audio fetched from the API.
// Gives visual feedback while playing.
// ─────────────────────────────────────────────────
audioBtn.addEventListener('click', () => {
  if (!currentAudio) return;
  audioPlayer.src = currentAudio;
  audioPlayer.play();
  audioBtn.classList.add('playing');
  audioPlayer.onended = () => audioBtn.classList.remove('playing');
});

// ─────────────────────────────────────────────────
// TASK 3G: SAVE / BOOKMARK WORDS
// Saves searched words to localStorage so users can
// revisit them later — persists across sessions.
// ─────────────────────────────────────────────────
saveBtn.addEventListener('click', () => {
  if (!currentWord) return;

  if (savedWords.includes(currentWord)) {
    // Unsave if already saved
    savedWords = savedWords.filter(w => w !== currentWord);
  } else {
    savedWords.push(currentWord);
  }

  localStorage.setItem('wordly_saved', JSON.stringify(savedWords));
  updateSaveBtn();
  renderSavedWords();
});

function updateSaveBtn() {
  const isSaved = savedWords.includes(currentWord);
  saveBtn.classList.toggle('saved', isSaved);
  saveBtn.innerHTML = isSaved
    ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> Saved`
    : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg> Save`;
}

function renderSavedWords() {
  if (savedWords.length === 0) {
    savedSection.setAttribute('hidden', '');
    return;
  }

  savedList.innerHTML = '';
  savedWords.forEach(word => {
    const tag = document.createElement('div');
    tag.className = 'saved-tag';
    tag.innerHTML = `
      <span>${word}</span>
      <button class="saved-remove" data-word="${word}" aria-label="Remove ${word}">✕</button>
    `;
    // Click word to search it again
    tag.querySelector('span').addEventListener('click', () => {
      searchInput.value = word;
      fetchWord(word);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    // Remove button
    tag.querySelector('.saved-remove').addEventListener('click', (e) => {
      e.stopPropagation();
      savedWords = savedWords.filter(w => w !== e.target.dataset.word);
      localStorage.setItem('wordly_saved', JSON.stringify(savedWords));
      if (currentWord === word) updateSaveBtn();
      renderSavedWords();
    });
    savedList.appendChild(tag);
  });

  savedSection.removeAttribute('hidden');
}

// Clear all saved words
clearBtn.addEventListener('click', () => {
  savedWords = [];
  localStorage.setItem('wordly_saved', JSON.stringify(savedWords));
  updateSaveBtn();
  renderSavedWords();
});

// ─────────────────────────────────────────────────
// UTILITY FUNCTIONS
// ─────────────────────────────────────────────────
function showLoader(show) {
  loader.hidden = !show;
}

function hideAll() {
  resultSection.setAttribute('hidden', '');
  errorCard.setAttribute('hidden', '');
}

function showError(message) {
  errorMsg.textContent = message || 'Something went wrong. Please try again.';
  errorCard.removeAttribute('hidden');
}

// ─────────────────────────────────────────────────
// INIT — Load saved words on page start
// ─────────────────────────────────────────────────
renderSavedWords();
