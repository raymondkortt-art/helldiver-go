// Helldiver_Dice v0.2.0 — Custom Tactical SVG Icons (Zero System Emojis)

window.HD_ICONS = (() => {
  function svg(paths, color = 'currentColor', size = 18) {
    return `<svg class="hd-ico" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style="color:${color};display:inline-block;vertical-align:middle;flex-shrink:0;">${paths}</svg>`;
  }

  const MAP = {
    skull: (c = '#ffe81f', s = 18) => svg(`
      <path d="M4 2h8v2h2v5h-2v2h-1v3H9v-2H7v2H5v-3H4V9H2V4h2V2z" fill="${c}"/>
      <rect x="4" y="5" width="3" height="2" fill="#0b0d10"/>
      <rect x="9" y="5" width="3" height="2" fill="#0b0d10"/>
      <rect x="7" y="8" width="2" height="2" fill="#0b0d10"/>
    `, c, s),

    req: (c = '#ffe81f', s = 14) => svg(`
      <path d="M9 1L3 9h4l-1 6 7-8H9l0-6z" fill="${c}"/>
    `, c, s),

    sample: (c = '#38e54d', s = 14) => svg(`
      <path d="M6 1h4v2H9v3l4 6v2H3v-2l4-6V3H6V1z" fill="${c}"/>
      <rect x="5" y="10" width="6" height="2" fill="#09210e"/>
    `, c, s),

    soundOn: (c = '#f1f5f9', s = 15) => svg(`
      <path d="M2 6h3l4-3v10L5 10H2V6z" fill="${c}"/>
      <path d="M11 5h1v6h-1V5zm2-2h1v10h-1V3z" fill="#ffe81f"/>
    `, c, s),

    soundOff: (c = '#94a3b8', s = 15) => svg(`
      <path d="M2 6h3l4-3v10L5 10H2V6z" fill="${c}"/>
      <path d="M11 5l3 6m0-6l-3 6" stroke="#ff3b3b" stroke-width="2"/>
    `, c, s),

    home: (c = '#f1f5f9', s = 15) => svg(`
      <path d="M8 2L2 7h2v7h3v-4h2v4h3V7h2L8 2z" fill="${c}"/>
    `, c, s),

    planet: (c = '#2de2e6', s = 15) => svg(`
      <circle cx="8" cy="8" r="5" fill="${c}"/>
      <path d="M1 10c3-2 11-2 14-4" stroke="#ffe81f" stroke-width="1.6"/>
    `, c, s),

    lock: (c = '#94a3b8', s = 14) => svg(`
      <rect x="3" y="7" width="10" height="7" fill="${c}"/>
      <path d="M5 7V5a3 3 0 016 0v2" stroke="${c}" stroke-width="2"/>
    `, c, s),

    rifle: (c = '#ffe81f', s = 18) => svg(`
      <path d="M1 7h11v2H9v3H7V9H4l-2 2H1V7zm11 0h3v1h-3V7zM5 5h4v2H5V5z" fill="${c}"/>
    `, c, s),

    shotgun: (c = '#ff9e1b', s = 18) => svg(`
      <path d="M1 8h13v2H6l-2 2H1V8zm3-2h9v2H4V6z" fill="${c}"/>
    `, c, s),

    plasma: (c = '#2de2e6', s = 18) => svg(`
      <path d="M1 7h10v3H6l-2 2H1V7zm10-1h4v4h-4V6z" fill="${c}"/>
      <rect x="6" y="7" width="3" height="2" fill="#0b0d10"/>
    `, c, s),

    laserGun: (c = '#ffe81f', s = 18) => svg(`
      <path d="M1 7h10v3H5l-2 2H1V7z" fill="${c}"/>
      <rect x="11" y="7" width="4" height="2" fill="#2de2e6"/>
    `, c, s),

    bomb: (c = '#ff3b3b', s = 18) => svg(`
      <path d="M7 1h2v3l3 3v4l-4 4-4-4V7l3-3V1z" fill="${c}"/>
      <rect x="6" y="7" width="4" height="3" fill="#ffe81f"/>
    `, c, s),

    orbital: (c = '#ffe81f', s = 18) => svg(`
      <rect x="6" y="1" width="4" height="10" fill="${c}"/>
      <path d="M2 12h12v2H2v-2zm3-2h6v2H5v-2z" fill="#ff9e1b"/>
    `, c, s),

    laser: (c = '#ff9e1b', s = 18) => svg(`
      <rect x="7" y="1" width="2" height="11" fill="#ffffff"/>
      <rect x="5" y="1" width="2" height="11" fill="${c}"/>
      <rect x="9" y="1" width="2" height="11" fill="${c}"/>
      <path d="M2 12h12v3H2v-3z" fill="#ff3b3b"/>
    `, c, s),

    rail: (c = '#2de2e6', s = 18) => svg(`
      <path d="M7 1h2v14H7V1z" fill="#ffffff"/>
      <path d="M5 1h2v14H5V1zm4 0h2v14H9V1z" fill="${c}"/>
      <circle cx="8" cy="12" r="3" stroke="#ffe81f" stroke-width="1.5"/>
    `, c, s),

    sentry: (c = '#ffe81f', s = 18) => svg(`
      <rect x="4" y="4" width="7" height="4" fill="${c}"/>
      <rect x="11" y="5" width="4" height="2" fill="#94a3b8"/>
      <path d="M7 8h2v3l3 3h-2l-2-2-2 2H4l3-3V8z" fill="#94a3b8"/>
    `, c, s),

    shield: (c = '#2de2e6', s = 18) => svg(`
      <path d="M8 1L2 3v5c0 4 6 7 6 7s6-3 6-7V3L8 1z" fill="${c}"/>
      <path d="M8 3L4 4.5V8c0 2.5 4 4.8 4 4.8s4-2.3 4-4.8V4.5L8 3z" fill="#0b1d24"/>
    `, c, s),

    stim: (c = '#38e54d', s = 18) => svg(`
      <rect x="6" y="2" width="4" height="12" fill="${c}"/>
      <rect x="2" y="6" width="12" height="4" fill="${c}"/>
    `, c, s),

    cluster: (c = '#ff9e1b', s = 18) => svg(`
      <circle cx="4" cy="11" r="2.5" fill="${c}"/>
      <circle cx="8" cy="7" r="3" fill="#ffe81f"/>
      <circle cx="12" cy="11" r="2.5" fill="#ff3b3b"/>
    `, c, s),

    dice: (c = '#ffe81f', s = 16) => svg(`
      <rect x="2" y="2" width="12" height="12" rx="1" fill="${c}"/>
      <rect x="4" y="4" width="2" height="2" fill="#0b0d10"/>
      <rect x="10" y="4" width="2" height="2" fill="#0b0d10"/>
      <rect x="7" y="7" width="2" height="2" fill="#0b0d10"/>
      <rect x="4" y="10" width="2" height="2" fill="#0b0d10"/>
      <rect x="10" y="10" width="2" height="2" fill="#0b0d10"/>
    `, c, s),

    wild: (c = '#ffe81f', s = 22) => svg(`
      <path d="M8 1l2.2 4.5 5 .7-3.6 3.5.9 5L8 12.4 3.5 14.7l.9-5L.8 6.2l5-.7L8 1z" fill="${c}" stroke="#78350f" stroke-width="1"/>
    `, c, s),

    crit: (c = '#ff3b3b', s = 22) => svg(`
      <circle cx="8" cy="8" r="5" stroke="${c}" stroke-width="2"/>
      <path d="M8 1v4m0 6v4M1 8h4m6 0h4" stroke="${c}" stroke-width="2"/>
      <circle cx="8" cy="8" r="1.5" fill="#ffe81f"/>
    `, c, s),

    charge: (c = '#2de2e6', s = 22) => svg(`
      <path d="M9 1L2 9h5l-1 6 8-8H9l0-6z" fill="${c}" stroke="#083344" stroke-width="0.8"/>
    `, c, s),

    fire: (c = '#ff9e1b', s = 16) => svg(`
      <path d="M8 1c2 3 5 5 5 9a5 5 0 11-10 0c0-2 1-4 2-5 0 2 1 3 2 3 0-3 1-5 1-7z" fill="${c}"/>
    `, c, s),

    tree: (c = '#38e54d', s = 15) => svg(`
      <rect x="7" y="2" width="2" height="12" fill="${c}"/>
      <rect x="3" y="5" width="10" height="2" fill="${c}"/>
      <rect x="2" y="3" width="3" height="3" fill="#ffe81f"/>
      <rect x="11" y="3" width="3" height="3" fill="#ffe81f"/>
      <rect x="6" y="1" width="4" height="3" fill="#ffe81f"/>
    `, c, s),

    sword: (c = '#ff3b3b', s = 14) => svg(`
      <path d="M12 2h2v2l-6 6 2 2-1 1-2-2-3 3H2v-2l3-3-2-2 1-1 2 2 6-6z" fill="${c}"/>
    `, c, s)
  };

  function get(name, color, size) {
    const fn = MAP[name] || MAP.skull;
    return fn(color, size);
  }

  return { get };
})();
