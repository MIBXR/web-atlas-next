function drawMaterials() {
  const paper = document.getElementById('paper');
  const slab = document.getElementById('slab');
  const halo = document.getElementById('halo');
  const coordinate = (value) => value.toFixed(2);
  const toPath = (points) => points.map(([x, y], index) =>
    `${index === 0 ? 'M' : 'L'}${coordinate(x)} ${coordinate(y)}`
  ).join(' ');

  let rulerTicks = '';
  for (let x = 72; x <= 1848; x += 12) {
    const length = x % 96 === 72 ? 13 : x % 48 === 24 ? 8 : 4;
    rulerTicks += `M${x} 35v${length} M${x} 1045v-${length} `;
  }
  for (let y = 72; y <= 1008; y += 12) {
    const length = y % 96 === 72 ? 12 : y % 48 === 24 ? 7 : 4;
    rulerTicks += `M35 ${y}h${length} M1885 ${y}h-${length} `;
  }
  const registrations = [[52, 52], [1868, 52], [52, 1028], [1868, 1028]].map(([x, y]) => `
    <g transform="translate(${x} ${y})">
      <path d="M-18 0h36 M0 -18v36" />
      <circle r="7.5" /><circle r="2" />
    </g>`).join('');

  paper.innerHTML = `
    <defs>
      <linearGradient id="paper-stock" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#e9eaf0"/><stop offset=".47" stop-color="#f2f0ec"/>
        <stop offset=".79" stop-color="#e4e6ee"/><stop offset="1" stop-color="#d6d9e7"/>
      </linearGradient>
      <radialGradient id="paper-light" cx=".34" cy=".37" r=".7">
        <stop stop-color="#fffef8" stop-opacity=".86"/><stop offset="1" stop-color="#fffef8" stop-opacity="0"/>
      </radialGradient>
      <pattern id="paper-minor-grid" width="12" height="12" patternUnits="userSpaceOnUse">
        <path d="M12 0H0V12" fill="none" stroke="#63799d" stroke-width=".66" opacity=".32"/>
      </pattern>
      <pattern id="paper-major-grid" width="48" height="48" patternUnits="userSpaceOnUse">
        <path d="M48 0H0V48" fill="none" stroke="#5c7195" stroke-width=".9" opacity=".31"/>
        <path d="M0 0h4m-4 0v4" stroke="#657499" stroke-width="1.2" opacity=".45"/>
      </pattern>
      <pattern id="paper-halftone" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-22)">
        <circle cx="2" cy="2" r=".8" fill="#515374"/>
      </pattern>
      <radialGradient id="paper-halftone-falloff">
        <stop stop-color="#fff"/><stop offset=".53" stop-color="#fff" stop-opacity=".45"/>
        <stop offset="1" stop-color="#fff" stop-opacity="0"/>
      </radialGradient>
      <mask id="paper-halftone-mask">
        <ellipse cx="1670" cy="109" rx="410" ry="130" fill="url(#paper-halftone-falloff)"/>
        <ellipse cx="170" cy="1020" rx="380" ry="156" fill="url(#paper-halftone-falloff)"/>
      </mask>
      <filter id="paper-fiber" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".73 .96" numOctaves="3" seed="27"/>
        <feColorMatrix type="matrix" values="0 0 0 0 .18 0 0 0 0 .21 0 0 0 0 .32 .83 0 0 0 -.27"/>
      </filter>
    </defs>
    <rect width="1920" height="1080" fill="url(#paper-stock)"/>
    <rect width="1920" height="1080" fill="url(#paper-light)"/>
    <rect width="1920" height="1080" filter="url(#paper-fiber)" opacity=".52"/>
    <rect x="35" y="35" width="1850" height="1010" fill="url(#paper-minor-grid)"/>
    <rect x="35" y="35" width="1850" height="1010" fill="url(#paper-major-grid)"/>
    <rect width="1920" height="1080" fill="url(#paper-halftone)" mask="url(#paper-halftone-mask)" opacity=".48"/>
    <g fill="none" stroke="#515d81">
      <rect x="26" y="26" width="1868" height="1028" stroke-width=".6" opacity=".49"/>
      <rect x="35" y="35" width="1850" height="1010" stroke-width=".95" opacity=".55"/>
      <path d="${rulerTicks}" stroke-width=".85" opacity=".54"/>
      <g stroke-width="1.15" opacity=".79">${registrations}</g>
      <path d="M940 35h40m-20-5v27 M940 1045h40m-20-22v27 M35 522v36m-5-18h28 M1885 522v36m-23-18h28" opacity=".62"/>
    </g>`;

  let seed = 27691;
  const random = () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  const corners = [[130, 198], [1776, 198], [1776, 952], [130, 952]];
  const tornEdge = [];
  const paperEdge = [];
  let threadPath = '';
  let glintPath = '';
  corners.forEach(([x, y], edge) => {
    const [nextX, nextY] = corners[(edge + 1) % corners.length];
    const distance = Math.hypot(nextX - x, nextY - y);
    const tangentX = (nextX - x) / distance;
    const tangentY = (nextY - y) / distance;
    const normalX = tangentY;
    const normalY = -tangentX;
    for (let step = 0; step < distance; step += 1.6 + random() * 5.4) {
      const taper = Math.min(1, step / 13, (distance - step) / 13);
      const shift = taper * (2.3 * Math.sin(step / 31 + edge) + 1.4 * Math.sin(step / 8.6) + 4.5 * (random() - .5));
      const inkX = x + tangentX * step + normalX * shift;
      const inkY = y + tangentY * step + normalY * shift;
      const paperInset = taper * (7 + 2 * Math.sin(step / 56) + 3 * random());
      tornEdge.push([inkX, inkY]);
      paperEdge.push([inkX + normalX * paperInset, inkY + normalY * paperInset]);

      if (random() < .65) {
        const length = 2 + random() * 13;
        const run = 3 - random() * 7;
        threadPath += `M${coordinate(inkX)} ${coordinate(inkY)}l${coordinate(normalX * length + tangentX * run)} ${coordinate(normalY * length + tangentY * run)} `;
      }
      if (random() < .28) {
        const length = 4 + random() * 16;
        glintPath += `M${coordinate(inkX - normalX * 2)} ${coordinate(inkY - normalY * 2)}l${coordinate(tangentX * length + normalX)} ${coordinate(tangentY * length + normalY)} `;
      }
    }
  });
  const slabCut = `${toPath(tornEdge)}Z`;
  const paperCut = `${toPath(paperEdge)}Z`;

  slab.innerHTML = `
    <defs>
      <linearGradient id="slab-ink" x1="0" y1="1" x2="1" y2="0">
        <stop stop-color="#151421"/><stop offset=".47" stop-color="#171727"/>
        <stop offset=".76" stop-color="#252339"/><stop offset="1" stop-color="#171523"/>
      </linearGradient>
      <radialGradient id="slab-impression" gradientUnits="userSpaceOnUse" cx="747" cy="450" r="745" gradientTransform="translate(0 99) scale(1 .78)">
        <stop stop-color="#48374a" stop-opacity=".83"/>
        <stop offset=".42" stop-color="#332b48" stop-opacity=".43"/>
        <stop offset="1" stop-color="#201e34" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="slab-foil" x1="140" y1="188" x2="1710" y2="1012" gradientUnits="userSpaceOnUse">
        <stop stop-color="#8885a3"/><stop offset=".13" stop-color="#e7dde9"/>
        <stop offset=".27" stop-color="#a38e86"/><stop offset=".43" stop-color="#e1c797"/>
        <stop offset=".55" stop-color="#78728e"/><stop offset=".68" stop-color="#cbb7de"/>
        <stop offset=".84" stop-color="#d2d3de"/><stop offset="1" stop-color="#ac8965"/>
      </linearGradient>
      <filter id="slab-lift" x="-.05" y="-.1" width="1.1" height="1.25">
        <feDropShadow dx="1" dy="16" stdDeviation="17" flood-color="#26213e" flood-opacity=".26"/>
        <feDropShadow dx="0" dy="3" stdDeviation="2" flood-color="#2b2645" flood-opacity=".28"/>
      </filter>
      <filter id="slab-grain" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency=".76 .61" numOctaves="3" seed="11"/>
        <feColorMatrix type="matrix" values="0 0 0 0 .77 0 0 0 0 .74 0 0 0 0 .87 .75 0 0 0 -.34"/>
      </filter>
      <pattern id="slab-ruled" width="15" height="15" patternUnits="userSpaceOnUse">
        <path d="M15 0H0V15" fill="none" stroke="#c1b8dc" stroke-width=".6" opacity=".13"/>
      </pattern>
      <clipPath id="slab-cut"><path d="${slabCut}"/></clipPath>
    </defs>
    <g transform="rotate(-5 960 540)">
      <path d="${paperCut}" fill="#ded9df" stroke="#ede7e3" stroke-width="1.5" filter="url(#slab-lift)"/>
      <path d="${threadPath}" fill="none" stroke="#d6cbd5" stroke-width=".55" opacity=".84"/>
      <path d="${slabCut}" fill="url(#slab-ink)"/>
      <g clip-path="url(#slab-cut)">
        <rect x="124" y="193" width="1660" height="767" fill="url(#slab-impression)"/>
        <rect x="124" y="193" width="1660" height="767" fill="url(#slab-ruled)" opacity=".50"/>
        <rect x="124" y="193" width="1660" height="767" filter="url(#slab-grain)" opacity=".45"/>
        <g fill="none" stroke="#c0aed4" stroke-width=".7">
          <path d="M156 361V226H380 M460 226H1010 M1280 226H1750V410 M1750 669V924H1279 M987 924H156V820" opacity=".25"/>
          <path d="M164 239h161 M169 913h518 M1729 239v124 M1736 746v163h-132" opacity=".16" stroke-dasharray="1 4"/>
          <path d="M266 568h180m-90-86v172 M1128 842h379m-183-119v188 M1636 356h86m-43-43v86" opacity=".14"/>
          <circle cx="356" cy="568" r="90" opacity=".14" stroke-dasharray="2 6"/>
          <circle cx="1324" cy="804" r="101" opacity=".19" stroke-dasharray="2 6"/>
          <path d="M1228 844l79-128 118 128z M1679 308l48 47-48 47-48-47z" opacity=".13"/>
        </g>
        <g fill="#cebfdf" opacity=".16" font-family="Georgia, Cambria, serif">
          <text x="269" y="587" font-size="53">⊙(O)</text>
          <text x="1191" y="831" font-size="57">△ABC</text>
          <text x="1659" y="373" font-size="54">✦</text>
        </g>
      </g>
      <path d="${slabCut}" fill="none" stroke="url(#slab-foil)" stroke-width="3.5"/>
      <path d="${slabCut}" fill="none" stroke="#f7e7db" stroke-width=".8" stroke-dasharray="17 10 4 13 29 4 1 8" opacity=".67"/>
      <path id="foil-glints" d="${glintPath}" fill="none" stroke="url(#slab-foil)" stroke-width=".68" opacity=".54"/>
    </g>`;

  const polar = (radius, angle) => [radius * Math.cos(angle), radius * Math.sin(angle)];
  let degreeTicks = '';
  let indexTicks = '';
  for (let index = 0; index < 240; index += 1) {
    const angle = index * Math.PI / 120;
    const outer = index % 20 === 0 ? 392 : 381;
    const inner = index % 20 === 0 ? 364 : index % 5 === 0 ? 366 : 374;
    const tick = toPath([polar(inner, angle), polar(outer, angle)]);
    if (index % 5 === 0) indexTicks += tick;
    else degreeTicks += tick;
  }

  const projectGlobe = (latitude, longitude) => {
    const x = Math.cos(latitude) * Math.sin(longitude);
    const y = Math.sin(latitude);
    const z = Math.cos(latitude) * Math.cos(longitude);
    const tilt = .31;
    const elevation = y * Math.cos(tilt) - z * Math.sin(tilt);
    const depth = y * Math.sin(tilt) + z * Math.cos(tilt);
    const lean = -.19;
    return [
      323 * (x * Math.cos(lean) + elevation * Math.sin(lean)),
      323 * (x * Math.sin(lean) - elevation * Math.cos(lean)),
      depth,
    ];
  };
  let meridians = '';
  let hiddenMeridians = '';
  const traceGlobe = (latitudeAt, longitudeAt) => {
    let previousDepth;
    for (let index = 0; index <= 180; index += 1) {
      const [x, y, depth] = projectGlobe(latitudeAt(index / 180), longitudeAt(index / 180));
      const command = (index === 0 || (depth < 0) !== (previousDepth < 0)) ? 'M' : 'L';
      const vertex = `${command}${coordinate(x)} ${coordinate(y)}`;
      if (depth < 0) hiddenMeridians += vertex;
      else meridians += vertex;
      previousDepth = depth;
    }
  };
  for (let index = -5; index <= 5; index += 1) {
    traceGlobe(() => index * Math.PI / 12, (turn) => turn * Math.PI * 2);
  }
  for (let index = 0; index < 24; index += 1) {
    traceGlobe((turn) => (turn - .5) * Math.PI, () => index * Math.PI / 12);
  }

  const rivets = Array.from({ length: 8 }, (_, index) => {
    const [x, y] = polar(338, index * Math.PI / 4 + Math.PI / 8);
    return `<circle cx="${coordinate(x)}" cy="${coordinate(y)}" r="4.4"/><circle cx="${coordinate(x)}" cy="${coordinate(y)}" r="1.4" fill="currentColor"/>`;
  }).join('');

  halo.innerHTML = `
    <defs>
      <radialGradient id="halo-vellum" cx=".38" cy=".33" r=".76">
        <stop stop-color="#fff6de"/><stop offset=".57" stop-color="#e6e2e8"/>
        <stop offset=".90" stop-color="#c2c4d8"/><stop offset="1" stop-color="#eee9e7"/>
      </radialGradient>
      <linearGradient id="halo-brass" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#7b6489"/><stop offset=".25" stop-color="#c8a975"/>
        <stop offset=".43" stop-color="#f7e8d6"/><stop offset=".64" stop-color="#8f7298"/>
        <stop offset=".86" stop-color="#f5e9d4"/><stop offset="1" stop-color="#8b6c5f"/>
      </linearGradient>
      <pattern id="halo-engraving" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(33)">
        <path d="M0 0V6 M3 0V1" stroke="#6f628a" stroke-width=".55"/>
      </pattern>
      <filter id="halo-lift" x="-.07" y="-.07" width="1.14" height="1.17">
        <feDropShadow dx="1" dy="7" stdDeviation="8" flood-color="#140e27" flood-opacity=".29"/>
      </filter>
      <path id="halo-inscription" d="M-355 66A361 361 0 0 1 50 -357"/>
    </defs>
    <g transform="translate(1320 435)">
      <circle r="385" fill="url(#halo-vellum)" filter="url(#halo-lift)"/>
      <path d="M-384 0a384 384 0 1 0 768 0 384 384 0 1 0-768 0 M-310 0a310 310 0 1 0 620 0 310 310 0 1 0-620 0" fill-rule="evenodd" fill="url(#halo-engraving)" opacity=".28"/>
      <circle r="323" fill="url(#halo-engraving)" opacity=".09"/>
      <g fill="none" stroke="#695b7b" stroke-width=".86">
        <circle r="386" opacity=".83"/>
        <circle r="382" opacity=".49"/>
        <circle r="370" opacity=".59"/>
        <circle r="348" opacity=".71"/>
        <circle r="344" opacity=".56" stroke-dasharray="1 2"/>
        <circle r="331" opacity=".60"/>
        <circle r="323" opacity=".74"/>
        <path d="${degreeTicks}" opacity=".63"/>
        <path d="${indexTicks}" opacity=".89" stroke-width="1.16"/>
        <path d="${hiddenMeridians}" opacity=".24" stroke-dasharray="1 3"/>
        <path d="${meridians}" opacity=".48"/>
        <path d="M-328 0H328 M0 -328V328 M-229 -229L229 229 M-229 229L229-229" stroke-dasharray="11 4 2 4" opacity=".59"/>
        <circle r="13" opacity=".71"/><circle r="4" opacity=".86"/>
      </g>
      <g fill="none" stroke="url(#halo-brass)">
        <circle r="389" stroke-width="1.9"/>
        <circle r="350" stroke-width="1.8"/>
        <circle r="329" stroke-width="1.5"/>
        <path d="M-324 0A324 324 0 0 1 0 -324 M324 0A324 324 0 0 1 0 324" stroke-width="2.6"/>
      </g>
      <path d="M-346 65A352 352 0 0 1 49 -348" fill="none" stroke="#ede5e4" stroke-width="19" opacity=".86"/>
      <g fill="none" stroke="#806775" color="#806775">${rivets}</g>
      <text fill="#42354f" font-family="Consolas, monospace" font-size="12.6" font-weight="700" letter-spacing="2.4">
        <textPath href="#halo-inscription" startOffset="4%">ALPHAGEOMETRY · TRANSFORMER · SYNTHETIC DEDUCTION</textPath>
      </text>
    </g>`;

  const glints = document.getElementById('foil-glints');
  return phase => glints.setAttribute('opacity', .48 + .17 * Math.cos(phase - .6));
}
