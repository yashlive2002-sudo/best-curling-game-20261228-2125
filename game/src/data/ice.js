// Twelve ice conditions. `fric` multiplies how fast a stone slows, `curl` multiplies how hard it bends,
// so a keen, dry sheet runs long and straight while a heavy, frosty one grabs the stone and bends it.

export const ICE_CONDITIONS = [
  { name: 'Glass Morning', temp: -6.5, fric: 0.88, curl: 0.75 },
  { name: 'Fresh Flood', temp: -5.5, fric: 0.95, curl: 0.9 },
  { name: 'Frosted Pebble', temp: -5.0, fric: 1.0, curl: 1.0 },
  { name: 'Sticky Afternoon', temp: -3.5, fric: 1.14, curl: 1.15 },
  { name: 'Keen Cold Snap', temp: -7.5, fric: 0.85, curl: 0.7 },
  { name: 'Swingy Sheet', temp: -4.5, fric: 1.02, curl: 1.4 },
  { name: 'Heavy Slush', temp: -2.5, fric: 1.2, curl: 1.25 },
  { name: 'Straight Runner', temp: -6.0, fric: 0.92, curl: 0.55 },
  { name: 'Wet Corner Ice', temp: -3.0, fric: 1.1, curl: 1.3 },
  { name: 'Late Night Hard', temp: -6.8, fric: 0.9, curl: 0.85 },
  { name: 'Crowd-Warmed Ice', temp: -4.0, fric: 1.08, curl: 1.1 },
  { name: 'Championship Sheet', temp: -5.2, fric: 1.0, curl: 1.2 },
];
