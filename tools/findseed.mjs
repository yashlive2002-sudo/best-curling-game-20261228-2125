import { stageMatch } from '../game/src/game/stage.js';
import { stonesOnDisc } from '../game/src/sim/disc.js';
import { houseStones } from '../game/src/sim/scoring.js';
for (let seed = 1; seed <= 30; seed += 1) {
  const m = stageMatch('play', seed);
  if (m.phase !== 'aim') { console.log(seed, 'not aim'); continue; }
  const gains = m.previews.map((p) => p.gain);
  console.log(seed, 'disc', stonesOnDisc(m.stones).length, 'house', houseStones(m.stones).length, 'gains', gains.join(','), 'standing', JSON.stringify(m.standing), 'hint', m.hint && m.hint.text);
}
