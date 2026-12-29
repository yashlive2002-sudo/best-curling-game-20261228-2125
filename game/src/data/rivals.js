// The 24 rivals of the ladder, three to a venue, weakest first. `skill` scales how much the rival's
// release wobbles (bigger is sloppier), `style` steers what the rival likes to throw, `fav` is the
// shot kind (an id from shotkinds.js) they reach for, and `face` is what the portrait painter draws.

export const STYLES = {
  hit: 'HITTER: clears your stones first',
  guard: 'WALL-BUILDER: stacks guards before the house',
  draw: 'DRAW ARTIST: lives on the button',
  spin: 'DISC TINKERER: spins the disc whenever it pays',
  gamble: 'GAMBLER: swings for the big end',
};

function face(skin, hair, hairStyle, hat, extras) {
  return { skin, hair, hairStyle, hat, beard: false, glasses: false, brows: 0, cheeks: false, ...extras };
}

export const RIVALS = [
  { name: 'Pip Hartwell', from: 'Kettle Lane', style: 'draw', skill: 2.4, fav: 2, line: 'I just slide it and hope!', face: face('#f3c9a0', '#b5651d', 'tuft', '#d94f3d', { cheeks: true }) },
  { name: 'Odette Brun', from: 'Kettle Lane', style: 'guard', skill: 2.3, fav: 0, line: 'A good wall makes good friends.', face: face('#e8b48a', '#3b2a22', 'bun', null, { glasses: true }) },
  { name: 'Tomas Reyes', from: 'Kettle Lane', style: 'hit', skill: 2.2, fav: 7, line: 'Everything out. Always.', face: face('#c68863', '#1d1612', 'short', '#3c7a4a', { brows: 1 }) },
  { name: 'Ingrid Falk', from: 'Pinecrest', style: 'draw', skill: 2.0, fav: 2, line: 'Soft hands win ends.', face: face('#f6d7b8', '#e0b04a', 'braid', null, { cheeks: true }) },
  { name: 'Dev Anand', from: 'Pinecrest', style: 'spin', skill: 1.95, fav: 3, line: 'That disc is begging to be turned.', face: face('#b5774f', '#14100d', 'short', '#e0a12f', { glasses: true }) },
  { name: 'Marguerite Oyelaran', from: 'Pinecrest', style: 'guard', skill: 1.9, fav: 1, line: 'Corners first, manners second.', face: face('#8a5a3c', '#1a1310', 'curls', '#7b3f98', {}) },
  { name: 'Bjorn Staal', from: 'Old Mill', style: 'hit', skill: 1.8, fav: 10, line: 'I do not do subtle.', face: face('#efc19a', '#c9722b', 'short', null, { beard: true, brows: 2 }) },
  { name: 'Lucia Ferraro', from: 'Old Mill', style: 'gamble', skill: 1.75, fav: 11, line: 'Go big or go home!', face: face('#e5ac85', '#2b1810', 'long', '#c8352f', { cheeks: true }) },
  { name: 'Kenji Aoyama', from: 'Old Mill', style: 'draw', skill: 1.7, fav: 2, line: 'The button is only a number.', face: face('#f0c9a2', '#0e0c0b', 'short', null, { glasses: true }) },
  { name: 'Sunniva Berg', from: 'Lakeside', style: 'spin', skill: 1.55, fav: 3, line: 'Watch the stones ride the disc.', face: face('#f4d3b6', '#d8b45f', 'long', '#2f6ea8', { cheeks: true }) },
  { name: 'Hamid Qureshi', from: 'Lakeside', style: 'guard', skill: 1.5, fav: 0, line: 'Patience is a weapon.', face: face('#b57c58', '#1b1410', 'short', null, { beard: true }) },
  { name: 'Agnes Dubois', from: 'Lakeside', style: 'hit', skill: 1.45, fav: 8, line: 'Roll out, roll in, roll on.', face: face('#ecc3a0', '#8a8a8f', 'bun', null, { glasses: true, brows: 1 }) },
  { name: 'Rafael Mendoza', from: 'Granite Hall', style: 'gamble', skill: 1.3, fav: 9, line: 'Doubles are just two chances.', face: face('#cf9368', '#1c130e', 'wave', '#222831', { beard: true }) },
  { name: 'Yuki Tanabe', from: 'Granite Hall', style: 'draw', skill: 1.25, fav: 3, line: 'Freeze it. Then freeze it again.', face: face('#f2cfb0', '#16110f', 'bob', null, {}) },
  { name: 'Olufemi Adeyemi', from: 'Granite Hall', style: 'spin', skill: 1.2, fav: 4, line: 'One turn of the disc, one new score.', face: face('#6e4630', '#0f0b09', 'short', '#e0a12f', { glasses: true }) },
  { name: 'Frida Lindqvist', from: 'Frostgate', style: 'guard', skill: 1.05, fav: 1, line: 'Nobody gets past my wall.', face: face('#f7dcc2', '#b9532d', 'braid', '#2f6ea8', { cheeks: true }) },
  { name: 'Mateo Quispe', from: 'Frostgate', style: 'hit', skill: 1.0, fav: 10, line: 'Peel and repeat.', face: face('#b98259', '#17110d', 'curls', null, { brows: 2 }) },
  { name: 'Hana Kowalska', from: 'Frostgate', style: 'spin', skill: 0.95, fav: 5, line: 'I spin first and aim second.', face: face('#efc6a4', '#5d3a22', 'bob', '#c8352f', { glasses: true }) },
  { name: 'Ivor Mackenzie', from: 'Northern Lights', style: 'draw', skill: 0.8, fav: 2, line: 'Thirty years on this sheet.', face: face('#e7b992', '#d9d9dc', 'short', '#4b5d3a', { beard: true, brows: 1 }) },
  { name: 'Zara Hussein', from: 'Northern Lights', style: 'gamble', skill: 0.75, fav: 11, line: 'The big shot is always on.', face: face('#a9734f', '#120d0b', 'long', null, { cheeks: true }) },
  { name: 'Anselm Keller', from: 'Northern Lights', style: 'hit', skill: 0.7, fav: 7, line: 'Clean sheets, clean wins.', face: face('#f1c8a2', '#7b7b80', 'bald', null, { glasses: true, beard: true }) },
  { name: 'Mei-Ling Chao', from: 'The Grand Sheet', style: 'spin', skill: 0.55, fav: 3, line: 'Your lead is on loan.', face: face('#f4d2b2', '#0d0a09', 'bun', '#d4a017', {}) },
  { name: 'Ruairi Nolan', from: 'The Grand Sheet', style: 'guard', skill: 0.5, fav: 1, line: 'You will find no gap.', face: face('#e9b891', '#a5441f', 'wave', null, { beard: true, brows: 2 }) },
  { name: 'Dame Cordelia Vance', from: 'The Grand Sheet', style: 'gamble', skill: 0.4, fav: 9, line: 'Eight stones, one story.', face: face('#f3cfb2', '#c9c9d2', 'bun', '#6b1e3a', { glasses: true, cheeks: true }) },
];
