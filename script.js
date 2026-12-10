(() => {
  'use strict';

  const mainScreen = document.getElementById('main-screen');
  const celebrationScreen = document.getElementById('celebration-screen');
  const heroIllustration = document.getElementById('hero-illustration');
  const moodBubble = document.getElementById('mood-bubble');
  const questionTitle = document.getElementById('question-title');
  const questionSubtitle = document.getElementById('question-subtitle');
  const buttonsArea = document.getElementById('buttons-area');
  const yesBtn = document.getElementById('yes-btn');
  const noBtn = document.getElementById('no-btn');
  const soundToggle = document.getElementById('sound-toggle');
  const ambientLayer = document.getElementById('ambient-layer');
  const celebrationParticles = document.getElementById('celebration-particles');
  const moreLoveBtn = document.getElementById('more-love-btn');
  const replayBtn = document.getElementById('replay-btn');

  // Story progression when clicking "NO"
  const NO_STAGES = [
    {
      question: 'Are you sure? 🥺',
      subtitle: 'Look at how hopeful our little hearts are...',
      bubble: 'Wait... really? Think of the teddy bear! 🧸',
      mood: 'pleading',
      yesFont: '1.38rem',
      yesPadY: '16px',
      yesPadX: '42px',
      noFont: '0.98rem',
      noPadY: '11px',
      noPadX: '24px',
      noText: 'NO 🥺',
      fullscreenYes: false,
    },
    {
      question: 'Please think again! 💗',
      subtitle: 'I saved all these cherry blossoms just for you 🌸',
      bubble: 'Pretty please? Look at those puppy eyes! ✨',
      mood: 'pleading',
      yesFont: '1.68rem',
      yesPadY: '20px',
      yesPadX: '54px',
      noFont: '0.92rem',
      noPadY: '10px',
      noPadX: '21px',
      noText: 'Still no? 🙈',
      fullscreenYes: false,
    },
    {
      question: 'Don’t break my heart! 😭',
      subtitle: 'Even the little pastel clouds look worried now...',
      bubble: 'My heart is going doki-doki in slow motion 💔',
      mood: 'crying',
      yesFont: '2.05rem',
      yesPadY: '24px',
      yesPadX: '68px',
      noFont: '0.86rem',
      noPadY: '9px',
      noPadX: '18px',
      noText: 'Really? 😢',
      fullscreenYes: false,
    },
    {
      question: 'Give me one more chance! 💕',
      subtitle: 'I promise warm hugs, sweet snacks, and endless smiles!',
      bubble: 'One tiny tap on YES makes everything sparkle 💖',
      mood: 'crying',
      yesFont: '2.45rem',
      yesPadY: '30px',
      yesPadX: '84px',
      noFont: '0.8rem',
      noPadY: '8px',
      noPadX: '15px',
      noText: 'No...? 🥺',
      fullscreenYes: false,
    },
    {
      question: 'My teddy bear is begging too! 🧸💧',
      subtitle: 'Look how big my love for you has grown!',
      bubble: 'Resistance is melting into pastel pink~ 🌸',
      mood: 'crying',
      yesFont: '2.9rem',
      yesPadY: '38px',
      yesPadX: '104px',
      noFont: '0.75rem',
      noPadY: '7px',
      noPadX: '13px',
      noText: 'Tiny no 💧',
      fullscreenYes: false,
    },
    {
      question: 'Okay, my love fills the whole screen! 💖',
      subtitle: 'There is only one adorable answer left now ✨',
      bubble: 'Tap anywhere on YES! 💕',
      mood: 'pleading',
      yesFont: '3.2rem',
      yesPadY: '42px',
      yesPadX: '110px',
      noFont: '0.75rem',
      noPadY: '7px',
      noPadX: '13px',
      noText: 'NO 🥺',
      fullscreenYes: true,
    },
  ];

  const INITIAL_STATE = {
    question: 'Do You Love Me? 💕',
    subtitle: 'Every star in this sky is waiting for your answer ✨',
    bubble: 'I made this little world just for you 🌸',
    mood: 'hopeful',
    yesFont: '1.15rem',
    yesPadY: '14px',
    yesPadX: '34px',
    noFont: '1.05rem',
    noPadY: '13px',
    noPadX: '28px',
    noText: 'NO 🥺',
  };

  let noClickCount = 0;
  let isCelebrating = false;
  let celebrationIntervalId = null;
  let soundEnabled = true;
  let audioCtx = null;

  /* ==========================================================
     Gentle Web Audio API Music-Box Chimes (Zero External Files)
     ========================================================== */
  function getAudioContext() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioCtx = new AudioCtx();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playNote(freq, delaySec, durationSec, volume = 0.08, type = 'sine') {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.03);
  }

  function playSoftBoop() {
    playNote(440, 0, 0.14, 0.055, 'triangle');
    playNote(370, 0.08, 0.18, 0.045, 'triangle');
  }

  function playLoveFanfare() {
    // Dreamy pastel music-box arpeggio (C5 - E5 - G5 - B5 - C6 - E6)
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.51];
    notes.forEach((freq, idx) => {
      playNote(freq, idx * 0.09, 0.55, 0.075, 'sine');
    });
  }

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    soundToggle.classList.toggle('is-muted', !soundEnabled);
    soundToggle.querySelector('.sound-icon').textContent = soundEnabled ? '🎵' : '🔇';
    soundToggle.querySelector('.sound-label').textContent = soundEnabled
      ? 'Sound On'
      : 'Muted';
    if (soundEnabled) {
      playNote(659.25, 0, 0.2, 0.05, 'sine');
    }
  });

  /* ==========================================================
     Ambient Floating Hearts & Twinkling Stars
     ========================================================== */
  function createAmbientSky() {
    const symbols = ['💗', '💖', '💕', '🌸', '✨', '🩷'];
    const count = 20;

    for (let i = 0; i < count; i += 1) {
      const el = document.createElement('span');
      el.className = 'ambient-particle';
      el.textContent = symbols[i % symbols.length];

      const size = 14 + Math.random() * 14;
      const left = Math.random() * 100;
      const duration = 10 + Math.random() * 11;
      const delay = -Math.random() * 16;
      const driftX = (Math.random() - 0.5) * 70;
      const spin = (Math.random() - 0.5) * 60;

      el.style.left = `${left}%`;
      el.style.fontSize = `${size}px`;
      el.style.animationDuration = `${duration}s`;
      el.style.animationDelay = `${delay}s`;
      el.style.setProperty('--drift-x', `${driftX}px`);
      el.style.setProperty('--spin', `${spin}deg`);

      ambientLayer.appendChild(el);
    }

    // Twinkling stars scattered across upper sky
    for (let i = 0; i < 14; i += 1) {
      const star = document.createElement('span');
      star.className = 'ambient-star';
      star.textContent = i % 2 === 0 ? '✦' : '✧';
      star.style.left = `${4 + Math.random() * 92}%`;
      star.style.top = `${4 + Math.random() * 68}%`;
      star.style.fontSize = `${11 + Math.random() * 10}px`;
      star.style.color = i % 3 === 0 ? '#ffe082' : '#ffffff';
      star.style.animationDuration = `${2.2 + Math.random() * 2.5}s`;
      star.style.animationDelay = `${-Math.random() * 3}s`;
      ambientLayer.appendChild(star);
    }
  }

  /* ==========================================================
     Particle Burst Helper (Used on YES & Celebration Taps)
     ========================================================== */
  function spawnBurst(originX, originY, count = 22) {
    const burstSymbols = ['💖', '💕', '❤️', '🌸', '✨', '🌷', '⭐', '🩷'];

    for (let i = 0; i < count; i += 1) {
      const p = document.createElement('span');
      p.className = 'burst-particle';
      p.textContent = burstSymbols[i % burstSymbols.length];

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const distance = 60 + Math.random() * 160;
      const bx = Math.cos(angle) * distance;
      const by = Math.sin(angle) * distance - 20;
      const br = (Math.random() - 0.5) * 180;

      p.style.left = `${originX}px`;
      p.style.top = `${originY}px`;
      p.style.fontSize = `${16 + Math.random() * 16}px`;
      p.style.setProperty('--bx', `${bx}px`);
      p.style.setProperty('--by', `${by}px`);
      p.style.setProperty('--br', `${br}deg`);

      document.body.appendChild(p);
      window.setTimeout(() => p.remove(), 1150);
    }
  }

  /* ==========================================================
     Celebration Falling Hearts, Stars & Flowers
     ========================================================== */
  function spawnCelebrationDrop() {
    if (!isCelebrating) return;

    const items = ['💖', '❤️', '💕', '🌸', '🌺', '✨', '⭐', '🌷', '🩷'];
    const drop = document.createElement('span');
    drop.className = 'cel-fall';
    drop.textContent = items[Math.floor(Math.random() * items.length)];

    const left = Math.random() * 100;
    const duration = 4.2 + Math.random() * 4.5;
    const size = 16 + Math.random() * 20;
    const swayX = (Math.random() - 0.5) * 110;
    const spin = (Math.random() - 0.5) * 320;

    drop.style.left = `${left}%`;
    drop.style.fontSize = `${size}px`;
    drop.style.animationDuration = `${duration}s`;
    drop.style.setProperty('--sway-x', `${swayX}px`);
    drop.style.setProperty('--spin', `${spin}deg`);

    celebrationParticles.appendChild(drop);
    window.setTimeout(() => drop.remove(), duration * 1000 + 200);
  }

  function startCelebrationShower() {
    celebrationParticles.innerHTML = '';
    for (let i = 0; i < 24; i += 1) {
      window.setTimeout(spawnCelebrationDrop, i * 90);
    }
    if (celebrationIntervalId) {
      window.clearInterval(celebrationIntervalId);
    }
    celebrationIntervalId = window.setInterval(spawnCelebrationDrop, 210);
  }

  function stopCelebrationShower() {
    if (celebrationIntervalId) {
      window.clearInterval(celebrationIntervalId);
      celebrationIntervalId = null;
    }
    celebrationParticles.innerHTML = '';
  }

  /* ==========================================================
     Re-trigger Pop Animations Smoothly
     ========================================================== */
  function replayClassAnimation(el, className) {
    el.classList.remove(className);
    void el.offsetWidth;
    el.classList.add(className);
  }

  function applyButtonSizes(yesFont, yesPadY, yesPadX, noFont, noPadY, noPadX) {
    yesBtn.style.setProperty('--yes-font', yesFont);
    yesBtn.style.setProperty('--yes-pad-y', yesPadY);
    yesBtn.style.setProperty('--yes-pad-x', yesPadX);
    noBtn.style.setProperty('--no-font', noFont);
    noBtn.style.setProperty('--no-pad-y', noPadY);
    noBtn.style.setProperty('--no-pad-x', noPadX);
  }

  /* ==========================================================
     NO Button Interaction
     ========================================================== */
  noBtn.addEventListener('click', () => {
    if (isCelebrating) return;

    playSoftBoop();

    const stageIndex = Math.min(noClickCount, NO_STAGES.length - 1);
    const stage = NO_STAGES[stageIndex];
    noClickCount += 1;

    questionTitle.textContent = stage.question;
    questionSubtitle.textContent = stage.subtitle;
    moodBubble.querySelector('span').textContent = stage.bubble;
    heroIllustration.dataset.mood = stage.mood;
    noBtn.querySelector('.btn-text').textContent = stage.noText;

    applyButtonSizes(
      stage.yesFont,
      stage.yesPadY,
      stage.yesPadX,
      stage.noFont,
      stage.noPadY,
      stage.noPadX
    );

    replayClassAnimation(questionTitle, 'is-pop');
    replayClassAnimation(moodBubble, 'is-pop');
    replayClassAnimation(noBtn, 'is-wiggle');

    if (stage.fullscreenYes) {
      // Move outside backdrop-filter card so fixed positioning fills the viewport on iOS Safari & desktop
      if (yesBtn.parentElement !== document.body) {
        document.body.appendChild(yesBtn);
      }
      yesBtn.classList.add('is-fullscreen');
      noBtn.classList.add('is-hidden');
    }
  });

  /* ==========================================================
     YES Button Interaction
     ========================================================== */
  yesBtn.addEventListener('click', (event) => {
    if (isCelebrating) return;
    isCelebrating = true;

    playLoveFanfare();

    const rect = yesBtn.getBoundingClientRect();
    const clickX = event.clientX || rect.left + rect.width / 2;
    const clickY = event.clientY || rect.top + rect.height / 2;
    spawnBurst(clickX, clickY, 30);

    mainScreen.classList.add('is-leaving');
    mainScreen.setAttribute('aria-hidden', 'true');

    if (yesBtn.classList.contains('is-fullscreen')) {
      yesBtn.classList.remove('is-fullscreen');
      if (yesBtn.parentElement !== buttonsArea) {
        buttonsArea.insertBefore(yesBtn, noBtn);
      }
    }

    celebrationScreen.classList.add('is-active');
    celebrationScreen.setAttribute('aria-hidden', 'false');
    startCelebrationShower();
  });

  /* ==========================================================
     Celebration Extra Magic & Story Replay
     ========================================================== */
  moreLoveBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    playLoveFanfare();
    const rect = moreLoveBtn.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top + rect.height / 2, 26);
  });

  celebrationScreen.addEventListener('click', (event) => {
    if (!isCelebrating) return;
    if (event.target.closest('button')) return;
    playNote(783.99, 0, 0.25, 0.05, 'sine');
    playNote(1046.5, 0.07, 0.35, 0.05, 'sine');
    spawnBurst(event.clientX, event.clientY, 18);
  });

  replayBtn.addEventListener('click', (event) => {
    event.stopPropagation();
    isCelebrating = false;
    noClickCount = 0;

    stopCelebrationShower();
    celebrationScreen.classList.remove('is-active');
    celebrationScreen.setAttribute('aria-hidden', 'true');

    yesBtn.classList.remove('is-fullscreen');
    if (yesBtn.parentElement !== buttonsArea) {
      buttonsArea.insertBefore(yesBtn, noBtn);
    }
    noBtn.classList.remove('is-hidden');

    questionTitle.textContent = INITIAL_STATE.question;
    questionSubtitle.textContent = INITIAL_STATE.subtitle;
    moodBubble.querySelector('span').textContent = INITIAL_STATE.bubble;
    heroIllustration.dataset.mood = INITIAL_STATE.mood;
    noBtn.querySelector('.btn-text').textContent = INITIAL_STATE.noText;

    applyButtonSizes(
      INITIAL_STATE.yesFont,
      INITIAL_STATE.yesPadY,
      INITIAL_STATE.yesPadX,
      INITIAL_STATE.noFont,
      INITIAL_STATE.noPadY,
      INITIAL_STATE.noPadX
    );

    mainScreen.classList.remove('is-leaving');
    mainScreen.setAttribute('aria-hidden', 'false');
  });

  // Initialize ambient background particles on load
  createAmbientSky();
})();
