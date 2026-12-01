// Звук проходит по медным нитям через один такт. На тёмных плитах можно ждать.
G.bellRoute = {
  maps: [
    ['..#..', '.0.1.', '#..#.'],
    ['.#..1', '..#..', '#1.0.'],
    ['.1.#.', '.#0..', '...#1'],
    ['..1..', '0#.#1', '..0..'],
  ],
  moves: [[0,-1], [1,0], [0,1], [0,0]],
  start() { return {x:0, y:1, beat:0}; },
  move(chapter, s, index) {
    const [dx,dy] = this.moves[index], x = s.x + dx, y = s.y + dy;
    const tile = this.maps[chapter][y]?.[x];
    if (!tile || tile === '#') return 'Проход закрыт.';
    const next = 1 - s.beat;
    if (tile === String(next)) {
      Object.assign(s, this.start());
      return 'Звон выдал тебя. Вернись под укрытие.';
    }
    Object.assign(s, {x,y,beat:next});
    return x === 4 && y === 1 ? 'exit' : '';
  },
};
