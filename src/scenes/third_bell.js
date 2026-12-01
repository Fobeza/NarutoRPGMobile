// Самостоятельная кампания. После каждого решения сохраняется точная точка продолжения.
G.scenes.register('thirdBell', () => {
  const chapters = G.bellChapters, rules = G.bellDuel, key = 'wof_third_bell_31';
  const fresh = () => ({ chapter: 0, page: 0, phase: 'story', choices: [], ending: 0 });
  let state = G.storage._get(key) || fresh();
  const chapter = () => chapters[state.chapter];
  let focus = 0, time = 0, pulse = 0, last = null, hint = '';
  const images = {};
  function loadArt() {
    for (const id of new Set(['courier', 'lunge', 'parry', 'burst', ...chapters.flatMap(c => [c.bg, c.rival, c.speaker])])) {
      const img = new Image();
      img.src = 'art/bell/' + id + '.webp?v=' + BUILD.version;
      images[id] = img;
    }
  }
  function save() { G.storage._set(key, state); }
  function fight() {
    state.phase = 'battle';
    state.duel = rules.begin(chapter(), state.choices);
    last = null;
  }
  function evidence() { return state.choices.filter(value => value === 0).length; }
  function actions() {
    switch (state.phase) {
      case 'story': return ['Дальше'];
      case 'route': return ['Вверх', 'Вперёд', 'Вниз', 'Ждать'];
      case 'brief': return ['В бой'];
      case 'battle': return ['Выпад', 'Отбив', 'Разряд'];
      case 'defeat': return ['Повторить бой'];
      case 'choice': return chapter().options || (evidence() >= 2 ? ['Разбить колокол', 'Созвать свидетелей'] : ['Разбить колокол']);
      case 'reward': return ['Дальше'];
      case 'ending': return ['В главное меню', 'Пройти заново'];
    }
  }
  function body() {
    const c = chapter();
    switch (state.phase) {
      case 'story': return c.pages[state.page];
      case 'route': return (hint ? hint + ' ' : '') + 'Доберись до ворот справа. Красная нить прозвенит на следующем шаге. Тёмные камни непроходимы.';
      case 'brief': return 'Смотри на намерение врага. Замах встречай отбивом, печать срывай выпадом. Оба приёма дают чакру. Разряд за 2 чакры пробивает блок.';
      case 'battle': {
        const d = state.duel;
        return (hint || (last ? last.note + ' · урон ' + last.damage + ' / получено ' + last.received : 'Выбери приём')) +
          '. Намерение: ' + rules.tells[rules.intent(c, d)] + '.';
      }
      case 'defeat': return 'Ты падаешь на колено. Запомни порядок движений противника и попробуй снова.';
      case 'choice': return c.question + (state.chapter === 3 && evidence() < 2 ? ' Без двух свидетельств площадь не поверит обвинению.' : '');
      case 'reward': return c.rewards[state.choices[state.chapter]];
      case 'ending': return state.ending === 1 ?
        'На третий удар люди выходят на площадь. Аки передаёт свидетельства из рук в руки. Рэн впервые разжимает пальцы. Утром Сэна снимает пломбу со старого архива при всей деревне.' :
        'Бронза раскалывается. Затвор застывает на полпути. На рассвете семьи возвращаются домой. Рэн оставляет у воды список погибших. Аки читает имена вслух, пока рабочие чинят мост.';
    }
  }
  function choose(i) {
    hint = '';
    switch (state.phase) {
      case 'story':
        if (state.page + 1 < chapter().pages.length) state.page++;
        else { state.phase = 'route'; state.route = G.bellRoute.start(); }
        break;
      case 'route':
        hint = G.bellRoute.move(state.chapter, state.route, i);
        if (hint === 'exit') {
          hint = '';
          if (state.chapter === 0) state.phase = 'brief';
          else fight();
        }
        break;
      case 'brief': case 'defeat': fight(); break;
      case 'battle': {
        const result = rules.resolve(chapter(), state.duel, state.choices, i);
        if (!result) { hint = 'Нужно 2 чакры'; G.audio.sfx.error(); return; }
        last = result;
        pulse = 0.55;
        G.audio.tone([330, 490, 180][i], 0.14, i === 2 ? 'sawtooth' : 'triangle', 0.12);
        if (!state.duel.foe) state.phase = 'choice';
        else if (!state.duel.hp) state.phase = 'defeat';
        break;
      }
      case 'choice':
        if (state.chapter === 3) { state.ending = i; state.phase = 'ending'; }
        else { state.choices.push(i); state.phase = 'reward'; }
        break;
      case 'reward':
        state.chapter++; state.page = 0; state.phase = 'story'; last = null; break;
      case 'ending':
        if (i === 0) { G.scenes.pop(); return; }
        state = fresh(); last = null; break;
    }
    focus = 0; save();
  }
  function layout() {
    const {W, H} = G.screen, labels = actions(), battle = ['route','battle'].includes(state.phase);
    const row = Math.min(37, Math.max(22, Math.ceil(44 / (G.screen.scale || 2))));
    const rows = battle ? 1 : labels.length;
    const bottom = H - 5 - row * rows;
    const lines = G.font.small.wrap(body(), W - 22);
    const top = bottom - lines.length * 11 - 15;
    const cells = labels.map((label, i) => {
      const w = battle ? (W - 8) / labels.length : W - 8;
      return { label, x: 4 + (battle ? i * w : 0), y: bottom + (battle ? 0 : i * row), w, h: row };
    });
    return { top, bottom, lines, cells };
  }
  function drawActor(ctx, id, x, floor, height, offset) {
    const img = images[id];
    if (!img || !img.naturalWidth) return;
    const w = height * img.naturalWidth / img.naturalHeight;
    ctx.drawImage(img, Math.round(x - w / 2), Math.round(floor - height + offset), Math.round(w), Math.round(height));
  }
  function paint(ctx) {
    const {W,H} = G.screen, c = chapter(), g = layout(), F = G.font.small;
    const battle = state.phase === 'battle', fx = G.storage.settings.fx !== false;
    const floor = g.top - 2, high = Math.max(18, Math.min(145, (floor - 30) * 0.76, W * 0.48));
    ctx.fillStyle = '#101829'; ctx.fillRect(0, 0, W, H);
    const bg = images[c.bg];
    if (bg && bg.naturalWidth) {
      const scale = Math.max(W / bg.naturalWidth, floor / bg.naturalHeight);
      const w = bg.naturalWidth * scale, h = bg.naturalHeight * scale;
      ctx.drawImage(bg, (W - w) / 2, (floor - h) / 2, w, h);
    }
    const p = fx && pulse > 0 ? 1 - pulse / 0.55 : 0;
    const swing = Math.sin(p * Math.PI);
    const idle = fx ? Math.sin(time * 2.8) * 1.4 : 0;
    if (state.phase !== 'route') {
      const active = p > 0 && last;
      const pose = active ? ['lunge', 'parry', 'burst'][last.action] : 'courier';
      const h = active && last.action !== 1 ? high * 0.78 : high;
      drawActor(ctx, pose, W * 0.24 + swing * W * 0.14, floor, h, idle);
      const counter = active && last.received ? Math.sin(Math.max(0, p - 0.5) * 2 * Math.PI) : 0;
      drawActor(ctx, state.phase === 'story' ? c.speaker : c.rival, W * 0.76 + swing * 4 - counter * W * 0.13, floor, high, -idle);
    }
    if (state.phase === 'route') {
      const map = G.bellRoute.maps[state.chapter], r = state.route;
      const size = Math.min(42, Math.floor((floor - 30) / 3), Math.floor((W - 20) / 5));
      const left = (W - size * 5) / 2, top = (floor - size * 3 + 24) / 2;
      for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) {
        const tile = map[y][x], hot = tile === String(1 - r.beat);
        const px = left + x * size, py = top + y * size;
        ctx.fillStyle = tile === '#' ? '#131820' : hot ? '#a83d32' : '#3f5b62';
        ctx.fillRect(px + 1, py + 1, size - 2, size - 2);
        if (tile === '0' || tile === '1') {
          ctx.strokeStyle = hot ? '#ffe4ba' : '#7fbfc2';
          ctx.beginPath(); ctx.moveTo(px+3,py+size-3); ctx.lineTo(px+size-3,py+3); ctx.stroke();
        }
        if (x === 4 && y === 1) F.draw(ctx, '>', px + size/2, py + size/2-3, {align:'center',color:'#ffe298'});
      }
      drawActor(ctx,'courier',left + (r.x+.5)*size,top+(r.y+1)*size,size,0);
    }
    if (p && last) {
      ctx.save();
      const cx = W * (last.action === 1 ? 0.35 : 0.72), cy = floor - high * 0.53;
      ctx.strokeStyle = ['#ffcf91', '#abeaff', '#a8fff0'][last.action]; ctx.lineWidth = 2;
      ctx.globalAlpha = 1 - p;
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        if (last.action === 0) {
          ctx.moveTo(cx - 16 + k * 5, cy + 10 - p * 18); ctx.lineTo(cx + 11 + k * 5, cy - 14 - p * 18);
        } else ctx.arc(cx, cy, 5 + k * 4 + p * 18, last.action === 1 ? -1.4 : 0, last.action === 1 ? 1.4 : Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }
    ctx.fillStyle = 'rgba(11,19,32,.91)'; ctx.fillRect(0, 0, W, battle ? 39 : 24);
    F.draw(ctx, c.place, W - 6, 8, {align:'right', color:'#ffdf9a', maxW:W - 72});
    if (battle) {
      const d = state.duel;
      F.draw(ctx, 'ОЗ ' + d.hp + '/14   Чакра ' + d.chakra + '/3', 5, 26, {color:'#c3fff4'});
      F.draw(ctx, c.name + ' ' + d.foe, W - 5, 26, {align:'right', maxW:W * 0.44, color:'#ffbba0'});
    }
    ctx.fillStyle = '#152235'; ctx.fillRect(0, g.top, W, H - g.top);
    ctx.fillStyle = '#dcad73'; ctx.fillRect(0, g.top, W, 1);
    g.lines.forEach((s, i) => F.draw(ctx, s, 11, g.top + 8 + i * 11, {color:'#fff1d8'}));
    g.cells.forEach((cell, i) => {
      const disabled = battle && i === 2 && state.duel.chakra < 2;
      ctx.fillStyle = disabled ? '#253043' : i === focus ? '#8e442e' : '#2c4054';
      ctx.fillRect(cell.x + 1, cell.y + 1, cell.w - 2, cell.h - 2);
      F.draw(ctx, cell.label, cell.x + cell.w / 2, cell.y + cell.h / 2 - 4,
        {align:'center', color:disabled ? '#abb1bc' : '#fff1d8', maxW:cell.w - 5});
    });
  }
  return {
    name: 'thirdBell', touch: () => ({ back: true }), enter: loadArt,
    update(dt) {
      time += dt; pulse = Math.max(0, pulse - dt);
      const I = G.input, count = actions().length;
      if (I.pressed('b')) { G.scenes.pop(); return; }
      if (pulse > 0) return;
      if (I.repeat('right', dt) || I.repeat('down', dt)) focus = (focus + 1) % count;
      if (I.repeat('left', dt) || I.repeat('up', dt)) focus = (focus + count - 1) % count;
      if (I.tapNow) {
        const {x,y} = I.tapNow;
        const i = layout().cells.findIndex(c => x >= c.x && x < c.x+c.w && y >= c.y && y < c.y+c.h);
        if (i >= 0) choose(i);
      } else if (I.pressed('a')) choose(focus);
    },
    draw: paint,
  };
});
