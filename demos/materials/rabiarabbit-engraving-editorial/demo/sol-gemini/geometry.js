function drawGeometry(point) {
  const svg = document.getElementById('graphics');
  const radius = 218;
  const center = { x: point.x - radius, y: point.y };
  const silver = '#e2e9f6';
  const brass = '#dbb577';
  const light = '#fff0c8';

  function polar(origin, distance, degrees) {
    const angle = degrees * Math.PI / 180;
    return { x: origin.x + Math.cos(angle) * distance, y: origin.y + Math.sin(angle) * distance };
  }

  function midpoint(a, b) {
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }

  function projection(p, a, b) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const fraction = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy);
    return { x: a.x + fraction * dx, y: a.y + fraction * dy };
  }

  const coordinates = p => `${p.x} ${p.y}`;
  const line = (a, b) => `M${coordinates(a)}L${coordinates(b)}`;
  const dot = (p, r) => `<circle cx="${p.x}" cy="${p.y}" r="${r}"/>`;
  const arc = (a, b, r, sweep) => `M${coordinates(a)}A${r} ${r} 0 0 ${sweep} ${coordinates(b)}`;
  const vertices = [-108, 151, 44].map(angle => polar(center, radius, angle));
  const [a, b, c] = vertices;
  const sides = [[b, c], [c, a], [a, b]];
  const altitudes = sides.map(([start, end], index) => projection(vertices[index], start, end));
  const feet = sides.map(([start, end]) => projection(point, start, end));
  const orthocenter = {
    x: a.x + b.x + c.x - 2 * center.x,
    y: a.y + b.y + c.y - 2 * center.y,
  };
  const ninePoint = midpoint(center, orthocenter);
  const nineMarkers = [
    ...altitudes,
    ...sides.map(([start, end]) => midpoint(start, end)),
    ...vertices.map(vertex => midpoint(vertex, orthocenter)),
  ];

  const bearings = Array.from({ length: 144 }, (_, index) => {
    const angle = index * 2.5;
    const major = index % 12 === 0;
    const length = major ? 12 : index % 4 === 0 ? 7 : 3;
    return line(polar(center, radius + 6, angle), polar(center, radius + 6 + length, angle));
  }).join('');

  const trails = [
    arc(a, point, radius, 1),
    arc(nineMarkers[5], point, 260, 1),
    arc(b, point, 301, 0),
    arc(c, point, 119, 1),
  ];

  const rightAngles = sides.map(([start, end], index) => {
    const foot = feet[index];
    const magnitude = Math.hypot(end.x - start.x, end.y - start.y);
    const distance = Math.hypot(point.x - foot.x, point.y - foot.y);
    const dx = (end.x - start.x) * 6 / magnitude;
    const dy = (end.y - start.y) * 6 / magnitude;
    const nx = (point.x - foot.x) * 6 / distance;
    const ny = (point.y - foot.y) * 6 / distance;
    return `M${foot.x + dx} ${foot.y + dy}l${nx} ${ny}l${-dx} ${-dy}`;
  }).join('');

  svg.innerHTML = `
    <defs>
      <radialGradient id="geometry-bloom">
        <stop offset="0" stop-color="${light}" stop-opacity=".66"/>
        <stop offset=".14" stop-color="${brass}" stop-opacity=".27"/>
        <stop offset=".48" stop-color="${brass}" stop-opacity=".08"/>
        <stop offset="1" stop-color="${brass}" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="geometry-core">
        <stop offset="0" stop-color="#fffdf4"/>
        <stop offset=".24" stop-color="${light}"/>
        <stop offset="1" stop-color="${brass}"/>
      </radialGradient>
    </defs>

    <g fill="none" stroke="${silver}">
      <path d="${line(polar(center, radius + 30, 180), polar(center, radius + 34, 0))}
               ${line(polar(center, radius + 28, -90), polar(center, radius + 28, 90))}"
            opacity=".28" stroke-width=".75" stroke-dasharray="8 5 1 5"/>
      <circle cx="${center.x}" cy="${center.y}" r="${radius + 20}" opacity=".15" stroke-width=".7"/>
      <path d="${bearings}" stroke-width=".85" opacity=".62"/>
      <circle cx="${center.x}" cy="${center.y}" r="${radius}" opacity=".87" stroke-width="1.5"/>
      <circle cx="${center.x}" cy="${center.y}" r="${radius - 3.25}" opacity=".22" stroke-width=".65"/>
      <path d="M${coordinates(a)}L${coordinates(b)}L${coordinates(c)}Z" stroke-width="1.5" opacity=".83"/>
      <path d="${altitudes.map((foot, index) => line(vertices[index], foot)).join('')}"
            stroke-width=".75" opacity=".27" stroke-dasharray="3 5"/>
      <path d="${line(orthocenter, center)}" stroke-width=".65" opacity=".35"/>
      <path d="${line(feet[0], feet[2])}" stroke-width="1.4" opacity=".9"/>
      <path d="${sides.map(([, end], index) => line(end, feet[index])).join('')}"
            stroke-width=".85" opacity=".48" stroke-dasharray="3 3"/>
      <path d="${feet.map(foot => line(foot, point)).join('')}"
            stroke-width=".95" opacity=".64" stroke-dasharray="7 5"/>
      <path d="${rightAngles}" stroke-width=".85" opacity=".8"/>
      <path d="M${center.x - 6} ${center.y}h12m-6 -6v12" stroke-width=".9" opacity=".9"/>
    </g>

    <g fill="none" stroke="${brass}">
      <circle cx="${ninePoint.x}" cy="${ninePoint.y}" r="${radius / 2}" stroke-width="1.5"/>
      <circle cx="${ninePoint.x}" cy="${ninePoint.y}" r="${radius / 2 - 4}" stroke-width=".85"
              stroke-dasharray="1 5" opacity=".58"/>
      <path d="M${ninePoint.x - 7} ${ninePoint.y}h14m-7 -7v14" stroke-width=".85" opacity=".67"/>
      <g fill="${brass}" stroke="none">${nineMarkers.map(marker => dot(marker, 2.15)).join('')}</g>
      <g opacity=".34" stroke-width=".9">${trails.map(d => `<path d="${d}"/>`).join('')}</g>
    </g>

    <g fill="${silver}" stroke="none">
      ${vertices.map(vertex => dot(vertex, 3.25)).join('')}
      ${feet.map(foot => dot(foot, 2.35)).join('')}
    </g>
    <g fill="${silver}" style="font-family:var(--label)" font-size="15">
      <text x="${a.x + 11}" y="${a.y - 11}">A</text>
      <text x="${b.x - 29}" y="${b.y + 12}">B</text>
      <text x="${c.x + 13}" y="${c.y + 15}">C</text>
      <text x="${center.x + 10}" y="${center.y - 9}">O</text>
      <text x="${center.x + 91}" y="${center.y - 150}" opacity=".85">⊙(O)</text>
      <text x="${center.x - 94}" y="${center.y + 179}" opacity=".8">△ABC</text>
    </g>

    <g fill="none" stroke="${light}" stroke-linecap="round">
      ${trails.map(d => `<path class="geometry-current" d="${d}" pathLength="1" stroke-width="2" opacity="0"/>`).join('')}
    </g>
    <g fill="${light}">
      ${trails.map(() => '<circle class="geometry-charge" r="2.5" opacity="0"/>').join('')}
    </g>

    <g transform="translate(${coordinates(point)})">
      <circle id="geometry-aura" r="108" fill="url(#geometry-bloom)"/>
      <path d="M-102 0H70M0 -66V58" fill="none" stroke="${light}" stroke-width=".85" opacity=".47"/>
      <circle id="geometry-wave" r="20" fill="none" stroke="${light}" stroke-width=".9"/>
      <circle r="30" fill="none" stroke="${brass}" stroke-dasharray="1 4" opacity=".75"/>
      <path d="M0 -38C2 -12 7 -4 34 0C7 4 2 12 0 38C-2 12 -7 4 -34 0C-7 -4 -2 -12 0 -38Z"
            fill="url(#geometry-core)"/>
      <path d="M-12 -12L12 12M12 -12L-12 12" stroke="${light}" stroke-width="1.15"/>
      <circle r="4" fill="#fffdf4"/>
      <path d="M14 -18l20 -24h58" fill="none" stroke="${brass}" stroke-width=".85" opacity=".9"/>
      <text x="36" y="-48" fill="${light}" font-size="19"
            style="font-family:var(--label)">P*✦</text>
    </g>
  `;

  const currents = [...svg.querySelectorAll('.geometry-current')];
  const charges = svg.querySelectorAll('.geometry-charge');
  const lengths = currents.map(path => path.getTotalLength());
  const aura = svg.querySelector('#geometry-aura');
  const wave = svg.querySelector('#geometry-wave');

  return phase => {
    const turn = (phase / (2 * Math.PI)) % 1;
    const pulse = (1 + Math.cos(phase)) / 2;
    aura.setAttribute('opacity', .68 + .32 * pulse);
    wave.setAttribute('r', 19 + 12 * (1 - pulse));
    wave.setAttribute('opacity', .19 + .63 * pulse);

    currents.forEach((path, index) => {
      const delay = index * .11;
      const time = Math.max(0, (turn - delay) / (1 - delay));
      const progress = 1 - (1 - time) ** 1.36;
      const tail = Math.min(progress, .13);
      const opacity = Math.sin(Math.PI * time) ** .76;
      const head = path.getPointAtLength(progress * lengths[index]);
      path.setAttribute('stroke-dasharray', `${tail} 1`);
      path.setAttribute('stroke-dashoffset', `${tail - progress}`);
      path.setAttribute('opacity', .83 * opacity);
      charges[index].setAttribute('cx', head.x);
      charges[index].setAttribute('cy', head.y);
      charges[index].setAttribute('opacity', opacity);
    });
  };
}
