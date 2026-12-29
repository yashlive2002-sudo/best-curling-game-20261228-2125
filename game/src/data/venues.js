// Eight venues, one per three rivals. A venue only changes the room: wall and light colours, banner text, crowd size.

export const VENUES = [
  { name: 'Kettle Lane Ice Hall', town: 'Kettle Lane', wall: '#4a2f22', glow: '#ffb15a', banner: '#b5452c', crowd: 0.45, seats: ['#c85a3c', '#d9a441', '#6d8f5a', '#4d6fa8'] },
  { name: 'Pinecrest Rink', town: 'Pinecrest', wall: '#3b3326', glow: '#ffc56b', banner: '#2f6b4a', crowd: 0.55, seats: ['#3f8a5a', '#d9a441', '#b5452c', '#8e6bb0'] },
  { name: 'Old Mill Curling Club', town: 'Old Mill', wall: '#51392a', glow: '#ffae4d', banner: '#8a3b1f', crowd: 0.6, seats: ['#a9573a', '#d6b25a', '#5b7aa8', '#7a9a52'] },
  { name: 'Lakeside Arena', town: 'Lakeside', wall: '#2f3a44', glow: '#ffd08a', banner: '#2f6ea8', crowd: 0.7, seats: ['#4d86b8', '#e0b24f', '#c65c45', '#6aa07a'] },
  { name: 'Granite Hall', town: 'Granite Hall', wall: '#3a3430', glow: '#ffbd66', banner: '#6b6258', crowd: 0.8, seats: ['#b7503a', '#4d6fa8', '#d9a441', '#7a9a52'] },
  { name: 'Frostgate Dome', town: 'Frostgate', wall: '#2c3540', glow: '#ffca7a', banner: '#39689c', crowd: 0.88, seats: ['#d84f43', '#4a90c8', '#e6b84c', '#76a85c'] },
  { name: 'Northern Lights Arena', town: 'Northern Lights', wall: '#27303b', glow: '#ffb86a', banner: '#3f8a73', crowd: 0.95, seats: ['#3f9a7a', '#c85a8c', '#e0b24f', '#5b7ac8'] },
  { name: 'The Grand Sheet', town: 'The Grand Sheet', wall: '#33231c', glow: '#ffc060', banner: '#8f1d3a', crowd: 1.0, seats: ['#c8352f', '#d4a017', '#2a6fd0', '#3f9a5a'] },
];

export function venueForRival(rivalIndex) {
  return VENUES[Math.min(VENUES.length - 1, Math.floor(rivalIndex / 3))];
}
