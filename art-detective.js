(() => {
  'use strict';

  const canvas = document.getElementById('art-canvas');
  const clueEl = document.getElementById('art-clue');
  const choicesEl = document.getElementById('art-choices');
  const feedbackEl = document.getElementById('art-feedback');
  const scoreEl = document.getElementById('art-score');
  const caseNumEl = document.getElementById('art-case-num');
  const caseTotalEl = document.getElementById('art-case-total');
  const nextBtn = document.getElementById('art-next-btn');

  const CASES = [
    {
      title: 'Starry Night',
      clue: 'This Dutch painter cut off part of his ear. His swirling night skies use bold blues and yellows.',
      artist: 'Vincent van Gogh',
      colors: ['#1a3a6e', '#f5d042', '#2d5016', '#0d1b3e'],
      style: 'swirl'
    },
    {
      title: 'Water Lilies',
      clue: 'A French Impressionist who painted the same garden pond over and over in soft, blurry light.',
      artist: 'Claude Monet',
      colors: ['#6b9e8f', '#a8d8ea', '#4a7c59', '#d4e8c4'],
      style: 'soft'
    },
    {
      title: 'The Persistence of Memory',
      clue: 'A Spanish Surrealist famous for melting clocks and dreamlike desert scenes.',
      artist: 'Salvador Dalí',
      colors: ['#c2a265', '#4a6741', '#8b7355', '#f0e6d3'],
      style: 'melt'
    },
    {
      title: 'Girl with a Pearl Earring',
      clue: 'A Dutch master from the 1600s known for glowing light on ordinary people in quiet rooms.',
      artist: 'Johannes Vermeer',
      colors: ['#1a1a2e', '#4a6fa5', '#f5e6d3', '#2c1810'],
      style: 'portrait'
    },
    {
      title: 'Composition VIII',
      clue: 'This Russian artist believed art should sing like music — circles, lines, and bright abstract shapes.',
      artist: 'Wassily Kandinsky',
      colors: ['#e74c3c', '#3498db', '#f1c40f', '#2ecc71', '#9b59b6'],
      style: 'abstract'
    }
  ];

  let caseIndex = 0;
  let score = 0;
  let answered = false;

  caseTotalEl.textContent = String(CASES.length);

  function drawArt(c) {
    canvas.innerHTML = '';
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;

    if (c.style === 'swirl') {
      canvas.style.background = `radial-gradient(circle at 30% 40%, ${c.colors[1]} 0%, transparent 40%),
        radial-gradient(circle at 70% 30%, ${c.colors[1]}88 0%, transparent 35%),
        linear-gradient(180deg, ${c.colors[0]} 0%, ${c.colors[3]} 100%)`;
      for (let i = 0; i < 6; i++) {
        const s = document.createElement('div');
        s.className = 'art-swirl';
        s.style.cssText = `left:${10 + i * 14}%;top:${20 + (i % 3) * 18}%;border-color:${c.colors[1]};animation-delay:${i * 0.2}s`;
        canvas.appendChild(s);
      }
    } else if (c.style === 'soft') {
      canvas.style.background = `linear-gradient(160deg, ${c.colors[1]} 0%, ${c.colors[0]} 50%, ${c.colors[2]} 100%)`;
      for (let i = 0; i < 8; i++) {
        const l = document.createElement('div');
        l.className = 'art-lily';
        l.style.cssText = `left:${8 + i * 11}%;background:${c.colors[3]};opacity:${0.5 + Math.random() * 0.4}`;
        canvas.appendChild(l);
      }
    } else if (c.style === 'melt') {
      canvas.style.background = `linear-gradient(180deg, ${c.colors[3]} 0%, ${c.colors[0]} 60%, ${c.colors[2]} 100%)`;
      for (let i = 0; i < 3; i++) {
        const m = document.createElement('div');
        m.className = 'art-melt';
        m.style.cssText = `left:${20 + i * 25}%;background:${c.colors[1]}`;
        canvas.appendChild(m);
      }
    } else if (c.style === 'portrait') {
      canvas.style.background = c.colors[0];
      const face = document.createElement('div');
      face.className = 'art-portrait';
      face.style.background = `radial-gradient(circle at 50% 40%, ${c.colors[2]} 0%, ${c.colors[3]} 70%)`;
      canvas.appendChild(face);
      const ear = document.createElement('div');
      ear.className = 'art-pearl';
      canvas.appendChild(ear);
    } else {
      canvas.style.background = '#f5f0e6';
      c.colors.forEach((col, i) => {
        const shape = document.createElement('div');
        shape.className = 'art-shape';
        const size = 30 + Math.random() * 40;
        shape.style.cssText = `width:${size}px;height:${size}px;left:${10 + i * 18}%;top:${15 + (i % 2) * 35}%;background:${col};border-radius:${i % 2 ? '50%' : '4px'}`;
        canvas.appendChild(shape);
      });
    }
  }

  function getWrongOptions(correct) {
    const all = CASES.map(x => x.artist);
    return all.filter(a => a !== correct).sort(() => Math.random() - 0.5).slice(0, 3);
  }

  function loadCase() {
    answered = false;
    feedbackEl.textContent = '';
    feedbackEl.className = 'art-feedback';
    nextBtn.classList.add('hidden');
    caseNumEl.textContent = String(caseIndex + 1);

    const c = CASES[caseIndex];
    drawArt(c);
    clueEl.textContent = `"${c.clue}"`;

    const options = [c.artist, ...getWrongOptions(c.artist)].sort(() => Math.random() - 0.5);
    choicesEl.innerHTML = '';
    options.forEach(name => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'art-choice-btn';
      btn.textContent = name;
      btn.addEventListener('click', () => pickAnswer(name, c.artist, btn));
      choicesEl.appendChild(btn);
    });
  }

  function pickAnswer(picked, correct, btn) {
    if (answered) return;
    answered = true;

    choicesEl.querySelectorAll('.art-choice-btn').forEach(b => {
      b.disabled = true;
      if (b.textContent === correct) b.classList.add('art-choice-btn--correct');
      else if (b === btn) b.classList.add('art-choice-btn--wrong');
    });

    if (picked === correct) {
      score++;
      scoreEl.textContent = String(score);
      feedbackEl.textContent = `✓ Correct! That was ${correct}.`;
      feedbackEl.classList.add('art-feedback--good');
    } else {
      feedbackEl.textContent = `✗ Not quite — the artist was ${correct}.`;
      feedbackEl.classList.add('art-feedback--bad');
    }

    if (caseIndex < CASES.length - 1) {
      nextBtn.classList.remove('hidden');
    } else {
      feedbackEl.textContent += ` Case closed! Final score: ${score} / ${CASES.length}.`;
      nextBtn.textContent = 'Play Again';
      nextBtn.classList.remove('hidden');
    }
  }

  nextBtn.addEventListener('click', () => {
    if (caseIndex < CASES.length - 1) {
      caseIndex++;
      loadCase();
    } else {
      caseIndex = 0;
      score = 0;
      scoreEl.textContent = '0';
      nextBtn.textContent = 'Next Case →';
      loadCase();
    }
  });

  loadCase();
})();
