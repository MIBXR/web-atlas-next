function renderPlates() {
  const plates = document.getElementById('plates');
  const hero = document.getElementById('hero');

  const water = '#79e2d4';
  const copper = '#b58c68';
  const ink = '#203c52';
  const pearl = '#e4efeb';

  const space = (u, v, w) => [47 + 106 * u + 38 * v, 174 + 12 * u - 29 * v - 87 * w];
  const latent = (u, v) => [256 + 98 * u + 29 * v, 167 + 14 * u - 53 * v];
  const facet = (points) => points.map((point) => point.join(',')).join(' ');
  const line = ([x1, y1], [x2, y2]) => `M${x1} ${y1}L${x2} ${y2}`;
  const vertices = Array.from({ length: 32 }, (_, index) => {
    const u = (index * 11 % 33 + 1 + (index % 7) * 3) / 54;
    const v = (index * 7 % 31 + 1) / 33;
    const w = (index * 19 % 31 + 1) / 33;
    return { source: space(u, v, w), target: latent(u, v) };
  });

  const graticule = Array.from({ length: 7 }, (_, index) => {
    const step = index / 6;
    return line(space(step, 0, 0), space(step, 1, 0)) + line(space(0, step, 0), space(1, step, 0))
      + line(space(0, 1, step), space(1, 1, step)) + line(space(0, 1, step), space(0, 0, step))
      + line(space(step, 1, 0), space(step, 1, 1)) + line(space(0, step, 0), space(0, step, 1));
  }).join('');

  const projectionGrid = Array.from({ length: 9 }, (_, index) => {
    const step = index / 8;
    return line(latent(step, 0), latent(step, 1)) + line(latent(0, step), latent(1, step));
  }).join('');

  const projectionGuides = vertices.filter((_, index) => index % 4 === 0)
    .map(({ source, target }) => line(source, target)).join('');

  const projectionDots = vertices.map(({ source, target }, index) => `
    <circle cx="${source[0]}" cy="${source[1]}" r="${index % 4 === 0 ? 2.3 : 1.35}" fill="${index % 4 === 0 ? pearl : water}" opacity="${index % 4 === 0 ? 0.92 : 0.49}"/>
    <circle cx="${target[0]}" cy="${target[1]}" r="${index % 4 === 0 ? 2 : 1.1}" fill="${water}" opacity="${index % 4 === 0 ? 0.94 : 0.42}"/>`).join('');

  const packetVertices = vertices.filter((_, index) => index % 5 === 0);
  const packetInk = packetVertices.map((_, index) => `<circle class="plate-packet" r="2" fill="${index % 2 ? water : pearl}" opacity="0"/>`).join('');

  // Figure 1 of https://arxiv.org/abs/2501.12948 informs the normalized traces.
  const steps = [0, 0.02, 0.04, 0.07, 0.11, 0.15, 0.19, 0.23, 0.27, 0.32, 0.37, 0.42, 0.47, 0.52, 0.56,
    0.61, 0.65, 0.69, 0.73, 0.77, 0.79, 0.81, 0.83, 0.86, 0.9, 0.93, 0.96, 1];
  const aime = [0.16, 0.21, 0.29, 0.36, 0.40, 0.46, 0.47, 0.47, 0.51, 0.55, 0.52, 0.55, 0.57, 0.56, 0.60,
    0.58, 0.60, 0.62, 0.63, 0.62, 0.65, 0.68, 0.72, 0.73, 0.74, 0.77, 0.75, 0.779];
  const length = [0.04, 0.05, 0.04, 0.06, 0.09, 0.17, 0.22, 0.30, 0.35, 0.39, 0.43, 0.46, 0.50, 0.50, 0.53,
    0.57, 0.55, 0.59, 0.61, 0.65, 0.66, 0.85, 0.87, 0.89, 0.91, 0.91, 0.94, 0.95];
  const trace = (series) => series.map((value, index) => [18 + 359 * steps[index], 137 - 92 * value]);
  const expertMarks = Array.from({ length: 16 }, (_, group) => {
    const origin = 19 + (1.06 * 16 + 1.8) * group;
    const mark = (index) => `M${(origin + 1.06 * index).toFixed(2)} 157v15`;
    const baseline = Array.from({ length: 16 }, (_, index) => mark(index)).join('');
    const active = Array.from({ length: 8 }, (_, index) => mark(index * 2)).join('');
    return `<path d="${baseline}" fill="none" stroke="${ink}" stroke-width="0.72" opacity="0.29"/>
      <path class="plate-expert" d="${active}" fill="none" stroke="#126476" stroke-width="0.8" opacity="0"/>`;
  }).join('');

  const dayNames = ['FLASHMLA', 'DEEPEP', 'DEEPGEMM', 'DUALPIPE', 'R1 AHA MOMENT'];
  const dayRows = dayNames.map((name, index) => {
    const y = 39 + 31 * index;
    return `<g transform="translate(0 ${y})">
      <rect class="plate-day" x="8" y="0" width="212" height="29" fill="#aacbc5" opacity="0.12"/>
      <path d="M13 29H215" stroke="${ink}" stroke-opacity="0.26"/>
      <text x="17" y="19" fill="${ink}" class="plate-number">0${index + 1}</text>
      <text x="48" y="19" fill="${ink}" class="plate-name">${name}</text>
      ${index < 4 ? `<text x="203" y="19" fill="${ink}" opacity="0.55">/</text>` : ''}
    </g>`;
  }).join('');

  const swatches = [pearl, '#bacdce', '#647c92', '#203752', '#081124', water, copper];
  const swatchRows = swatches.map((color, index) => `
    <rect x="7" y="${8 + index * 16}" width="41" height="14" fill="${color}" stroke="${ink}" stroke-opacity="0.18"/>
    <path d="M52 ${15 + index * 16}h${index % 3 === 0 ? 7 : 4}" stroke="${ink}" stroke-opacity="0.53"/>`).join('');

  plates.innerHTML = `
  <svg viewBox="0 0 1920 1080" width="1920" height="1080" role="group" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <style>
        #plates > svg { display: block; height: 100%; width: 100%; }
        #plates text { font-family: var(--font-mono, 'Courier New', monospace); font-size: 13px; font-weight: 600; }
        #plates .plate-name { font-size: 14px; }
        #plates .plate-nameplate { letter-spacing: 0.35px; }
        #plates .plate-number { font-weight: 400; }
        #plates .plate-stat { font-family: var(--font-serif, Georgia, serif); font-size: 52px; font-weight: 400; }
      </style>
      <linearGradient id="plate-ivory" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#f1ebd9"/><stop offset="1" stop-color="#cbbda5"/>
      </linearGradient>
      <linearGradient id="plate-deep" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#142741"/><stop offset="1" stop-color="#091324"/>
      </linearGradient>
      <pattern id="plate-blueprint" width="11" height="11" patternUnits="userSpaceOnUse">
        <path d="M11 0H0V11" fill="none" stroke="#86a7b8" stroke-opacity="0.17"/>
      </pattern>
      <pattern id="plate-millimetre" width="10" height="10" patternUnits="userSpaceOnUse">
        <path d="M10 0H0V10" fill="none" stroke="#5a8198" stroke-opacity="0.28"/>
        <path d="M5 0V10M0 5H10" fill="none" stroke="#5a8198" stroke-opacity="0.13" stroke-width="0.65"/>
      </pattern>
      <pattern id="plate-lines" width="3.7" height="3.7" patternTransform="rotate(31)" patternUnits="userSpaceOnUse">
        <path d="M0 0V3.7" stroke="#503d34" stroke-width="1.75"/>
      </pattern>
      <pattern id="plate-cross" width="5.1" height="5.1" patternTransform="rotate(124)" patternUnits="userSpaceOnUse">
        <path d="M0 0V5.1" stroke="#503d34" stroke-width="1.6"/>
      </pattern>
      <pattern id="plate-silver" width="3.2" height="3.2" patternTransform="rotate(47)" patternUnits="userSpaceOnUse">
        <path d="M0 0V3.2" stroke="#e4f4ed" stroke-width="1.45"/>
      </pattern>
      <pattern id="plate-silver-cross" width="5" height="5" patternTransform="rotate(128)" patternUnits="userSpaceOnUse">
        <path d="M0 0V5" stroke="#e4f4ed" stroke-width="1.5"/>
      </pattern>
      <filter id="plate-shadow" x="-0.2" y="-0.3" width="1.5" height="1.7" color-interpolation-filters="sRGB">
        <feDropShadow dx="3" dy="8" stdDeviation="9" flood-color="#071221" flood-opacity="0.45"/>
      </filter>
      <image id="plate-hero" preserveAspectRatio="none"/>
      ${[
        { name: 'shadow', inverse: true, slope: 1.65, intercept: -0.12 },
        { name: 'cross', inverse: true, slope: 3.8, intercept: -2.01 },
        { name: 'light', inverse: false, slope: 2.2, intercept: -0.02 },
        { name: 'glint', inverse: false, slope: 2.8, intercept: -1.07 },
      ].map(({ name, inverse, slope, intercept }) => {
        const scale = inverse ? -1 : 1;
        const alpha = `${0.2126 * scale} ${0.7152 * scale} ${0.0722 * scale} 0 ${inverse ? 1 : 0}`;
        return `<filter id="plate-tone-${name}" color-interpolation-filters="sRGB">
          <feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  ${alpha}"/>
          <feComponentTransfer><feFuncA type="linear" slope="${slope}" intercept="${intercept}"/></feComponentTransfer>
          <feComposite in2="SourceAlpha" operator="in"/>
        </filter>
        <mask id="plate-mask-${name}" x="0" y="0" width="1920" height="1080" maskUnits="userSpaceOnUse" maskContentUnits="userSpaceOnUse" style="mask-type:alpha">
          <use href="#plate-hero" filter="url(#plate-tone-${name})"/>
        </mask>`;
      }).join('')}
    </defs>

    <g transform="translate(76 173)">
      <rect width="414" height="287" fill="url(#plate-deep)" stroke="${copper}" filter="url(#plate-shadow)"/>
      <rect x="5" y="5" width="404" height="277" fill="none" stroke="#83a9b7" stroke-opacity="0.42"/>
      <path d="M0 13V0H13M401 0H414V13M414 274V287H401M13 287H0V274" fill="none" stroke="#ecc8a3"/>
      <text x="18" y="25" class="plate-nameplate" fill="${pearl}">FIG. 01 // MLA LOW-RANK KV PROJECTION</text>
      <path d="M15 36H399M15 220H399" stroke="#86a7b8" stroke-opacity="0.48"/>
      <rect x="17" y="42" width="380" height="167" fill="url(#plate-blueprint)"/>
      <path d="M24 195H391M38 52V201M383 52V201" stroke="#86a7b8" stroke-opacity="0.36" stroke-dasharray="2 5"/>
      <g stroke="#82b5c6" fill="none">
        <path d="${graticule}" stroke-opacity="0.29" stroke-width="0.75"/>
        <polygon points="${facet([space(0, 0, 0), space(1, 0, 0), space(1, 1, 0), space(1, 1, 1), space(1, 0, 1), space(0, 0, 1)])}" fill="#486779" fill-opacity="0.1" stroke-opacity="0.68"/>
        <path d="${line(space(0, 1, 1), space(0, 0, 1)) + line(space(0, 1, 1), space(1, 1, 1)) + line(space(1, 0, 0), space(1, 0, 1))}" stroke-opacity="0.68"/>
        <path d="${projectionGuides}" stroke="${copper}" stroke-width="0.75" stroke-opacity="0.56"/>
        <polygon points="${facet([latent(0, 0), latent(1, 0), latent(1, 1), latent(0, 1)])}" fill="${water}" fill-opacity="0.1" stroke="${water}" stroke-opacity="0.85"/>
        <path d="${projectionGrid}" stroke="${water}" stroke-width="0.72" stroke-opacity="0.41"/>
        <path d="M190 182H245m-7-4 7 4-7 4" stroke="${copper}"/>
      </g>
      ${projectionDots}
      ${packetInk}
      <text x="20" y="253" class="plate-nameplate" fill="${pearl}">KV CACHE <tspan x="128" y="263" class="plate-stat" fill="${water}">−93.3%</tspan></text>
      <path d="M337 257h53m-53 6h44m-44 6h21M376 241h14m-7-7v14" stroke="${copper}" stroke-opacity="0.75"/>
    </g>

    <g transform="translate(95 477)">
      <rect width="395" height="192" fill="#eaf0ec" stroke="#77939f" filter="url(#plate-shadow)"/>
      <rect x="5" y="5" width="385" height="182" fill="none" stroke="#29485e" stroke-opacity="0.46"/>
      <text x="17" y="25" class="plate-nameplate" fill="${ink}">FIG. 03 // R1-ZERO RL · <tspan fill="#66503a">LENGTH</tspan> vs <tspan fill="#126476">AIME</tspan></text>
      <path d="M14 35H381" stroke="${ink}" stroke-opacity="0.4"/>
      <rect x="18" y="43" width="359" height="95" fill="url(#plate-millimetre)" stroke="#7293a3" stroke-opacity="0.72"/>
      <path d="M18 44V138H378M18 138v6m36-6v4m36-4v4m36-4v4m36-4v6m36-6v4m36-4v4m36-4v4m36-4v6m36-6v4m35-4v6" fill="none" stroke="${ink}" stroke-opacity="0.7"/>
      <path d="M301 44V138" fill="none" stroke="#6f513d" stroke-opacity="0.45" stroke-dasharray="2 3"/>
      <polyline points="${facet(trace(length))}" fill="none" stroke="#916b46" stroke-width="1.55" stroke-linejoin="round"/>
      <polyline points="${facet(trace(aime))}" fill="none" stroke="#126476" stroke-width="1.8" stroke-linejoin="round"/>
      <path id="plate-trace-cursor" d="M0 44V137" stroke="#126476" stroke-width="1.15" opacity="0"/>
      <path d="M15 151H380M15 178H380" stroke="${ink}" stroke-opacity="0.31"/>
      ${expertMarks}
      <text x="340" y="170" fill="${ink}">Q.E.D.</text>
    </g>

    <g transform="translate(1543 145)">
      <rect width="228" height="204" fill="#e6eeea" stroke="#a6bcb8" filter="url(#plate-shadow)"/>
      <rect x="5" y="5" width="218" height="194" fill="url(#plate-millimetre)" fill-opacity="0.44" stroke="${ink}" stroke-opacity="0.43"/>
      <path d="M13 33H215M37 39V192" stroke="${ink}" stroke-opacity="0.41"/>
      <text x="14" y="24" fill="${ink}" class="plate-nameplate">DEEPSEEK // OPEN WEEK 05</text>
      ${dayRows}
    </g>

    <g transform="translate(1700 590)">
      <rect width="66" height="127" fill="#e6eeea" stroke="#a6bcb8" filter="url(#plate-shadow)"/>
      <rect x="3" y="3" width="60" height="121" fill="none" stroke="${ink}" stroke-opacity="0.35"/>
      ${swatchRows}
    </g>

    <g>
      <rect x="1438" y="370" width="296" height="189" fill="url(#plate-ivory)" stroke="#c6ab87" filter="url(#plate-shadow)"/>
      <rect x="1443" y="375" width="286" height="179" fill="none" stroke="#624939" stroke-opacity="0.58"/>
      <path d="M1438 383V370H1451M1721 370H1734V383M1734 546V559H1721M1451 559H1438V546" fill="none" stroke="#f4e7d3"/>
      <text x="1454" y="395" fill="#513b31" class="plate-nameplate">FIG. 02 // COPPERPLATE ENGRAVING</text>
      <rect x="1450" y="405" width="272" height="142" fill="#a57961" fill-opacity="0.11" stroke="#795845" stroke-opacity="0.64"/>
      <rect x="1450" y="405" width="272" height="142" fill="url(#plate-millimetre)" opacity="0.42"/>
      <rect x="1450" y="405" width="272" height="142" fill="#503d34" mask="url(#plate-mask-shadow)" opacity="0.42"/>
      <rect x="1450" y="405" width="272" height="142" fill="url(#plate-lines)" mask="url(#plate-mask-shadow)"/>
      <rect x="1450" y="405" width="272" height="142" fill="url(#plate-cross)" mask="url(#plate-mask-cross)"/>
      <path d="M1450 413V405H1458M1714 405H1722V413M1722 539V547H1714M1458 547H1450V539" fill="none" stroke="#624939"/>
    </g>

    <g>
      <rect x="1427" y="750" width="240" height="117" fill="#0b192a" stroke="#8daab0" filter="url(#plate-shadow)"/>
      <rect x="1431" y="754" width="232" height="109" fill="none" stroke="#b5c7c7" stroke-opacity="0.35"/>
      <rect x="1437" y="760" width="220" height="97" fill="url(#plate-blueprint)"/>
      <rect x="1437" y="760" width="220" height="97" fill="#a5bdbd" mask="url(#plate-mask-light)" opacity="0.40"/>
      <rect x="1437" y="760" width="220" height="97" fill="url(#plate-silver)" mask="url(#plate-mask-light)"/>
      <rect x="1437" y="760" width="220" height="97" fill="url(#plate-silver-cross)" mask="url(#plate-mask-glint)"/>
      <path d="M1437 768V760H1445M1649 760H1657V768M1657 849V857H1649M1445 857H1437V849" fill="none" stroke="#d2e2d9" stroke-opacity="0.71"/>
    </g>
  </svg>`;

  const engravingSource = plates.querySelector('#plate-hero');
  const registerEngravings = () => {
    const placement = getComputedStyle(hero);
    const width = parseFloat(placement.width);
    engravingSource.setAttribute('href', hero.getAttribute('src'));
    engravingSource.setAttribute('x', parseFloat(placement.left));
    engravingSource.setAttribute('y', parseFloat(placement.top));
    engravingSource.setAttribute('width', width);
    engravingSource.setAttribute('height', width * hero.naturalHeight / hero.naturalWidth);
  };
  if (hero.naturalWidth) registerEngravings();
  else hero.addEventListener('load', registerEngravings, { once: true });

  const packets = plates.querySelectorAll('.plate-packet');
  const cursor = plates.querySelector('#plate-trace-cursor');
  const experts = plates.querySelectorAll('.plate-expert');
  const days = plates.querySelectorAll('.plate-day');
  return (time) => {
    const cycle = time / 6;
    packets.forEach((packet, index) => {
      const position = (cycle + index / packets.length) % 1;
      const { source, target } = packetVertices[index];
      const x = source[0] + position * (target[0] - source[0]);
      const y = source[1] + position * (target[1] - source[1]);
      packet.setAttribute('transform', `translate(${x} ${y})`);
      packet.setAttribute('opacity', Math.sin(Math.PI * position) ** 2);
    });
    cursor.setAttribute('transform', `translate(${18 + 359 * cycle} 0)`);
    cursor.setAttribute('opacity', 0.58 * Math.sin(Math.PI * cycle) ** 2);
    experts.forEach((expert, index) => {
      const distance = Math.abs(index - cycle * experts.length);
      const nearest = Math.min(1, distance, experts.length - distance);
      expert.setAttribute('opacity', 0.94 * Math.cos(Math.PI * nearest / 2) ** 2);
    });
    days.forEach((day, index) => {
      const angle = 2 * Math.PI * (cycle - index / days.length);
      day.setAttribute('opacity', 0.13 + 0.65 * Math.max(0, Math.cos(angle)) ** 6);
    });
  };
}
