(() => {
  'use strict';
  if (new URLSearchParams(location.search).has('story')) return;
  const about = document.querySelector('#about.home-contact');
  if (!about) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mouse = matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const intro = about.querySelector('.about-opening');
  // Timecode block: IN scrambles into place → gold rule draws → OUT scrambles → "AI로." appears. Plays once.
  const pool = '0123456789:';
  function prepare(line) {
    const final = line.textContent;
    const lead = line.querySelector('em')?.textContent.length || 0;
    line.dataset.text = final;
    line.textContent = '';
    const spans = [...final].map((c, i) => {
      const span = document.createElement('span');
      span.className = 'tc-ch' + (i < lead ? ' tc-em' : '');
      span.textContent = c === ' ' ? '\u00a0' : c;
      line.append(span);
      return span;
    });
    spans.forEach(span => { span.style.minWidth = span.getBoundingClientRect().width + 'px'; });
    return spans;
  }
  function scramble(line, spans, done) {
    const final = line.dataset.text, start = performance.now() + 160;
    line.classList.add('is-scrambling');
    let timer = 0;
    const step = () => {
      const fixed = Math.max(0, Math.min(final.length, Math.floor((performance.now() - start) / 40)));
      spans.forEach((span, i) => {
        if (final[i] === ' ') return;
        const settled = i < fixed;
        span.textContent = settled ? final[i] : pool[Math.random() * pool.length | 0];
        span.classList.toggle('is-fixed', settled);
      });
      if (fixed < final.length) return false;
      clearInterval(timer);
      line.classList.remove('is-scrambling');
      done();
      return true;
    };
    if (!step()) timer = setInterval(step, 30);
  }
  if (!motion.matches && 'IntersectionObserver' in window) {
    intro.classList.add('await-reveal');
    const inLine = intro.querySelector('.about-in');
    const outLine = intro.querySelector('.about-out');
    const rule = intro.querySelector('.about-rule');
    const words = intro.querySelector('.about-words b');
    const finish = () => intro.classList.remove('await-reveal', 'tc-play', 'tc-rule', 'tc-out', 'tc-words');
    const io = new IntersectionObserver(async entries => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      await document.fonts.ready;
      const inSpans = prepare(inLine), outSpans = prepare(outLine);
      intro.classList.add('tc-play');
      intro.classList.remove('await-reveal');
      scramble(inLine, inSpans, () => {
        rule.addEventListener('animationend', () => {
          intro.classList.add('tc-out');
          scramble(outLine, outSpans, () => {
            words.addEventListener('animationend', finish, {once: true});
            intro.classList.add('tc-words');
          });
        }, {once: true});
        intro.classList.add('tc-rule');
      });
    });
    io.observe(intro);
    motion.addEventListener('change', () => {
      if (motion.matches) { io.disconnect(); finish(); }
    });
  }

  const remote = document.getElementById('qn');
  new ResizeObserver(() => {
    about.style.setProperty('--remote-height', remote.offsetHeight + 'px');
  }).observe(remote);

  const marquee = about.querySelector('.about-marquee');
  const track = marquee.firstElementChild;
  track.append(track.firstElementChild.cloneNode(true));
  marquee.classList.add('is-ready');

  const copy = about.querySelector('#copy-mail');
  const resetCopyPosition = () => { copy.style.translate = ''; };
  copy.addEventListener('pointermove', event => {
    if (motion.matches || !mouse.matches || event.pointerType === 'touch') return;
    const r = copy.getBoundingClientRect();
    const x = event.clientX - r.left - r.width/2, y = event.clientY - r.top - r.height/2;
    const fraction = Math.min(.22, 8 / (Math.hypot(x, y) || 1));
    copy.style.translate = (x*fraction) + 'px ' + (y*fraction) + 'px';
  });
  copy.addEventListener('pointerleave',resetCopyPosition);
  motion.addEventListener('change',resetCopyPosition);

  const clock = about.querySelector('.seoul-clock');
  const seoulTime = new Intl.DateTimeFormat('ko-KR',{timeZone:'Asia/Seoul',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  function updateClock() {
    const now = new Date();
    clock.dateTime = now.toISOString();
    clock.textContent = '서울 ' + seoulTime.format(now);
    clock.hidden = false;
  }
  updateClock();
  setTimeout(() => { updateClock(); setInterval(updateClock,60000); },60000 - Date.now() % 60000);

  const signature = about.querySelector('.about-signature');
  const name = signature.firstElementChild;
  function fitName() {
    const width = signature.clientWidth - 2 * parseFloat(getComputedStyle(signature).paddingLeft);
    if (name.offsetWidth) signature.style.setProperty('--name-scale', String(width / name.offsetWidth));
  }
  new ResizeObserver(fitName).observe(signature);
  document.fonts.ready.then(fitName);
})();
