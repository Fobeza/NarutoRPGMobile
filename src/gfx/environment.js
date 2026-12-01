// Материалы окружения. Рисуем в логических пикселях; полупиксельные детали используют холст ×2.
// Все узоры детерминированы: перерисовка чанка и загрузка сохранения не меняют фактуру.
G.environment = (() => {
  const H = G.util.hash2;
  const ink = '#493b35', edge = '#d4aa73', dark = '#674a39';
  const p = (c, x, y, col, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const rect = (c, x, y, w, h, fill, line = ink) => {
    p(c, x, y, line, w, h); p(c, x + 1, y + 1, fill, w - 2, h - 2);
  };
  const poly = (c, col, points) => {
    c.fillStyle = col; c.beginPath(); c.moveTo(...points[0]);
    for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
    c.closePath(); c.fill();
  };
  const grain = (c, x, y, w, h, seed, vertical = false) => {
    for (let i = 0; i < Math.ceil(w * h / 18); i++) {
      const u = Math.floor(H(i, seed, 61) * Math.max(1, w - 3));
      const v = Math.floor(H(seed, i, 62) * Math.max(1, h - 2));
      p(c, x + u, y + v, i % 3 ? '#966b49' : '#c69b68', vertical ? 0.5 : 2.5, vertical ? 2 : 0.5);
    }
  };
  const cup = (c, x, y, col = '#d6e4d9') => {
    p(c, x, y, '#5c655e', 4, 3); p(c, x + 0.5, y + 1, col, 3, 2);
    p(c, x + 0.5, y, '#f6efda', 3, 1); p(c, x + 1, y, '#718365', 2, 0.5);
  };
  const leaf = (c, x, y, flip = false) => {
    poly(c, '#3c6650', [[x,y+3],[x+(flip?-4:4),y],[x+(flip?-6:6),y+1],[x+(flip?-2:2),y+4]]);
    p(c, x + (flip ? -3 : 2), y + 1, '#81a66c', 2, 1);
  };

  // Палитра интерьерных пропов: тёплое дерево, рисовая бумага, железо. Контур — тёмный тёплый,
  // как у нарисованных уличных спрайтов, поэтому комната и улица выглядят одним набором.
  const W0 = '#3a2c24', W1 = '#6a4426', W2 = '#8a5c34', W3 = '#b07f46', W4 = '#d0a068';
  const PAPER = '#efe4c8', PAPER_L = '#fdf6e2', PAPER_D = '#cbb894';
  const IRON = '#4e4e58', IRON_L = '#8a8a96';

  function floor(c, x, y, tx = 0, ty = 0, dusty = false) {
    const base = dusty ? ['#82715d','#8a7861','#7d6d5a'] : ['#b98e60','#c29a6b','#b58b5e','#c09a70'];
    for (let row = 0; row < 2; row++) {
      const gy = ty * 2 + row, k = H(Math.floor(tx / 3), gy, 24);
      p(c, x, y + row * 8, base[Math.floor(k * base.length)], 16, 8);
      p(c, x, y + row * 8, dusty ? '#9a8972' : '#ddba86', 16, 0.5);
      p(c, x, y + row * 8 + 7.5, dusty ? '#655748' : '#94704f', 16, 0.5);
      // Стык доски через три тайла, в соседних рядах со смещением.
      const joint = ((tx + gy) % 3 + 3) % 3;
      if (!joint) {
        p(c, x, y + row * 8, dusty ? '#63594d' : '#8a684d', 0.5, 8);
        p(c, x + 1, y + row * 8 + 1, '#736047', 0.5, 0.5);
        p(c, x + 1, y + row * 8 + 6, '#736047', 0.5, 0.5);
      }
      for (let i = 0; i < 3; i++) {
        const u = H(tx * 3 + i, gy, 25) * 11, v = 1.5 + H(i, gy + tx, 26) * 4;
        p(c, x + u, y + row * 8 + v, dusty ? '#7a6a57' : '#ac8158', 3 + i, 0.5);
      }
      if (k > 0.83) { p(c, x + 8, y + row * 8 + 3, '#9c7854', 3, 1); p(c, x + 9, y + row * 8 + 3, '#c49a6b', 1, 0.5); }
    }
  }

  function tatami(c, x, y, tx = 1, ty = 2) {
    const u = ((tx - 1) % 2 + 2) % 2 * 16, v = ((ty - 2) % 2 + 2) % 2 * 16;
    const vertical = ((Math.floor((tx - 1) / 2) + Math.floor((ty - 2) / 2)) & 1) !== 0;
    p(c, x, y, vertical ? '#bdba8c' : '#c9c497', 16, 16);
    for (let i = 0; i < 16; i++) {
      if (vertical) p(c, x + i, y, i % 2 ? '#c5c297' : '#b5b386', 0.5, 16);
      else p(c, x, y + i, i % 2 ? '#d2cda2' : '#bdb88b', 16, 0.5);
    }
    // Узкая тканевая окантовка обрамляет целый мат 32×16, а не каждую клетку.
    const seam = (pos, verticalLine) => {
      p(c, x + (verticalLine ? pos : 0), y + (verticalLine ? 0 : pos), '#657566', verticalLine ? 1 : 16, verticalLine ? 16 : 1);
      for (let i = 1; i < 16; i += 3) p(c, x + (verticalLine ? pos + 0.5 : i), y + (verticalLine ? i : pos + 0.5), '#a2ad86', 0.5, 0.5);
    };
    if (vertical) { seam(0, true); if (!v) seam(0, false); if (v === 16) seam(15, false); }
    else { seam(0, false); if (!u) seam(0, true); if (u === 16) seam(15, true); }
  }

  function stone(c, x, y, seed = 0, road = false) {
    p(c, x, y, road ? '#8b8d83' : '#a3a292', 16, 16);
    const colors = road ? ['#b7b8a7','#c2c2af','#b0b3a4','#c8c7b5'] : ['#d0cbb7','#d8d1bb','#c8c4b1'];
    const rh = road ? 8 : 8;
    for (let r = 0; r < 2; r++) for (let k = -1; k < 3; k++) {
      const a = k * 12 + (r ? 6 : 0), l = Math.max(0, a), rr = Math.min(16, a + 11);
      if (rr <= l) continue;
      const col = colors[Math.floor(H(k + seed, r, 97) * colors.length)];
      p(c, x + l, y + r * rh, col, rr - l, 7.5);
      p(c, x + l, y + r * rh, '#e0ddc9', rr - l, 0.5);
      if (a >= 0) p(c, x + l, y + r * rh + 0.5, '#d3d2bc', 0.5, 6);
      p(c, x + l, y + r * rh + 7, '#a6a998', rr - l, 0.5);
      if (rr - l > 5) p(c, x + l + 2, y + r * rh + 3, '#bbbdab', 2, 0.5);
    }
  }

  function wall(c, map, tx, ty, x, y) {
    const ID = G.tiles.ID, kind = map.info && map.info.kind || '';
    const cool = ['hospital','onsen','pharmacy'].includes(kind);
    const uchiha = kind === 'sasuke_home' || kind === 'uchiha_hall' || kind === 'abandoned';
    const timber = cool ? '#69847b' : uchiha ? '#575263' : '#785540';
    p(c, x, y, cool ? '#e0e6d9' : uchiha ? '#d8d5ca' : '#e8dec4', 16, 16);
    // Мелкая фактура штукатурки без вертикальной сетки на каждом тайле.
    for (let i = 0; i < 5; i++) p(c, x + H(tx + i, ty, 32) * 15, y + H(i, tx + ty, 33) * 15, cool ? '#cfd9ce' : '#d9ccb1', 0.5, 0.5);
    if (map.get(tx, ty - 1) !== ID.IWALL) {
      p(c, x, y, '#473e37', 16, 3); p(c, x, y + 0.5, timber, 16, 1.5);
      p(c, x, y + 3, '#b89d73', 16, 0.5); p(c, x, y + 3.5, '#cec0a2', 16, 1);
    } else {
      p(c, x, y + 10, timber, 16, 6); p(c, x, y + 10, cool ? '#94a99a' : '#b48c61', 16, 1);
      p(c, x, y + 11.5, uchiha ? '#68606e' : cool ? '#7f998b' : '#906b4c', 16, 3);
      p(c, x, y + 15, '#493f38', 16, 1);
      if (tx % 3 === 0) p(c, x + 1, y + 12, '#665441', 0.5, 2);
    }
    if (tx === 0 || tx === map.w - 1 || (tx > 0 && tx % 4 === 0)) {
      p(c, x + (tx === map.w - 1 ? 13 : 0), y, timber, 3, 16);
      p(c, x + (tx === map.w - 1 ? 13.5 : 0.5), y, cool ? '#a5b5a0' : '#af8960', 0.5, 16);
    }
  }

  // Декор Конохи: светлые верхние плоскости, цветная лицевая сторона и холодная тень под кромкой.
  const oak = ['#38282b', '#79513d', '#a7734b', '#d2a267', '#ecc688'];
  const lacquer = ['#382430', '#743b3e', '#985049', '#bd6b55', '#df9870'];
  const jade = ['#293238', '#43575b', '#678079', '#8ba497', '#bfd1ae'];
  const glaze = ['#29303e', '#42526a', '#63798c', '#8ea3ad', '#d5ddd1'];
  const shadow = (c, x, y, w) => p(c, x, y, 'rgba(25,18,28,0.22)', w, 1);
  function planks(c, x, y, w, h, colors) {
    p(c, x, y, colors[0], w, h);
    p(c, x + 1, y + 1, colors[3], w - 2, h - 2);
    p(c, x + 1, y + 1, colors[4], w - 2, 0.5);
    for (let row = y + 3; row < y + h - 1; row += 2.5) {
      p(c, x + 1, row, colors[2], w - 2, 0.5);
      const knot = x + 2 + Math.floor(H(x + w, row, 31) * (w - 5));
      p(c, knot, row + 0.5, colors[4], 2, 0.5);
    }
  }
  function board(c, x, y, w, depth, colors = oak) {
    planks(c, x + 1, y, w - 2, depth, colors);
    p(c, x, y + depth - 1, colors[0], w, 3.5);
    p(c, x + 1, y + depth - 0.5, colors[2], w - 2, 1.5);
    p(c, x + 1, y + depth - 0.5, colors[4], w - 2, 0.5);
  }
  function legs(c, left, right, y, h, colors = oak) {
    for (const x of [left, right]) {
      p(c, x, y, colors[0], 3, h);
      p(c, x + 0.5, y, colors[2], 1, h - 0.5);
    }
  }
  function pot(c, x, y, w, h, colors) {
    poly(c, colors[0], [[x, y], [x+w, y], [x+w-1, y+h-1], [x+w-3, y+h], [x+3, y+h], [x+1, y+h-1]]);
    p(c, x + 2, y + 1, colors[2], w - 4, h - 2);
    p(c, x + 2, y + 1, colors[3], 1, h - 3);
    p(c, x + 2, y + h - 3, colors[4], w - 4, 0.5);
    p(c, x, y, colors[4], w, 0.5);
    p(c, x + 1, y + 0.5, colors[0], w - 2, 0.5);
  }
  function sprig(c, x, y, dx, dy) {
    poly(c, '#314c40', [[x,y], [x+dx*0.55,y+dy], [x+dx,y+dy], [x+dx*0.65,y+dy*0.5]]);
    p(c, x + dx * 0.62, y + dy * 0.7, '#789d69', 1, 0.5);
  }
  function blossom(c, x, y, petal) {
    p(c, x-1, y, petal, 3, 1); p(c, x, y-1, petal, 1, 3);
    p(c, x, y, '#ffe4a0', 1, 1);
  }
  function bedding(c, colors, raised) {
    shadow(c, 1, 29, 16);
    if (raised) legs(c, 2, 13, 26, 3, jade);
    const bottom = raised ? 27 : 29;
    rect(c, 0, 0, 18, bottom, colors[1], colors[0]);
    rect(c, 1, 1, 16, 10, '#cfbea3', colors[0]);
    rect(c, 3, 2, 12, 6, '#f0dcbf', '#9c887d');
    p(c, 4, 3, '#fff0d4', 9, 1);
    p(c, 1, 9, colors[3], 16, bottom - 11);
    p(c, 2, 11, colors[2], 14, bottom - 14);
    p(c, 14, 11, colors[1], 2, bottom - 13);
    for (let y = 13; y < bottom - 3; y += 4) {
      p(c, 2, y, colors[3], 12, 0.5);
      for (let x = 4; x < 14; x += 4) p(c, x + y % 3, y + 1.5, colors[4], 0.5, 1);
    }
    p(c, 1, bottom - 3, colors[3], 15, 1);
    p(c, 2, bottom - 2, colors[4], 13, 0.5);
  }

  const props = {};
  props.barrel = (c) => {
    poly(c, ink, [[3,0],[9,0],[11,3],[12,12],[10,16],[2,16],[0,12],[1,3]]);
    p(c,2,3,'#a67d50',8,11); p(c,2,4,'#c29b62',2,9); p(c,8,3,'#795740',2,11);
    for(let x=4;x<10;x+=2)p(c,x,3,'#8c6747',0.5,11);
    for(const y of [4,11]){p(c,1,y,'#5c6662',10,2);p(c,2,y,'#a2aaa0',8,0.5);p(c,3,y+1,'#d2c6a0',0.5,0.5);}
    p(c,2,1,'#d1b17a',8,2);p(c,3,1,'#9c794f',6,0.5);p(c,6,1,'#775b42',0.5,2);
  };
  props.crate = (c) => {
    rect(c,0,0,14,14,'#a37e54');p(c,1,1,'#d6b77d',12,2);p(c,11,3,'#816344',2,10);
    for(const y of [5,9])p(c,1,y,'#7f6046',11,0.5);
    grain(c,2,3,9,9,15);
    poly(c,'#d0aa70',[[1,3],[3,3],[12,11],[12,13],[10,13],[1,5]]);
    p(c,1,12,'#d6b77d',12,1);for(const [x,y] of [[2,2],[11,2],[2,11],[11,11]])p(c,x,y,'#5b594b',0.5,0.5);
  };
  props.bench = (c) => {
    for(const x of [2,22]){p(c,x,5,'#4d554d',2,7);p(c,x-1,10,'#6a7062',4,1);}
    rect(c,1,0,24,4,'#aa7c50');p(c,2,0,edge,22,0.5);p(c,2,2,'#74533e',22,0.5);
    rect(c,0,4,26,4,'#b38958');p(c,1,4,'#dec18a',24,1);p(c,1,6,'#7c5c43',24,0.5);grain(c,2,5,21,2,4);
    for(const x of [3,22])p(c,x,1,'#d3bf8b',0.5,1);
  };
  props.fence = (c) => {
    for(const y of [4,9]){p(c,0,y,'#6f563e',16,3);p(c,0,y,'#b89a65',16,1);}
    for(const x of [2,11]){p(c,x,1,'#72583e',3,13);p(c,x,1,'#c7aa76',1,12);p(c,x+1,5,'#494c42',0.5,0.5);p(c,x+1,10,'#494c42',0.5,0.5);}
  };
  props.clanwall = (c) => {
    p(c, 0, 6, '#a18e76', 16, 14);
    p(c, 0, 7, '#dfd1af', 16, 9);
    p(c, 0, 8, '#ebddbd', 16, 0.5);
    for (const [x, y, w] of [[1,10,3],[8,11,4],[12,14,2],[5,15,2]]) p(c, x, y, '#c2b695', w, 0.5);
    p(c, 0, 16, '#6d7974', 16, 4);
    for (const x of [1,6,12]) p(c, x, 17, '#9ca08a', 3, 0.5);
    p(c, 0, 1, '#34464b', 16, 5);
    for (let x = 0; x < 16; x += 4) {
      p(c, x, 1, '#657d7d', 3, 3);
      p(c, x + 0.5, 1.5, '#98a99c', 1.5, 0.5);
      p(c, x + 1, 4, '#466367', 2, 1);
    }
  };
  props.lamp = (c) => {
    p(c,5,10,'#4a5045',2,18);p(c,5,11,'#89917a',0.5,16);p(c,3,28,'#535749',6,2);p(c,4,27,'#78806a',4,1);
    rect(c,2,2,8,9,'#e4bd78');p(c,3,3,'#fff0bc',4,6);p(c,7,3,'#d9a65e',2,6);
    for(const y of [4,7])p(c,3,y,'#c2a470',6,0.5);
    p(c,5,2,'#b89560',0.5,8);poly(c,'#43534b',[[1,2],[4,0],[8,0],[11,2]]);p(c,3,1,'#93a08a',6,0.5);p(c,4,10,'#414a41',4,1);
  };
  props.stonelamp = (c) => {
    p(c,2,20,'#747e76',10,2);p(c,3,19,'#adb2a0',8,1);p(c,5,12,'#9ba38e',4,7);p(c,5,12,'#c7c9b1',1,7);
    rect(c,3,7,8,6,'#8b9987','#687669');p(c,5,8,'#fff0ae',4,3);p(c,8,8,'#c5a260',1,3);
    poly(c,'#718173',[[0,6],[3,4],[5,1],[9,1],[11,4],[14,6]]);p(c,3,4,'#c1c5a9',8,0.5);p(c,6,0,'#9ea98f',2,2);
    p(c,2,20,'#6d8859',3,1);p(c,8,18,'#7a9562',2,1);
  };
  props.well = (c) => {
    rect(c,1,12,16,10,'#909c94');p(c,2,12,'#d1cdb3',14,2);p(c,3,13,'#3e676b',12,3);p(c,4,13,'#88afa0',9,0.5);
    for(const y of [17,20]){p(c,2,y,'#647d77',14,0.5);p(c,y===17?6:10,y-2,'#647d77',0.5,2);}
    for(const x of [2,14]){p(c,x,3,dark,2,12);p(c,x,4,edge,0.5,8);}
    poly(c,'#743f34',[[0,3],[5,0],[13,0],[18,3],[18,4],[0,4]]);p(c,2,2,'#bb7050',14,0.5);
    p(c,8,3,'#dfc998',0.5,7);rect(c,6,9,5,4,'#aa885c');p(c,7,10,'#d1b485',3,0.5);
  };
  props.stall = (c) => {
    shadow(c, 2, 27, 28);
    legs(c, 2, 27, 4, 23);
    rect(c, 4, 10, 24, 11, '#605144', oak[0]);
    for (const [x, y, col] of [[6,13,'#c38b50'],[13,14,'#839365'],[20,12,'#ba6b58']]) {
      rect(c, x, y, 6, 6, col, oak[0]);
      p(c, x + 1, y + 1, '#e0b67c', 4, 0.5);
      p(c, x + 2, y + 3, '#efe2b7', 2, 1);
    }
    board(c, 0, 18, 32, 4);
    rect(c, 4, 24, 24, 3, oak[1], oak[0]);
    for (let x = 0; x < 32; x += 4) {
      const col = [jade, glaze][(x / 4) % 2];
      p(c, x, 1, col[0], 4, 9);
      p(c, x + 0.5, 2, col[3], 3.5, 5);
      p(c, x + 0.5, 7, col[2], 3, 2);
      p(c, x + 1, 9, col[4], 2, 0.5);
    }
    p(c, 2, 0, oak[0], 28, 1);
  };
  props.flowerbox = (c) => {
    shadow(c, 1, 9, 14);
    rect(c, 0, 4, 16, 5, jade[2], jade[0]);
    p(c, 1, 4, jade[4], 14, 0.5);
    p(c, 1, 5, '#53463a', 14, 1);
    for (const [x, y, col] of [[3,2,'#d39484'],[7,1,'#e1c381'],[12,3,'#c489ab']]) {
      sprig(c, x, 6, 2, -3);
      blossom(c, x, y, col);
    }
    p(c, 1, 7, jade[3], 14, 0.5);
    p(c, 2, 8, jade[1], 12, 0.5);
  };

  props.futon = (c) => {
    bedding(c, lacquer, false);
  };
  const tabletop = (c,x,y,w,h) => {
    rect(c,x,y,w,h,'#98704d');p(c,x+1,y+1,'#c8a570',w-2,h-3);p(c,x+1,y+1,'#e2c28a',w-2,0.5);
    p(c,x+1,y+h-2,'#684c3b',w-2,1);grain(c,x+2,y+2,w-4,h-5,12);
  };
  props.table = (c) => {
    shadow(c, 2, 21, 28);
    legs(c, 3, 26, 16, 5);
    board(c, 0, 5, 32, 11);
    p(c, 4, 8, '#a96555', 24, 4);
    p(c, 4, 8, '#e2a479', 24, 0.5);
    pot(c, 12, 7, 8, 5, jade);
    p(c, 14, 6, jade[4], 4, 1);
    p(c, 20, 7, jade[0], 2, 1);
    cup(c, 6, 8); cup(c, 23, 8);
  };
  props.desk = (c) => {
    shadow(c, 2, 17, 22);
    legs(c, 2, 21, 13, 4);
    board(c, 0, 3, 26, 9, lacquer);
    poly(c, '#f0dec1', [[4,5],[9,4],[12,5],[17,4],[17,9],[12,10],[9,9],[4,10]]);
    p(c, 11.5, 5, '#9f8c87', 0.5, 4);
    for (const x of [5,13]) for (const y of [6,7.5]) p(c, x, y, '#b39b89', 2.5, 0.5);
    p(c, 8, 9, '#a85c55', 1, 2);
    pot(c, 19, 5, 5, 4, glaze);
    p(c, 21, 2, oak[3], 0.5, 4);
  };
  props.shelf = (c) => {
    shadow(c, 0, 27, 16);
    rect(c, 0, 0, 16, 27, oak[0]);
    p(c, 1, 1, oak[3], 14, 0.5);
    for (let shelf = 0; shelf < 3; shelf++) {
      const y = 8 + shelf * 8;
      p(c, 1, y, oak[2], 14, 1.5);
      p(c, 1, y, oak[4], 14, 0.5);
      for (let book = 0; book < 4; book++) {
        const color = [jade, lacquer, oak, glaze][(book + shelf) % 4];
        const h = 3 + (book * 3 + shelf) % 4, x = 2 + book * 3;
        p(c, x, y - h, color[2], 2, h);
        p(c, x, y - h, color[4], 2, 0.5);
        p(c, x, y - 1.5, color[3], 2, 0.5);
      }
    }
    p(c, 0, 26, oak[2], 16, 1);
  };
  props.kitchen = (c) => {
    shadow(c, 0, 27, 32);
    legs(c, 2, 27, 24, 3, jade);
    rect(c, 1, 10, 30, 15, jade[1], jade[0]);
    for (const x of [3,17]) {
      rect(c, x, 13, 12, 9, jade[2], jade[0]);
      p(c, x+1, 14, jade[3], 10, 0.5);
      p(c, x+7, 17, '#d4af7d', 3, 1);
    }
    board(c, 0, 7, 32, 4, jade);
    rect(c, 3, 5, 11, 4, glaze[1], glaze[0]);
    pot(c, 5, 2, 8, 5, glaze);
    p(c, 7, 1, glaze[4], 3, 1);
    p(c, 6, 7, '#e99459', 6, 0.5);
    p(c, 18, 6, oak[3], 10, 2);
    p(c, 20, 5, '#dae0d3', 5, 1);
    p(c, 25, 5, oak[1], 3, 1);
  };
  props.chest = (c) => {
    shadow(c, 0, 13, 16);
    planks(c, 0, 3, 16, 10, lacquer);
    board(c, 0, 0, 16, 3, lacquer);
    for (const x of [2,12]) {
      p(c, x, 1, glaze[0], 2, 11);
      p(c, x + 0.5, 2, glaze[3], 0.5, 8);
      p(c, x + 0.5, 9, glaze[4], 1, 1);
    }
    rect(c, 6, 5, 4, 5, '#cfaa69', oak[0]);
    p(c, 7.5, 6, oak[0], 0.5, 2);
  };
  props.counter = (c) => {
    p(c, 0, 5, oak[0], 16, 14);
    p(c, 0, 7, jade[1], 16, 10);
    for (const x of [1,9]) {
      rect(c, x, 8, 6, 8, jade[2], jade[0]);
      p(c, x + 1, 9, jade[3], 4, 0.5);
      p(c, x + 2, 12, jade[3], 2, 0.5);
    }
    p(c, 0, 2, oak[0], 16, 5);
    p(c, 0, 3, oak[4], 16, 1);
    p(c, 0, 4, oak[3], 16, 1);
    p(c, 0, 5, oak[2], 16, 1);
  };
  props.window = (c) => {
    rect(c, 0, 0, 16, 11, jade[2], jade[0]);
    rect(c, 2, 2, 12, 7, '#b4cabb', jade[0]);
    p(c, 3, 3, '#dbe5cc', 10, 1);
    poly(c, '#729587', [[3,7],[6,5],[9,7],[12,5],[13,7],[13,8],[3,8]]);
    p(c, 7.5, 2, jade[1], 1, 7);
    p(c, 3, 5, jade[1], 10, 0.5);
    p(c, 0, 10, jade[0], 16, 2);
    p(c, 1, 10, jade[4], 14, 0.5);
  };
  props.plant = (c) => {
    shadow(c, 2, 21, 10);
    p(c, 6.5, 3, '#4e7051', 1, 13);
    for (const [y, dx, dy] of [[6,-5,-3],[8,5,-4],[11,-6,-2],[13,5,-2],[14,-3,-2]]) sprig(c, 7, y, dx, dy);
    pot(c, 2, 13, 10, 8, jade);
  };
  props.flowerpot = (c) => {
    shadow(c, 1, 15, 10);
    p(c, 5.5, 3, '#4e7051', 1, 8);
    sprig(c, 6, 9, -4, -4); sprig(c, 6, 8, 4, -3);
    blossom(c, 6, 2, '#c78d9e');
    blossom(c, 3, 5, '#ddaa8d');
    blossom(c, 9, 4, '#bd82a6');
    pot(c, 1, 9, 10, 6, lacquer);
  };
  props.tansu = (c) => {
    shadow(c, 0, 29, 20);
    legs(c, 1, 16, 26, 3);
    rect(c, 0, 0, 20, 28, lacquer[1], lacquer[0]);
    p(c, 1, 1, lacquer[4], 18, 0.5);
    for (let i = 0; i < 4; i++) {
      const y = 3 + i * 6;
      planks(c, 2, y, 16, 5, lacquer);
      p(c, 7, y+1, glaze[0], 6, 2);
      p(c, 8, y+1.5, '#e2b875', 4, 0.5);
      p(c, 8.5, y+2.5, '#b98b5f', 3, 0.5);
    }
  };
  props.wardrobe = (c) => {
    shadow(c, 0, 31, 20);
    legs(c, 1, 16, 28, 3);
    rect(c, 0, 1, 20, 28, oak[1], oak[0]);
    p(c, 0, 0, oak[0], 20, 3);
    p(c, 1, 1, oak[4], 18, 0.5);
    for (const x of [2,10]) {
      rect(c, x, 4, 8, 22, jade[1], oak[0]);
      rect(c, x+1, 5, 6, 19, jade[3], jade[2]);
      p(c, x+2, 6, jade[4], 4, 0.5);
      for (let y=9; y<23; y+=3) p(c, x+2, y, jade[2], 4, 0.5);
    }
    for (const x of [7,11]) {
      p(c, x, 13, oak[0], 2, 4);
      p(c, x+0.5, 14, '#e1be73', 1, 2);
    }
  };
  props.andon = (c) => {
    shadow(c, 1, 21, 10);
    rect(c, 1, 17, 10, 4, lacquer[2], lacquer[0]);
    rect(c, 2, 2, 8, 16, '#f2ce86', lacquer[0]);
    p(c, 3, 4, '#fff2b7', 5, 9);
    p(c, 8, 4, '#d09c64', 1, 12);
    for (const y of [5,10,14]) p(c, 2, y, '#be855b', 8, 0.5);
    p(c, 5, 4, '#dda874', 0.5, 12);
    p(c, 1, 1, lacquer[0], 10, 3);
    p(c, 2, 1, lacquer[3], 8, 0.5);
  };
  props.screen = (c) => {
    shadow(c, 0, 24, 24);
    for (let i=0; i<4; i++) {
      const x = i * 6, top = i % 2;
      rect(c, x, top, 6, 23, i % 2 ? '#c8b58c' : '#eadbbb', lacquer[0]);
      p(c, x+1, top+1, lacquer[3], 4, 0.5);
      p(c, x+1, top+19, '#a5886d', 4, 0.5);
      p(c, x+1, top+22, lacquer[1], 1, 3);
      sprig(c, x+2, 18-i*2, 2, -4);
      blossom(c, x+3, 13-i*2, '#b88183');
    }
  };
  props.rack = (c) => {
    for(const x of [1,23]){p(c,x,2,dark,2,24);p(c,x,3,'#c2a273',0.5,21);}
    for(const y of [2,14]){p(c,1,y,'#74593f',24,2);p(c,2,y,'#c3a674',22,0.5);}
    for(let i=0;i<4;i++){
      const x=6+i*4;poly(c,'#94a9a2',[[x,4],[x+1,5],[x+1,12],[x-0.5,11]]);p(c,x,5,'#e3e5ca',0.5,5);
      p(c,x-1,12,'#4b5a52',3,1);p(c,x,13,'#b09868',0.5,2);
    }
    for(let i=0;i<3;i++){
      const x=7+i*5;poly(c,'#91a49b',[[x,17],[x+1,19],[x+3,20],[x+1,21],[x,23],[x-1,21],[x-3,20],[x-1,19]]);p(c,x,20,'#46534e',0.5,0.5);
    }
  };
  props.bed = (c) => {
    bedding(c, jade, true);
  };
  props.stool = (c) => {
    shadow(c, 1, 9, 8);
    legs(c, 1, 6, 4, 5, lacquer);
    p(c, 2, 7, lacquer[1], 6, 1);
    board(c, 0, 0, 10, 3, lacquer);
  };
  props.sign = (c) => {
    p(c,7,8,dark,2,10);p(c,7,10,'#b19465',0.5,7);rect(c,1,1,14,9,'#be9e6b',dark);p(c,2,2,'#e0c697',12,0.5);
    p(c,3,4,'#8e6b4c',7,0.5);p(c,3,6,'#8e6b4c',5,0.5);poly(c,'#667956',[[10,4],[12,5],[10,7]]);
    p(c,2,2,'#697360',0.5,0.5);p(c,13,8,'#697360',0.5,0.5);
  };
  props.planter = (c) => {
    rect(c,2,22,16,8,'#a6ac97','#6f8174');p(c,3,23,'#d7d6b8',14,1);p(c,4,23,'#5f674c',12,1);p(c,3,25,'#c6c8ac',2,3);
    p(c,9,12,'#705b3f',2,11);p(c,9,13,'#ba9a63',0.5,9);
    const clusters=[[9,8,6],[5,11,4],[14,11,4],[7,4,3],[13,5,4]];
    for(let i=0;i<clusters.length;i++){
      const [x,y,r]=clusters[i];G.shade.ball(c,x,y,r,r*0.8,['#365c46','#52794f','#7c9c60','#a7b77b'],{noise:0.35,seed:53+i});
    }
  };
  props.lowtable = (c) => {
    shadow(c, 1, 15, 26);
    legs(c, 2, 23, 11, 4, jade);
    board(c, 0, 4, 28, 7, jade);
    p(c, 4, 6, '#b18262', 20, 2);
    pot(c, 11, 3, 7, 5, lacquer);
    p(c, 13, 2, lacquer[4], 3, 1);
    cup(c, 5, 5); cup(c, 20, 5);
  };
  props.cups = (c) => {
    shadow(c, 0, 7, 16);
    rect(c, 0, 3, 16, 4, lacquer[2], lacquer[0]);
    p(c, 1, 3, lacquer[4], 14, 0.5);
    for (const x of [1,6,11]) cup(c, x, 2, '#a8b7b3');
  };
  props.vase = (c) => {
    shadow(c, 1, 17, 8);
    p(c, 4.5, 2, '#68805a', 0.5, 7);
    sprig(c, 5, 8, -3, -4); sprig(c, 5, 7, 3, -4);
    blossom(c, 5, 1, '#c88a9e'); blossom(c, 2, 4, '#e2b295');
    pot(c, 1, 9, 8, 8, glaze);
    p(c, 3, 7, glaze[1], 4, 3);
    p(c, 3, 7, glaze[4], 4, 0.5);
  };
  props.hibachi = (c) => {
    shadow(c, 0, 13, 16);
    pot(c, 0, 5, 16, 8, glaze);
    rect(c, 1, 3, 14, 5, '#563831', glaze[0]);
    p(c, 2, 3, glaze[4], 12, 0.5);
    for(const [x,y] of [[4,5],[8,6],[10,5]]) {
      p(c, x, y, '#d06343', 2, 1);
      p(c, x+0.5, y, '#f4ab60', 1, 0.5);
    }
    p(c, 4, 10, glaze[4], 8, 0.5);
  };
  props.bookpile = (c) => {
    shadow(c, 0, 9, 12);
    for (const [x,y,w,col] of [[0,6,12,jade],[2,3,9,lacquer],[1,0,9,glaze]]) {
      p(c, x, y, col[0], w, 3);
      p(c, x+1, y, col[3], w-1, 1);
      p(c, x+2, y+1, '#e0cba3', w-2, 1);
      p(c, x+2, y+1.5, '#bda68b', w-2, 0.5);
    }
    p(c, 7, 1.5, '#bf705e', 0.5, 2);
  };
  props.bonsai = (c) => {
    shadow(c, 2, 17, 10);
    poly(c, oak[1], [[6,14],[7,10],[4,7],[5,6],[9,9],[8,14]]);
    p(c, 7.5, 10, oak[3], 0.5, 3);
    for (const [x,y,w] of [[1,6,6],[4,2,7],[8,7,5]]) {
      p(c, x, y+1, '#365549', w, 3);
      p(c, x+1, y, '#65895c', w-2, 3);
      p(c, x+1, y, '#94a96c', w-3, 0.5);
    }
    pot(c, 2, 13, 10, 4, glaze);
  };
  const cushion = (c, blue) => {
    rect(c,1,1,12,6,blue?'#668780':'#a4675a',blue?'#475f5b':'#704d43');
    p(c,2,2,blue?'#a0b7a2':'#d6a37c',10,0.5);p(c,3,5,blue?'#567770':'#8f574b',8,0.5);
    p(c,6,3,'#d9c99c',2,1);p(c,6.5,2.5,'#d9c99c',1,2);
  };
  props.cushion = (c) => { cushion(c,false); };
  props.cushion_b = (c) => { cushion(c,true); };
  const smallRug = (c, blue) => {
    p(c,0,0,blue?'#455e58':'#684d40',32,20);p(c,1,1,blue?'#7a9888':'#ac7960',30,18);
    p(c,3,3,'#d0b986',26,14);p(c,4,4,blue?'#5f8074':'#925d4d',24,12);
    for(let x=6;x<27;x+=6){poly(c,'#c8b789',[[x,10],[x+2,7],[x+4,10],[x+2,13]]);p(c,x+1.5,9,'#eddbab',1,1);}
    for(let x=1;x<31;x+=2){p(c,x,0,'#cfc29a',0.5,1);p(c,x,19,'#cfc29a',0.5,1);}
  };
  props.rug_red = (c) => { smallRug(c,false); };
  props.rug_blue = (c) => { smallRug(c,true); };
  props.swing = (c) => {
    shadow(c, 1, 29, 30);
    legs(c, 2, 27, 4, 25);
    for (const x of [3,28]) {
      p(c, x, 8, lacquer[2], 2, 8);
      p(c, x, 8, lacquer[4], 0.5, 6);
    }
    board(c, 0, 0, 32, 3);
    for (const x of [10,21]) {
      p(c, x, 4, oak[0], 1.5, 16);
      p(c, x, 4, '#dfc6a2', 0.5, 16);
      p(c, x - 0.5, 4, glaze[2], 2, 2);
    }
    board(c, 7, 18, 18, 3, lacquer);
  };
  props.post = (c) => {
    shadow(c, 1, 23, 10);
    poly(c, oak[0], [[2,3],[4,1],[9,1],[10,3],[10,22],[8,23],[2,22]]);
    p(c, 3, 3, oak[2], 6, 18);
    p(c, 3, 4, oak[3], 1.5, 16);
    p(c, 4, 1, oak[4], 4, 1);
    for (const y of [8,17]) {
      p(c, 2, y, '#6d5645', 8, 3);
      p(c, 2, y, '#ddc092', 8, 0.5);
      p(c, 2.5, y+1.5, '#ab8d69', 7, 0.5);
    }
    for (const [x,y] of [[4,5],[6,12],[5,14],[7,20]]) p(c, x, y, oak[0], 2, 0.5);
  };
  props.target = (c) => {
    shadow(c, 1, 21, 14);
    legs(c, 3, 10, 15, 6);
    p(c, 7, 9, oak[0], 2, 11);
    G.shade.ball(c, 8, 7, 7, 6, ['#503b39','#88624d','#c49765','#e6c48a']);
    G.shade.ball(c, 8, 6.5, 5, 4.5, ['#77514d','#b28e74','#ead5aa','#fff0c9']);
    G.shade.ball(c, 8, 6.5, 2.5, 2.5, ['#623c49','#a15653','#c47765']);
    p(c, 7.5, 6, '#ead3ad', 1, 1);
    for (const [x,y] of [[2,5],[4,10],[11,10],[13,5]]) p(c, x, y, oak[1], 0.5, 1);
  };
  props.dummy = (c) => {
    shadow(c, 2, 23, 10);
    p(c, 6, 4, oak[0], 3, 19);
    p(c, 6, 4, oak[3], 1, 18);
    p(c, 0, 8, oak[0], 14, 3);
    p(c, 1, 8.5, oak[3], 12, 0.5);
    G.shade.ball(c, 7, 14, 5, 6, ['#5d4542','#998063','#c5a475','#ebd29c']);
    G.shade.ball(c, 7, 5, 3, 3, ['#684d41','#ba9868','#e9ca90']);
    for (const y of [4,11,16]) {
      p(c, 4, y, lacquer[1], 6, 1);
      p(c, 4, y, lacquer[3], 4, 0.5);
    }
    for (const [x,y] of [[4,13],[8,14],[6,18]]) p(c, x, y, '#8a6c58', 1.5, 0.5);
  };
  props.redlantern = (c) => {
    shadow(c, 1, 25, 8);
    rect(c, 3, 9, 4, 16, oak[2], oak[0]);
    p(c, 4, 10, oak[3], 1, 14);
    p(c, 2, 23, jade[1], 6, 2);
    G.shade.ball(c, 5, 5.5, 4.5, 4.5, ['#642f3c','#ab4943','#d36a50','#f4ac74']);
    p(c, 2, 3, '#d58a61', 6, 0.5); p(c, 2, 7, '#aa5249', 6, 0.5);
    p(c, 3, 0, oak[0], 4, 1.5); p(c, 3, 9, oak[0], 4, 1);
  };
  props.bamboofence = (c) => {
    for (let x = 0; x < 16; x += 3) {
      const top = 1 + x % 4, w = Math.min(3, 16 - x);
      p(c, x, top, '#4d573d', w, 16 - top);
      p(c, x, top, '#a7a76b', Math.min(1.5, w), 15 - top);
      p(c, x, top, '#d2c68c', 1, 0.5);
    }
    for (const y of [5,11]) {
      p(c, 0, y, '#534737', 16, 1.5);
      p(c, 0, y, '#a3865a', 16, 0.5);
      for (let x = 1; x < 16; x += 3) p(c, x, y-0.5, '#d1b582', 0.5, 2.5);
    }
  };
  props.sacks = (c) => {
    shadow(c, 0, 11, 16);
    for (const [x,y] of [[4,0],[0,4],[8,4]]) {
      poly(c, '#705d4e', [[x+2,y],[x+5,y],[x+8,y+3],[x+7,y+7],[x+1,y+7],[x,y+3]]);
      poly(c, '#bd9f73', [[x+2,y+2],[x+6,y+2],[x+7,y+5],[x+6,y+6],[x+1,y+6],[x+1,y+3]]);
      p(c, x+2, y+1, '#e1c48f', 3, 0.5);
      p(c, x+2, y+4, '#e7cc9d', 2, 0.5);
    }
  };
  props.raintank = (c) => {
    shadow(c, 1, 17, 10);
    poly(c, glaze[0], [[1,5],[3,3],[9,3],[11,5],[11,15],[9,17],[2,17],[1,15]]);
    p(c, 2, 5, glaze[2], 8, 10);
    p(c, 2, 5, glaze[3], 2, 9);
    p(c, 3, 4, glaze[4], 6, 1);
    for (const y of [7,12]) p(c, 1, y, glaze[1], 10, 1);
    p(c, 3, 0, jade[0], 2, 5);
    p(c, 3, 0, jade[4], 0.5, 4);
    p(c, 8, 13, '#d1ac76', 2, 1); p(c, 9, 14, '#a3815c', 1, 2);
  };
  // Предметы, по которым узнаётся назначение комнаты.
  const details = {};
  const detail = (name, w, h, draw, box = null, layer = 'floor') => {
    details[name] = [w, h, draw, -w / 2, 1 - h, box, layer];
  };
  detail('ramen_stack', 14, 18, (c) => {
    for (let row=0;row<3;row++) for (let i=0;i<2;i++) {
      const x=1+i*6,y=12-row*5;rect(c,x,y,6,5,'#ece0bb','#8d7758');p(c,x+1,y+2,'#b96c4e',4,1);p(c,x+1,y,'#f8eac6',4,1);
    }
  }, {x:-6,y:-5,w:12,h:5}, null);
  detail('family_photo', 14, 14, (c) => {
    rect(c,0,0,14,14,'#cabd9c',dark);p(c,2,2,'#8c9d8c',10,10);
    for (const [x,y,col] of [[3,3,'#635866'],[7,3,'#765f52'],[5,7,'#536e6b']]) {p(c,x,y,'#d3b28a',2,2);p(c,x-1,y+2,col,4,3);}
    p(c,1,1,edge,12,0.5);
  });
  detail('herb_bundle', 12, 18, (c) => {
    p(c,1,1,dark,10,1);p(c,6,1,'#b8a36d',0.5,7);
    for(let i=0;i<4;i++){p(c,3+i*2,6,'#858c53',0.5,9);leaf(c,3+i*2,8,i%2===0);p(c,2+i*2,14,'#a1ad71',2,2);}
    p(c,3,7,'#c7b77c',7,1);
  });
  detail('medicine_case', 16, 28, (c) => {
    rect(c,0,0,16,28,'#6e897c',dark);p(c,1,1,'#c6d1b7',14,1);
    for(let row=0;row<3;row++) {
      p(c,2,3+row*8,'#425f58',12,6);
      for(let i=0;i<4;i++){const x=3+i*3,y=5+row*8;p(c,x,y,['#a6be9c','#d0b782','#a0b9b0'][row],2,4);p(c,x,y-1,'#d8d1ad',2,1);p(c,x,y+1,'#eee2bf',2,1);}
      p(c,1,10+row*8,'#a8b69c',14,1);
    }
  }, {x:-8,y:-6,w:16,h:6}, null);
  detail('insect_case', 24, 22, (c) => {
    rect(c,0,0,24,22,'#657b64',dark);p(c,2,2,'#a9bc96',20,15);p(c,3,3,'#c3cfaa',2,12);
    for(let i=0;i<4;i++){const x=5+i*4,y=6+i%2*4;p(c,x,y,'#52674d',2,3);p(c,x-1,y+1,'#6e7951',4,1);}
    p(c,1,18,'#a28a5e',22,3);p(c,11,2,'#658072',1,15);
  }, {x:-11,y:-6,w:22,h:6}, null);
  detail('shogi_table', 28, 16, (c) => {
    tabletop(c,0,3,28,9);p(c,6,4,'#dcc28c',16,6);
    for(let x=7;x<22;x+=2)p(c,x,4,'#b2915e',0.5,6);
    for(let y=5;y<10;y+=1.5)p(c,6,y,'#b2915e',16,0.5);
    for(const [x,y] of [[8,5],[12,8],[18,5],[16,7]]){p(c,x,y,'#685b42',1,1);p(c,x,y,'#e5cc91',0.5,0.5);}
    p(c,2,12,dark,2,4);p(c,24,12,dark,2,4);
  }, {x:-13,y:-7,w:26,h:7}, null);
  detail('bbq_table', 28, 16, (c) => {
    tabletop(c,0,3,28,9);rect(c,8,4,12,6,'#4c5850','#9caa96');
    for(let x=9;x<20;x+=2)p(c,x,5,'#9b9b80',0.5,4);p(c,11,6,'#bb7653',3,1);p(c,16,7,'#e0a16a',2,1);
    cup(c,2,4);cup(c,22,5);p(c,2,12,dark,2,4);p(c,24,12,dark,2,4);
  }, {x:-13,y:-7,w:26,h:7}, null);
  detail('produce_tray', 28, 10, (c) => {
    rect(c,0,2,28,8,'#a38857',dark);
    for(let i=0;i<8;i++){const x=2+i*3;const col=['#b9684c','#879e59','#d5b666'][i%3];p(c,x,3+i%2,col,3,4);p(c,x+1,3,'#e9cd87',1,1);p(c,x+1,2,'#54754a',1,1);}
    p(c,1,8,'#d3af70',26,1);
  });
  detail('dango_tray', 24, 10, (c) => {
    rect(c,0,3,24,7,'#7a6547',dark);p(c,1,4,'#bf9b67',22,4);
    for(let i=0;i<4;i++){const x=3+i*5;p(c,x,1,'#d9bf86',0.5,7);for(let j=0;j<3;j++)p(c,x-1,j*2,['#dfa9a1','#eee0bb','#9dad7c'][j],3,2);}
  });
  detail('dog_bed', 22, 12, (c) => {
    rect(c,0,2,22,10,'#a88b61','#6d6850');p(c,2,3,'#d1b080',18,7);p(c,4,4,'#7c9883',14,5);
    p(c,7,6,'#e6d5a9',7,1);p(c,7,5,'#e6d5a9',2,3);p(c,12,5,'#e6d5a9',2,3);
  });
  detail('laundry_bundle', 14, 10, (c) => {
    poly(c,'#556f7b',[[1,8],[2,3],[6,1],[11,3],[13,9]]);p(c,4,3,'#a8b9b3',4,3);p(c,8,6,'#7c959b',4,2);p(c,1,8,'#c6b995',5,1);
  });
  detail('parcel', 12, 12, (c) => {
    rect(c,0,1,12,11,'#c5ac7b',dark);p(c,1,2,'#e7c998',10,1);p(c,5,2,'#eee1b9',1,9);p(c,1,6,'#eee1b9',10,1);p(c,7,3,'#a05e4b',3,2);
  });
  detail('broken_lamp', 12, 30, (c) => {
    props.lamp(c);p(c,3,3,'#62716a',6,6);p(c,4,3,'#899380',1,5);poly(c,'#38473f',[[8,2],[5,5],[7,5],[4,9],[6,7],[5,6]]);
  }, {x:-3,y:-3,w:6,h:3}, null);
  detail('village_board', 24, 28, (c) => {
    p(c,3,18,dark,2,10);p(c,19,18,dark,2,10);rect(c,0,1,24,20,'#a3865d',dark);p(c,1,2,edge,22,1);
    for(const [x,y] of [[3,5],[13,6]]){p(c,x,y,'#eee1bc',8,11);p(c,x+1,y+2,'#b76c50',5,1);p(c,x+1,y+5,'#9e9677',5,0.5);p(c,x+1,y+7,'#9e9677',4,0.5);}
  }, null, null);
  // ---------- Уличный декор (P2.9): навесы, гирлянды, столбы объявлений, коврики, живность ----------
  detail('awning', 40, 22, (c) => {           // навес над входом лавки: полосатый тент на карнизе
    p(c, 2, 18, 'rgba(0,0,0,0.20)', 36, 3);
    for (let i = 0; i < 10; i++) {
      const x = i * 4, red = i % 2 === 0;
      p(c, x, 2, red ? '#a04a3a' : PAPER, 4, 14);
      p(c, x, 2, red ? '#c8765c' : PAPER_L, 4, 1);
      p(c, x, 15, red ? '#7a382c' : PAPER_D, 4, 1);
      if (red) p(c, x + 1, 4, '#b45c46', 1, 10);
      p(c, x + 1, 16, red ? '#8a4030' : PAPER_D, 2, 2);   // фестоны по нижней кромке
    }
    p(c, 0, 0, W0, 40, 2);                    // карниз
    p(c, 1, 1, W3, 38, 0.5);
    for (const x of [1, 37]) { p(c, x, 2, W1, 2, 15); p(c, x, 3, W2, 0.5, 13); }
  }, null, null);

  detail('garland', 48, 32, (c) => {          // гирлянда фонариков между двух столбов над улицей
    for (const x of [1, 45]) {                // столбы
      p(c, x, 6, W0, 3, 26); p(c, x, 7, W2, 1, 24); p(c, x, 6, W3, 3, 1);
      p(c, x - 1, 30, 'rgba(0,0,0,0.16)', 5, 2);
    }
    const sagAt = (x) => Math.round(Math.sin(((x - 4) / 40) * Math.PI) * 6);
    for (let x = 4; x < 44; x++) p(c, x, 7 + sagAt(x), '#5c4a36', 1, 1);   // провис верёвки
    for (let i = 0; i < 5; i++) {             // бумажные фонарики
      const x = 7 + i * 8, y = 8 + sagAt(x + 1);
      p(c, x + 1, y, '#3a2c24', 1, 2);
      p(c, x, y + 2, '#3a2c24', 4, 6);
      p(c, x + 0.5, y + 2.5, '#f0c882', 3, 5);
      p(c, x + 1, y + 3, '#fdf0c8', 2, 2);
      p(c, x + 0.5, y + 7, '#b83a24', 3, 1);
      p(c, x + 1, y + 8, '#3a2c24', 2, 1);
    }
  }, null, null);

  detail('noticepost', 18, 32, (c) => {       // столб с объявлениями: доска под козырьком на столбе
    p(c, 2, 31, 'rgba(0,0,0,0.18)', 14, 2);
    p(c, 7, 10, W1, 4, 21); p(c, 8, 11, W2, 2, 19);
    rect(c, 0, 2, 18, 12, W3, W0);
    p(c, 1, 3, W4, 16, 1);
    p(c, 2, 4, PAPER_L, 4, 5); p(c, 2, 4, PAPER, 4, 0.5);
    p(c, 7, 5, PAPER, 5, 6); p(c, 7, 7, '#b9ad92', 4, 0.5); p(c, 7, 8.5, '#b9ad92', 3, 0.5);
    p(c, 13, 4, PAPER_L, 3, 4); p(c, 13, 7, '#b9ad92', 3, 0.5);
    p(c, 2, 6, IRON, 1, 1); p(c, 15, 6, IRON, 1, 1);        // гвозди
    p(c, 0, 0, W1, 18, 2); p(c, 1, 0, W2, 16, 0.5);         // козырёк
  }, { x: -7, y: -4, w: 14, h: 4 });

  detail('doormat', 20, 10, (c) => {          // плетёный коврик у входа
    p(c, 1, 8, 'rgba(0,0,0,0.14)', 18, 1);
    rect(c, 0, 1, 20, 7, '#c2a266', '#7a5c38');
    p(c, 1, 2, '#d8b878', 18, 1);
    for (let x = 2; x < 18; x += 3) p(c, x, 2, '#a88a52', 1, 5);
    for (let y = 3; y < 8; y += 2) p(c, 1, y, '#b39a62', 18, 0.5);
  });

  detail('geta', 16, 9, (c) => {              // сандалии у входа: две гэты с ремешками
    p(c, 0, 7, 'rgba(0,0,0,0.14)', 16, 1);
    for (const x of [1, 9]) {
      p(c, x, 2, W0, 6, 3); p(c, x + 0.5, 2.5, W3, 5, 2);
      p(c, x + 1, 5, W1, 1, 2); p(c, x + 4, 5, W1, 1, 2);
      p(c, x + 2, 1, '#4a3428', 2, 1); p(c, x + 1, 2, '#6a4a34', 1, 1); p(c, x + 4, 2, '#6a4a34', 1, 1);
    }
  });

  detail('cat_sun', 18, 10, (c) => {          // кошка дремлет на тёплом камне
    p(c, 1, 8, 'rgba(0,0,0,0.16)', 16, 2);
    p(c, 3, 4, '#cf9256', 11, 4); p(c, 4, 3, '#e8ac6a', 9, 3);
    p(c, 1, 2, '#e8ac6a', 4, 5); p(c, 1, 1, '#cf9256', 1, 1); p(c, 4, 1, '#cf9256', 1, 1);
    p(c, 2, 4, '#3a2c24', 1, 1); p(c, 4, 4, '#3a2c24', 1, 1);
    p(c, 2, 6, '#f0d8bc', 3, 1);
    p(c, 6, 3, '#c8803a', 1, 3); p(c, 9, 3, '#c8803a', 1, 3); p(c, 12, 4, '#c8803a', 1, 3);
    p(c, 14, 5, '#cf9256', 3, 1); p(c, 16, 6, '#cf9256', 1, 2);
  }, null, null);

  detail('bird', 10, 8, (c) => {              // воробей на земле
    p(c, 1, 6, 'rgba(0,0,0,0.16)', 8, 1);
    p(c, 3, 2, '#8a6a4a', 4, 4); p(c, 4, 3, '#c8a882', 3, 2);
    p(c, 2, 1, '#5c4430', 3, 2); p(c, 1, 2, '#e8b04a', 1, 1);
    p(c, 6, 4, '#6a5238', 3, 1); p(c, 3, 2, '#2a2018', 1, 1);
    p(c, 4, 6, '#c8952a', 1, 1); p(c, 6, 6, '#c8952a', 1, 1);
  }, null, null);

  const crests = {nara:'#697b50',akimichi:'#b47653',hyuga:'#bbb7a0',inuzuka:'#a66c55',aburame:'#627363',senju:'#7c9570',sarutobi:'#ba8d59',yamanaka:'#b98b9c',uchiha:'#a3584f'};
  for(const [clan,col] of Object.entries(crests))detail('crest_'+clan,16,16,(c)=>{
    rect(c,1,0,14,16,'#e4d8b8',dark);p(c,3,3,col,10,1);p(c,5,5,col,6,6);p(c,7,11,col,2,2);
    if(clan==='uchiha'){p(c,4,4,col,8,4);p(c,4,8,'#f2e6c9',8,3);}
    else if(clan==='hyuga')poly(c,col,[[8,4],[12,8],[8,12],[4,8]]);
    else if(clan==='yamanaka'){p(c,4,7,'#e9c3c0',8,2);p(c,7,4,'#e9c3c0',2,8);}
    else if(clan==='nara'){p(c,4,5,'#e2d4ac',2,4);p(c,10,5,'#e2d4ac',2,4);}
  });
  return { floor, tatami, stone, wall, props, details };
})();
