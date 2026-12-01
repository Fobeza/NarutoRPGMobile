// Подсказка намерения видна до выбора. Победный удар прерывает ответ соперника.
G.bellDuel = {
  tells: { cut: 'Замах', guard: 'Блок', seal: 'Печать' },
  begin(chapter, choices) {
    return { hp: 14, foe: chapter.hp, chakra: choices[2] === 1 ? 3 : 1, turn: 0 };
  },
  intent(chapter, duel) { return chapter.pattern[duel.turn % chapter.pattern.length]; },
  resolve(chapter, duel, choices, action) {
    const intent = this.intent(chapter, duel);
    if (action === 2 && duel.chakra < 2) return null;
    let damage = 0, received = 0;
    let note;
    if (action === 0) {
      damage = intent === 'guard' ? 1 : 3 + Number(choices[0] === 1);
      duel.chakra = Math.min(3, duel.chakra + 1);
      note = intent === 'seal' ? 'Печать сорвана' : 'Выпад';
    } else if (action === 1) {
      damage = intent === 'cut' ? 4 + Number(choices[1] === 1) * 2 : 0;
      duel.chakra = Math.min(3, duel.chakra + 1);
      note = damage ? 'Контрудар' : 'Сбор чакры';
    } else {
      damage = intent === 'guard' ? 8 : 5;
      duel.chakra -= 2;
      note = intent === 'guard' ? 'Блок пробит' : 'Разряд чакры';
    }
    duel.foe = Math.max(0, duel.foe - damage);
    if (duel.foe > 0) {
      if (intent === 'cut' && action !== 1) received = 3;
      if (intent === 'seal' && action !== 0) received = 5;
    }
    duel.hp = Math.max(0, duel.hp - received);
    duel.turn++;
    return { action, damage, received, note };
  },
};
