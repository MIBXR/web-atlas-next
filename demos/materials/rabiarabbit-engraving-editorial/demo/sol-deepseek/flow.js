function renderFlow(focus) {
  const graphics = document.getElementById('graphics');
  const teal = '#74ebdb';
  const silver = '#def3ec';
  const foil = '#b78b62';
  const paleGold = '#eed0a0';
  const routes = [
    {
      d: 'M-318 16 H-275 L-244 -16 H-212',
      color: teal, start: 0.01, end: 0.20,
    },
    {
      d: 'M-212 -16 L-184 -45 V-92 L-153 -123 H-99 L-73 -149 H-55',
      color: foil, start: 0.15, end: 0.40,
    },
    {
      d: 'M-55 -149 V-169 L-84 -198 H-203 L-253 -148 V-76 L-212 -35 V-16',
      color: paleGold, start: 0.34, end: 0.65, dashed: true,
    },
    {
      d: 'M-212 -16 H-177 L-151 -42 H-114 L-84 -12 H-49 L-37 0 H0',
      color: teal, start: 0.54, end: 0.84,
    },
    {
      d: 'M-212 -16 V12 L-163 61 H-119 L-95 37 H-70 L-39 6 L0 0',
      color: silver, start: 0.58, end: 0.85,
    },
  ];

  const traces = routes.map(({d, color, dashed}) => `
    <path d="${d}" stroke="${color}" stroke-width="1.2" stroke-opacity="${dashed ? 0.66 : 0.52}"
      ${dashed ? 'stroke-dasharray="4 5"' : ''}/>
  `).join('');
  const runners = routes.map(({d, color}) => `
    <g class="flow-runner" opacity="0">
      <path d="${d}" stroke="${color}" stroke-width="7" stroke-opacity=".4" filter="url(#flow-shine)"/>
      <path d="${d}" stroke="${color}" stroke-width="1.8"/>
      <circle r="3.2" fill="${silver}" stroke="none"/>
    </g>
  `).join('');

  const ticks = Array.from({length: 32}, (_, index) => {
    const angle = Math.PI * index / 16;
    const end = index % 4 === 0 ? 54 : 49;
    const pointAt = radius => `${(radius * Math.cos(angle)).toFixed(2)} ${(radius * Math.sin(angle)).toFixed(2)}`;
    return `M${pointAt(46)} L${pointAt(end)}`;
  }).join('');

  graphics.innerHTML = `
    <svg viewBox="0 0 1920 1080" width="1920" height="1080" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <filter id="flow-shine" x="-90%" y="-120%" width="280%" height="340%">
          <feGaussianBlur stdDeviation="3"/>
        </filter>
        <radialGradient id="flow-corona">
          <stop stop-color="${silver}" stop-opacity=".82"/>
          <stop offset=".16" stop-color="${teal}" stop-opacity=".53"/>
          <stop offset=".48" stop-color="${teal}" stop-opacity=".16"/>
          <stop offset="1" stop-color="${teal}" stop-opacity="0"/>
        </radialGradient>
        <linearGradient id="flow-ray">
          <stop stop-color="${teal}" stop-opacity="0"/>
          <stop offset="50%" stop-color="${silver}"/>
          <stop offset="100%" stop-color="${teal}" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <g transform="translate(${focus.x} ${focus.y})" fill="none" stroke-linejoin="round" stroke-linecap="round">
        <g stroke="${silver}" stroke-width=".8" opacity=".19">
          <path d="M-325 -92 H-266 M-323 -92 V69 H-238 M-317 17 H-302 M-288 -92 V-76 M-311 -65 H-297 M-311 -41 H-303 M-311 -17 H-297 M-311 42 H-303"/>
          <path d="M-276 -177 V-196 H-243 M-233 75 H-106 L-72 41 M-224 83 H-111 M-111 -44 V-113 M-155 56 V-28" stroke-dasharray="1 5"/>
          <path d="M-248 -66 H-236 M-242 -72 V-60 M-127 -151 H-115 M-121 -157 V-145 M-148 79 H-136 M-142 73 V85"/>
        </g>
        <g stroke="${teal}" stroke-width=".8" opacity=".36">
          <path d="M-307 9 H-278 L-249 -20 H-225 M-175 -21 L-153 -47 H-112 L-82 -17 H-57"/>
          <path d="M-205 12 L-161 55 H-121 L-97 31 H-70"/>
          <path d="M-304 48 H-277 L-246 20 V-14 M-278 -44 H-261 L-244 -16" stroke-dasharray="1 4"/>
          <path d="M-189 -16 l-6 -4 m6 4 l-6 4 M-103 45 l-7 .2 m7 -.2 l-2 7"/>
        </g>
        ${traces}
        <g stroke-width="1">
          <circle cx="-318" cy="16" r="6.5" stroke="${teal}" stroke-opacity=".6"/>
          <circle cx="-318" cy="16" r="2.1" fill="${silver}"/>
          <path d="M-212 -22 l6 6 -6 6 -6 -6 Z" fill="#081124" stroke="${teal}"/>
          <path d="M-216 -16 h8 M-212 -20 v8" stroke="${silver}" stroke-opacity=".51" stroke-width=".8"/>
          <circle cx="-153" cy="-123" r="3" fill="#081124" stroke="${foil}"/>
          <path d="M-50 -154 l-10 10 m0 -10 l10 10" stroke="${paleGold}" stroke-width="1.25"/>
          <path d="M-103 -198 l6 -3 m-6 3 l6 3 M-253 -105 l-3 -6 m3 6 l3 -6" stroke="${paleGold}" stroke-opacity=".84"/>
          <circle cx="-114" cy="-42" r="3.7" fill="#081124" stroke="${silver}" stroke-opacity=".68"/>
          <circle cx="-119" cy="61" r="3.7" fill="#081124" stroke="${silver}" stroke-opacity=".68"/>
        </g>
        <g stroke="${silver}" opacity=".42" stroke-width=".85">
          <path d="${ticks}"/>
          <path d="M38 -28 A47 47 0 0 0 10 -46 M-46 10 A47 47 0 0 0 -25 40 M24 40 A47 47 0 0 0 46 8"/>
          <circle r="32" stroke-dasharray="1 5"/>
          <path d="M-75 0 H-56 M56 0 H70 M0 -61 V-55"/>
        </g>
        <path d="M0 52 V74 L-21 95 H-66 M-66 93 V97 M-66 103 H109" stroke="${teal}" stroke-width=".85" opacity=".53"/>
        <text x="-66" y="120" fill="${silver}" font-family="Consolas, monospace" font-size="13" letter-spacing=".8">AHA_01 [WAIT, RETHINK]</text>
        ${runners}
        <circle id="flow-halo" r="58" fill="url(#flow-corona)" opacity=".74"/>
        <circle id="flow-ring" r="26" stroke="${teal}" stroke-width=".95" opacity=".6"/>
        <path id="flow-star" fill="url(#flow-ray)" d="M-53 0 -5 -2 0 -30 4 -3 53 0 4 3 0 30 -5 2 Z"/>
        <circle r="3.1" fill="${silver}"/>
      </g>
    </svg>`;

  const markers = Array.from(graphics.querySelectorAll('.flow-runner'), (group, index) => {
    const paths = Array.from(group.querySelectorAll('path'));
    const point = group.querySelector('circle');
    const length = paths[0].getTotalLength();
    const trail = length * (index === 2 ? 0.20 : 0.35);
    for (const path of paths) path.setAttribute('stroke-dasharray', `${trail} ${length + trail}`);
    return {group, paths, point, length, trail, ...routes[index]};
  });
  const halo = graphics.querySelector('#flow-halo');
  const ring = graphics.querySelector('#flow-ring');
  const star = graphics.querySelector('#flow-star');

  return (_, phase) => {
    for (const {group, paths, point, length, trail, start, end} of markers) {
      const progress = (phase - start) / (end - start);
      if (progress <= 0 || progress >= 1) {
        group.setAttribute('opacity', '0');
        continue;
      }

      const distance = progress * length;
      const {x, y} = paths[0].getPointAtLength(distance);
      for (const path of paths) path.setAttribute('stroke-dashoffset', trail - distance);
      point.setAttribute('cx', x);
      point.setAttribute('cy', y);
      group.setAttribute('opacity', Math.min(progress * 15, (1 - progress) * 12, 1));
    }

    const breathe = 0.5 + 0.5 * Math.cos(phase * Math.PI * 2);
    const arrival = Math.exp(-18 * (1 - Math.cos(Math.PI * 2 * (phase - 0.84))));
    halo.setAttribute('r', 49 + breathe * 9 + arrival * 17);
    halo.setAttribute('opacity', 0.65 + breathe * 0.13 + arrival * 0.2);
    ring.setAttribute('r', 23 + breathe * 4 + arrival * 11);
    ring.setAttribute('opacity', 0.26 + breathe * 0.17 + arrival * 0.33);
    star.setAttribute('transform', `scale(${0.82 + breathe * 0.18 + arrival * 0.16})`);
  };
}
