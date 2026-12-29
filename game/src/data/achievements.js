// Twenty achievements. The match raises them by id (see match.js); the progress store remembers them.

export const ACHIEVEMENTS = [
  { id: 'first-end', name: 'First Blood', text: 'Win your first end.' },
  { id: 'steal', name: 'Steal', text: 'Score without the hammer.' },
  { id: 'two-with-hammer', name: 'Hammer Time', text: 'Score two or more with the hammer.' },
  { id: 'four-ender', name: 'Four-Ender', text: 'Score four or more in one end.' },
  { id: 'blank', name: 'Blank Canvas', text: 'Play an end with no points for either side.' },
  { id: 'button', name: 'Dead Centre', text: 'Rest a stone within 10 cm of the button.' },
  { id: 'freeze', name: 'Frozen Solid', text: 'Freeze to a rival stone and stay touching.' },
  { id: 'double', name: 'Double Trouble', text: 'Remove two rival stones with one throw.' },
  { id: 'triple', name: 'Wrecking Ball', text: 'Remove three stones with one throw.' },
  { id: 'peel', name: 'Peeler', text: 'Clear a guard with a peel.' },
  { id: 'first-spin', name: 'First Spin', text: 'Spin the centre disc for the first time.' },
  { id: 'disc-swing', name: 'Disc Swing', text: 'Spin the disc and turn the end in your favour.' },
  { id: 'disc-steal', name: 'Spin Heist', text: 'Spin the disc and take the lead from a rival.' },
  { id: 'disc-two', name: 'Merry-Go-Round', text: 'Gain two points of lead with a single spin.' },
  { id: 'sweep-save', name: 'Sweep Save', text: 'Sweep a stone for over 8 seconds.' },
  { id: 'win-match', name: 'Match Won', text: 'Win a match.' },
  { id: 'win-hard', name: 'Giant Killer', text: 'Beat a rival from the last four venues.' },
  { id: 'sweep-match', name: 'Whitewash', text: 'Win a match without losing an end.' },
  { id: 'run-three', name: 'Hat Trick', text: 'Win three ends in a row.' },
  { id: 'ten-ends', name: 'Marathon', text: 'Finish a ten-end match.' },
];
