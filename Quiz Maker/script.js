/* =============================================
   Online Quiz Maker - script.js
   CodSoft Internship Project
   Author: Kavya
   Description: Complete quiz logic including
   question rendering, timer, scoring, and navigation
   ============================================= */

'use strict';

/* =============================================
   1. QUIZ DATA — Questions, Options & Answers
   =============================================
   Each question object has:
     - question : The question text
     - options  : Array of 4 answer choices
     - answer   : Index (0-3) of the correct option
     - category : Topic label shown on badge
============================================= */
const QUIZ_DATA = [
  {
    question: "What does HTML stand for?",
    options: [
      "HyperText Markup Language",
      "HighText Machine Language",
      "HyperText and links Markup Language",
      "HyperText Marking Language"
    ],
    answer: 0,
    category: "Web Dev"
  },
  {
    question: "Which of the following is NOT a JavaScript data type?",
    options: ["String", "Boolean", "Float", "Undefined"],
    answer: 2,
    category: "JavaScript"
  },
  {
    question: "What is the capital city of France?",
    options: ["Berlin", "Madrid", "Paris", "Rome"],
    answer: 2,
    category: "Geography"
  },
  {
    question: "Which CSS property is used to change the text color of an element?",
    options: ["font-color", "text-color", "color", "background-color"],
    answer: 2,
    category: "CSS"
  },
  {
    question: "What does CPU stand for?",
    options: [
      "Central Processing Unit",
      "Central Program Unit",
      "Computer Personal Unit",
      "Central Peripheral Unit"
    ],
    answer: 0,
    category: "Computers"
  },
  {
    question: "In Python, which keyword is used to define a function?",
    options: ["function", "define", "func", "def"],
    answer: 3,
    category: "Python"
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    answer: 1,
    category: "Science"
  },
  {
    question: "What does 'www' stand for in a web URL?",
    options: [
      "World Wide Web",
      "Web World Wide",
      "World Web Wide",
      "Wide World Web"
    ],
    answer: 0,
    category: "Internet"
  },
  {
    question: "Which HTML tag is used to create a hyperlink?",
    options: ["<link>", "<a>", "<href>", "<url>"],
    answer: 1,
    category: "HTML"
  },
  {
    question: "What is the result of: typeof null in JavaScript?",
    options: ["null", "undefined", "object", "string"],
    answer: 2,
    category: "JavaScript"
  }
];

/* =============================================
   2. CONSTANTS
   ============================================= */
const TOTAL_QUESTIONS = QUIZ_DATA.length; // 10
const TIMER_SECONDS   = 15;               // Seconds per question
const CIRCUMFERENCE   = 2 * Math.PI * 26; // SVG timer ring: r=26 → ~163.36

/* Option letter labels */
const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

/* =============================================
   3. DOM ELEMENT REFERENCES
   ============================================= */
// Screens
const screenWelcome = document.getElementById('screen-welcome');
const screenQuiz    = document.getElementById('screen-quiz');
const screenResult  = document.getElementById('screen-result');

// Welcome screen
const btnStart      = document.getElementById('btn-start');

// Quiz screen
const elCurrentQ    = document.getElementById('current-q');
const elTotalQ      = document.getElementById('total-q');
const elTimerCircle = document.getElementById('timer-circle');
const elTimerText   = document.getElementById('timer-display');
const elLiveScore   = document.getElementById('live-score');
const elProgressBar = document.getElementById('progress-bar');
const elQLabel      = document.getElementById('question-label');
const elQText       = document.getElementById('question-text');
const elOptions     = document.getElementById('options-container');
const elFeedback    = document.getElementById('feedback-msg');
const elFeedbackIcon= document.getElementById('feedback-icon');
const elFeedbackText= document.getElementById('feedback-text');
const btnNext       = document.getElementById('btn-next');

// Result screen
const elResultTrophy= document.getElementById('result-trophy');
const elResultTitle = document.getElementById('result-title');
const elResultSub   = document.getElementById('result-subtitle');
const elFinalScore  = document.getElementById('final-score');
const elScoreFill   = document.getElementById('score-circle-fill');
const elStatCorrect = document.getElementById('stat-correct');
const elStatWrong   = document.getElementById('stat-wrong');
const elStatSkipped = document.getElementById('stat-skipped');
const elPerfMsg     = document.getElementById('performance-msg');
const btnRestart    = document.getElementById('btn-restart');
const btnHome       = document.getElementById('btn-home');

/* =============================================
   4. STATE VARIABLES
   ============================================= */
let currentIndex   = 0;   // Which question we're on (0-based)
let score          = 0;   // Correct answers count
let correctCount   = 0;   // Alias for score
let wrongCount     = 0;   // Wrong answers
let skippedCount   = 0;   // Timer ran out
let answered       = false; // Has the user answered this question?
let timerInterval  = null;  // setInterval reference for countdown
let timeLeft       = TIMER_SECONDS; // Remaining seconds this question

/* =============================================
   5. SCREEN NAVIGATION HELPERS
   ============================================= */

/**
 * Show one screen and hide the others.
 * @param {HTMLElement} screenToShow - The screen element to display
 */
function showScreen(screenToShow) {
  // Hide all screens first
  [screenWelcome, screenQuiz, screenResult].forEach(screen => {
    screen.classList.add('hidden');
  });
  // Show the target screen (triggers CSS animation via .screen)
  screenToShow.classList.remove('hidden');
}

/* =============================================
   6. QUIZ INITIALIZATION
   ============================================= */

/**
 * Reset all state variables and start the quiz from question 1.
 */
function startQuiz() {
  // Reset state
  currentIndex  = 0;
  score         = 0;
  correctCount  = 0;
  wrongCount    = 0;
  skippedCount  = 0;

  // Update static displays
  elTotalQ.textContent   = TOTAL_QUESTIONS;
  elLiveScore.textContent = 0;

  // Show quiz screen and load first question
  showScreen(screenQuiz);
  loadQuestion(currentIndex);
}

/* =============================================
   7. LOAD & RENDER A QUESTION
   ============================================= */

/**
 * Load and render a question by its index.
 * @param {number} index - The index of the question in QUIZ_DATA
 */
function loadQuestion(index) {
  const qData = QUIZ_DATA[index];

  // --- Reset answered state ---
  answered = false;

  // --- Hide feedback banner ---
  hideFeedback();

  // --- Disable Next button until answered ---
  btnNext.disabled = true;

  // --- Update header: counter & progress bar ---
  elCurrentQ.textContent = index + 1;
  updateProgressBar(index + 1);

  // --- Update question label and text ---
  elQLabel.textContent = `Question ${index + 1} of ${TOTAL_QUESTIONS}`;
  elQText.textContent  = qData.question;

  // --- Render answer options ---
  renderOptions(qData.options);

  // --- Start countdown timer ---
  startTimer();
}

/* =============================================
   8. RENDER OPTION BUTTONS
   ============================================= */

/**
 * Dynamically create and insert option buttons into the DOM.
 * @param {string[]} options - Array of option strings
 */
function renderOptions(options) {
  // Clear previous options
  elOptions.innerHTML = '';

  options.forEach((optionText, i) => {
    // Create button element
    const btn = document.createElement('button');
    btn.className   = 'option-btn';
    btn.id          = `option-${i}`;
    btn.setAttribute('aria-label', `Option ${OPTION_LETTERS[i]}: ${optionText}`);

    // Option letter badge (A, B, C, D)
    const letterSpan = document.createElement('span');
    letterSpan.className   = 'option-letter';
    letterSpan.textContent = OPTION_LETTERS[i];
    letterSpan.setAttribute('aria-hidden', 'true');

    // Option text
    const textSpan = document.createElement('span');
    textSpan.className   = 'option-text';
    textSpan.textContent = optionText;

    btn.appendChild(letterSpan);
    btn.appendChild(textSpan);

    // Attach click handler
    btn.addEventListener('click', () => handleAnswer(i));

    elOptions.appendChild(btn);
  });
}

/* =============================================
   9. HANDLE ANSWER SELECTION
   ============================================= */

/**
 * Process the user's chosen answer.
 * @param {number} selectedIndex - The index of the chosen option (0-3)
 */
function handleAnswer(selectedIndex) {
  // Prevent double-answering
  if (answered) return;
  answered = true;

  // Stop the timer
  stopTimer();

  const correctIndex = QUIZ_DATA[currentIndex].answer;
  const allBtns      = elOptions.querySelectorAll('.option-btn');

  // Disable all options to lock in the answer
  allBtns.forEach(btn => (btn.disabled = true));

  if (selectedIndex === correctIndex) {
    // --- CORRECT ---
    score++;
    correctCount++;
    allBtns[selectedIndex].classList.add('correct');
    showFeedback('correct', '✅', 'Correct! Well done!');
    elLiveScore.textContent = score;
  } else {
    // --- WRONG ---
    wrongCount++;
    allBtns[selectedIndex].classList.add('wrong');
    // Also highlight the correct answer in green
    allBtns[correctIndex].classList.add('correct');
    showFeedback(
      'wrong',
      '❌',
      `Wrong! The correct answer was: ${QUIZ_DATA[currentIndex].options[correctIndex]}`
    );
  }

  // Enable Next button
  btnNext.disabled = false;
}

/* =============================================
   10. FEEDBACK BANNER HELPERS
   ============================================= */

/**
 * Show the feedback banner with appropriate styling.
 * @param {string} type   - 'correct' | 'wrong' | 'timeout'
 * @param {string} icon   - Emoji icon
 * @param {string} message - Text to display
 */
function showFeedback(type, icon, message) {
  elFeedback.classList.remove('hidden', 'correct-fb', 'wrong-fb', 'timeout-fb');
  elFeedback.classList.add(`${type}-fb`);
  elFeedbackIcon.textContent = icon;
  elFeedbackText.textContent = message;
}

/** Hide the feedback banner. */
function hideFeedback() {
  elFeedback.classList.add('hidden');
  elFeedback.classList.remove('correct-fb', 'wrong-fb', 'timeout-fb');
}

/* =============================================
   11. COUNTDOWN TIMER
   ============================================= */

/**
 * Start (or restart) the per-question countdown timer.
 * Updates the SVG ring and the numeric display each second.
 * When time reaches 0, automatically moves to the next question
 * and marks the question as skipped.
 */
function startTimer() {
  // Reset time
  timeLeft = TIMER_SECONDS;
  updateTimerUI(timeLeft);

  // Clear any previous interval (safety)
  stopTimer();

  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerUI(timeLeft);

    if (timeLeft <= 0) {
      // Time's up!
      stopTimer();
      handleTimeout();
    }
  }, 1000);
}

/** Stop (clear) the running timer interval. */
function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
}

/**
 * Update the SVG ring and numeric display for the current timeLeft.
 * The ring color changes: purple → yellow → red as time runs low.
 * @param {number} time - Remaining seconds
 */
function updateTimerUI(time) {
  // Update number display
  elTimerText.textContent = time;

  // Calculate the dash offset:
  // When time = TIMER_SECONDS → offset = 0 (full ring)
  // When time = 0 → offset = CIRCUMFERENCE (empty ring)
  const progress = time / TIMER_SECONDS;
  const offset   = CIRCUMFERENCE * (1 - progress);
  elTimerCircle.style.strokeDashoffset = offset;

  // Change ring color based on urgency
  if (time > 8) {
    elTimerCircle.style.stroke = '#7c3aed'; // purple (safe)
  } else if (time > 4) {
    elTimerCircle.style.stroke = '#f59e0b'; // amber (warning)
  } else {
    elTimerCircle.style.stroke = '#ef4444'; // red (danger)
  }
}

/**
 * Handle what happens when the timer runs out without an answer.
 * Marks the question as skipped, reveals the correct answer,
 * and enables the Next button.
 */
function handleTimeout() {
  if (answered) return; // Already answered (safety check)
  answered = true;
  skippedCount++;

  const correctIndex = QUIZ_DATA[currentIndex].answer;
  const allBtns      = elOptions.querySelectorAll('.option-btn');

  // Disable all options
  allBtns.forEach(btn => (btn.disabled = true));

  // Highlight the correct answer
  allBtns[correctIndex].classList.add('correct');

  // Show timeout feedback
  showFeedback(
    'timeout',
    '⏩',
    `Time's up! Correct answer: ${QUIZ_DATA[currentIndex].options[correctIndex]}`
  );

  // Enable Next button
  btnNext.disabled = false;
}

/* =============================================
   12. PROGRESS BAR UPDATE
   ============================================= */

/**
 * Update the horizontal progress bar at the top of the quiz card.
 * @param {number} questionNumber - Current question number (1-based)
 */
function updateProgressBar(questionNumber) {
  const percentage = (questionNumber / TOTAL_QUESTIONS) * 100;
  elProgressBar.style.width = `${percentage}%`;
}

/* =============================================
   13. NEXT BUTTON HANDLER
   ============================================= */

/**
 * Move to the next question, or end the quiz if all done.
 */
function goToNextQuestion() {
  currentIndex++;

  if (currentIndex < TOTAL_QUESTIONS) {
    // Load the next question
    loadQuestion(currentIndex);
  } else {
    // All questions done — show results
    stopTimer();
    showResults();
  }
}

/* =============================================
   14. RESULTS SCREEN
   ============================================= */

/**
 * Calculate final stats and animate the result screen.
 */
function showResults() {
  showScreen(screenResult);

  // --- Set trophy emoji & title based on score ---
  const { trophy, title, subtitle, message } = getPerformanceData(score);
  elResultTrophy.textContent = trophy;
  elResultTitle.textContent  = title;
  elResultSub.textContent    = subtitle;
  elPerfMsg.textContent      = message;

  // --- Update stat numbers ---
  elStatCorrect.textContent = correctCount;
  elStatWrong.textContent   = wrongCount;
  elStatSkipped.textContent = skippedCount;

  // --- Animate score number counting up ---
  animateCounter(elFinalScore, 0, score, 800);

  // --- Animate SVG score ring ---
  const scoreRingCircumference = 2 * Math.PI * 70; // r=70 → 439.82
  const fillRatio  = score / TOTAL_QUESTIONS;
  const fillOffset = scoreRingCircumference * (1 - fillRatio);

  // Set ring color based on performance
  if (score >= 8) {
    elScoreFill.style.stroke = '#10b981'; // green for high score
  } else if (score >= 5) {
    elScoreFill.style.stroke = '#7c3aed'; // purple for mid score
  } else {
    elScoreFill.style.stroke = '#ef4444'; // red for low score
  }

  // Trigger animation with small delay for visual effect
  setTimeout(() => {
    elScoreFill.style.strokeDashoffset = fillOffset;
  }, 200);
}

/**
 * Return performance label data based on the score.
 * @param   {number} s - Number of correct answers
 * @returns {Object}   - { trophy, title, subtitle, message }
 */
function getPerformanceData(s) {
  if (s === TOTAL_QUESTIONS) {
    return {
      trophy:   '🏆',
      title:    'Perfect Score!',
      subtitle: 'You answered everything correctly!',
      message:  '🌟 Outstanding! You\'re a genius! A perfect 10/10!'
    };
  } else if (s >= 8) {
    return {
      trophy:   '🥇',
      title:    'Excellent Work!',
      subtitle: 'You did amazingly well!',
      message:  '🎉 Fantastic! You\'re almost perfect. Keep it up!'
    };
  } else if (s >= 6) {
    return {
      trophy:   '🥈',
      title:    'Good Job!',
      subtitle: 'You passed with a solid score.',
      message:  '👍 Well done! A little more practice and you\'ll ace it!'
    };
  } else if (s >= 4) {
    return {
      trophy:   '🥉',
      title:    'Not Bad!',
      subtitle: 'You can do better with some practice.',
      message:  '📚 Keep studying! You\'re getting there.'
    };
  } else {
    return {
      trophy:   '💪',
      title:    'Keep Practicing!',
      subtitle: 'Don\'t give up — try again!',
      message:  '🔥 Every expert was once a beginner. Try again!'
    };
  }
}

/**
 * Animate a number counting from `start` to `end` over `duration` ms.
 * @param {HTMLElement} el       - Element to update
 * @param {number}      start    - Starting number
 * @param {number}      end      - Target number
 * @param {number}      duration - Animation duration in ms
 */
function animateCounter(el, start, end, duration) {
  const startTime = performance.now();

  function step(currentTime) {
    const elapsed  = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const value    = Math.round(start + (end - start) * progress);
    el.textContent = value;

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  }

  requestAnimationFrame(step);
}

/* =============================================
   15. EVENT LISTENERS
   ============================================= */

// Welcome screen: Start button
btnStart.addEventListener('click', startQuiz);

// Quiz screen: Next question button
btnNext.addEventListener('click', goToNextQuestion);

// Result screen: Restart button (plays again from Q1)
btnRestart.addEventListener('click', startQuiz);

// Result screen: Home button (goes back to welcome screen)
btnHome.addEventListener('click', () => {
  stopTimer(); // Safety: clear any running timers
  showScreen(screenWelcome);
});

/* =============================================
   16. KEYBOARD ACCESSIBILITY
   ============================================= */

/**
 * Allow keyboard navigation:
 *   1-4  → Select option A-D
 *   Enter or Space → Click "Next" if enabled
 */
document.addEventListener('keydown', (e) => {
  // Only active on the quiz screen
  if (screenQuiz.classList.contains('hidden')) return;

  const keyMap = { '1': 0, '2': 1, '3': 2, '4': 3 };

  if (keyMap[e.key] !== undefined && !answered) {
    // Trigger option click
    const optionBtn = document.getElementById(`option-${keyMap[e.key]}`);
    if (optionBtn && !optionBtn.disabled) {
      optionBtn.click();
    }
  }

  // Enter / Space → Next button
  if ((e.key === 'Enter' || e.key === ' ') && !btnNext.disabled) {
    e.preventDefault();
    btnNext.click();
  }
});

/* =============================================
   17. INITIALIZATION
   ============================================= */

// Set the timer ring initial state (full ring, no offset)
elTimerCircle.style.strokeDasharray  = CIRCUMFERENCE;
elTimerCircle.style.strokeDashoffset = 0;

// Set score ring initial state (empty ring)
const SCORE_CIRCUMFERENCE = 2 * Math.PI * 70;
elScoreFill.style.strokeDasharray  = SCORE_CIRCUMFERENCE;
elScoreFill.style.strokeDashoffset = SCORE_CIRCUMFERENCE;

/* App is ready! Welcome screen is shown by default via HTML. */
console.log('%c🧠 QuizCraft Ready!', 'color: #7c3aed; font-size: 16px; font-weight: bold;');
