function drawStudies() {
  const studies = document.getElementById('studies');
  const dots = Array.from({ length: 19 }, (_, row) =>
    Array.from({ length: 24 }, (_, column) => {
      const value = ((row + 7) * 137 ^ (column + 11) * 313 ^ (row + column) * 71) & 63;
      const shade = value > 57 ? '#cfb78c' : '#b4bad7';
      return `<circle cx="${214 + column * 7.45}" cy="${66 + row * 8}" r="${value > 53 ? 1.25 : 0.72}" fill="${shade}" opacity="${(0.14 + value / 139).toFixed(2)}"/>`;
    }).join('')
  ).join('');

  const signalLines = Array.from({ length: 66 }, (_, index) => {
    const length = 3 + ((index * 59 ^ (index + 7) * 17) & 15);
    const x = 23 + index * 2.41;
    return `M${x.toFixed(2)} 206v-${length}`;
  }).join('');

  studies.innerHTML = `
    <defs>
      <linearGradient id="study-ink" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#2c293c"/>
        <stop offset=".42" stop-color="#17192b"/>
        <stop offset="1" stop-color="#101120"/>
      </linearGradient>
      <linearGradient id="study-paper" x2="1" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#f8f4eb"/>
        <stop offset=".54" stop-color="#ebe8df"/>
        <stop offset="1" stop-color="#d8dbe0"/>
      </linearGradient>
      <linearGradient id="study-silver" x2=".2" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#868798"/><stop offset=".29" stop-color="#ecedf0"/>
        <stop offset=".48" stop-color="#a9abb8"/><stop offset=".75" stop-color="#eff0f2"/>
        <stop offset="1" stop-color="#8d95aa"/>
      </linearGradient>
      <linearGradient id="study-gold" x2=".22" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#927653"/><stop offset=".26" stop-color="#f1dbab"/>
        <stop offset=".52" stop-color="#bda177"/><stop offset=".76" stop-color="#f4e1b8"/>
        <stop offset="1" stop-color="#9d795b"/>
      </linearGradient>
      <linearGradient id="study-lavender" x2=".23" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#74617e"/><stop offset=".34" stop-color="#e1d6e6"/>
        <stop offset=".55" stop-color="#9c86a5"/><stop offset=".8" stop-color="#d4badc"/>
        <stop offset="1" stop-color="#78617f"/>
      </linearGradient>
      <linearGradient id="study-scan" x2=".1" y2="1" gradientUnits="objectBoundingBox">
        <stop stop-color="#e7bb79" stop-opacity=".4"/>
        <stop offset="1" stop-color="#d8b280" stop-opacity="0"/>
      </linearGradient>
      <pattern id="study-fibers" width="47" height="13" patternUnits="userSpaceOnUse">
        <path d="M0 1h47M0 4h19m3 0h25M0 8h34m4 0h9M0 12h47" stroke="#fff" stroke-width=".35" opacity=".65"/>
        <path d="M0 3h22m4 0h21M0 5h47M0 10h12m7 0h28" stroke="#32233e" stroke-width=".5" opacity=".55"/>
      </pattern>
      <pattern id="study-mm" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M4 0v20m4-20v20m4-20v20m4-20v20M0 4h20m-20 4h20m-20 4h20m-20 4h20" stroke="#536587" stroke-width=".35" opacity=".27"/>
        <path d="M20 0H0v20" fill="none" stroke="#52617d" stroke-width=".65" opacity=".62"/>
      </pattern>
      <clipPath id="study-radar-clip"><rect x="202" y="56" width="195" height="164"/></clipPath>
      <filter id="study-shadow" x="-.22" y="-.38" width="1.46" height="1.84" color-interpolation-filters="sRGB">
        <feDropShadow dx="3" dy="11" stdDeviation="12" flood-color="#141326" flood-opacity=".43"/>
        <feDropShadow dx="0" dy="2" stdDeviation="1" flood-color="#11101e" flood-opacity=".62"/>
      </filter>
    </defs>

    <g transform="translate(68 175)" font-family="Consolas, monospace">
      <rect width="416" height="247" fill="url(#study-ink)" stroke="#9791a5" filter="url(#study-shadow)"/>
      <rect x="7" y="7" width="402" height="233" fill="none" stroke="#8b85a0" stroke-opacity=".4"/>
      <path d="M8 22V8h14m372 0h14v14M8 225v14h14m372 0h14v-14" fill="none" stroke="#cfbea9"/>
      <text x="21" y="33" fill="#e7dfd9" font-size="13" letter-spacing=".35">FIG. 01 // 10M CONTEXT NEEDLE-IN-A-HAYSTACK</text>
      <path d="M15 46h386m-386 180h386" fill="none" stroke="#85819e" stroke-opacity=".55"/>
      <path d="M15 46h75" stroke="#d4b58b"/>
      <path d="M55 230h50m211 0h18m5 0h18m5 0h18" stroke="#a5a0b3" opacity=".5"/>

      <path d="M20 70h5m-5 0v99h5m161-99h5v99h-5M20 180h171m-171 31h171" fill="none" stroke="#8f89a8" opacity=".49"/>
      <path d="${signalLines}" stroke="#a2a5c4" opacity=".62"/>
      <path d="M128 206v-25" stroke="#ffcf91" stroke-width="1.6"/>
      <text fill="#f2ebe5" x="28" y="126" font-size="48" letter-spacing="-3">99.7% <tspan x="31" y="153" fill="#dfbf8d" font-size="16" letter-spacing="4">RECALL</tspan></text>

      <rect x="202" y="56" width="195" height="164" fill="#111523" stroke="#68637e" stroke-width=".65"/>
      <g clip-path="url(#study-radar-clip)">
        ${dots}
        <g fill="none" stroke="#aba7be" stroke-width=".8" opacity=".39">
          <circle cx="300" cy="138" r="22"/>
          <circle cx="300" cy="138" r="44"/>
          <circle cx="300" cy="138" r="66"/>
          <circle cx="300" cy="138" r="77" stroke-dasharray="1 5"/>
          <path d="M300 57v162M202 138h195M246 84l108 108m0-108L246 192" stroke-dasharray="2 4"/>
        </g>
        <g id="study-sweep">
          <path d="M300 138l78 0a78 78 0 0 1 -19 51z" fill="url(#study-scan)"/>
          <path d="M300 138h78" fill="none" stroke="#eac594" stroke-width="1" stroke-opacity=".65"/>
        </g>
        <path d="M300 138l55.55-32 22-20h9" fill="none" stroke="#d0ad7d" stroke-width=".75" stroke-dasharray="3 3"/>
        <circle id="study-echo" cx="355.55" cy="106" r="10" fill="none" stroke="#ffdda0"/>
        <path d="M355.55 99v14m-7-7h14" stroke="#f3d5ad" stroke-width=".75"/>
        <circle cx="355.55" cy="106" r="2.35" fill="#fff1c6"/>
        <circle cx="300" cy="138" r="2" fill="#cebbab"/>
      </g>
    </g>

    <g transform="translate(74 462)" font-family="Consolas, monospace">
      <path d="M0 0h270v170l-11 11H0z" fill="url(#study-paper)" stroke="#aca7af" filter="url(#study-shadow)"/>
      <path d="M6 6h258v162l-7 7H6z" fill="none" stroke="#565770" stroke-width=".65" opacity=".64"/>
      <text x="15" y="27" fill="#24263c" font-size="14" font-weight="700" letter-spacing=".55">DEEPMIND // MILESTONES 04</text>
      <path d="M13 35h244m-244 32h244m-244 33h244m-244 33h244m-244 33h239" stroke="#514f66" stroke-width=".65" opacity=".53"/>
      <path d="M13 35h43m-43 132h43" stroke="#9a754b" stroke-width="1.1"/>
      <g fill="#38384b" font-size="13" letter-spacing=".4">
        <text x="15" y="56">01 TRANSFORMER 2017</text>
        <text x="15" y="89">02 ALPHAFOLD NOBEL</text>
        <text x="15" y="122">03 NIAH 10M CTX</text>
        <text x="15" y="155">04 IMO GOLD PROOF</text>
      </g>
      <g stroke="#6b627d" stroke-width=".9" fill="none">
        <path d="M214 43v17m6-17v17m6-17v17m6-17v17m6-17v17m6-17v17m6-17v17m-36-17h36m-36 5.7h36m-36 5.6h36m-36 5.7h36" opacity=".75"/>
        <path d="M214 91c8 0 7-15 13-15s-2 16 5 16 10-18 18-13m-36 8c9 2 9-12 14-13 8-1-3 15 5 15 7 0 11-16 17-12"/>
        <path d="M216 117h34m-17-11v22m0-11 7-6" stroke-dasharray="2 2"/>
        <circle cx="233" cy="117" r="7"/><circle cx="233" cy="117" r="10"/>
        <path d="M222 158l9-17 12 12z"/><circle cx="233" cy="151" r="10.5"/>
      </g>
      <path d="M214 54.5h6v5.5h-6zm12-5.8h6v5.6h-6zm18-5.7h6v5.7h-6z" fill="#8b6d55"/>
      <circle cx="240" cy="111" r="1.65" fill="#9e7043"/>
      <circle cx="231" cy="141" r="1.65" fill="#9e7043"/>
    </g>

    <g transform="translate(1471 786)" font-family="Consolas, monospace">
      <rect width="318" height="179" fill="url(#study-paper)" stroke="#a8a1a7" filter="url(#study-shadow)"/>
      <path d="M6 17V6h11m284 0h11v11M6 162v11h11m284 0h11v-11" fill="none" stroke="#5e5a71"/>
      <text x="14" y="27" fill="#24263c" font-size="13" letter-spacing=".22">FIG. 03 // IMO 35/42 GOLD &amp; PROOF DEPTH</text>
      <path d="M14 34h290m-290 116h290" stroke="#797083" stroke-width=".7"/>
      <path d="M14 34h54" stroke="#99764f"/>

      <g transform="translate(14 44)">
        <rect width="139" height="98" fill="url(#study-mm)" stroke="#757591" stroke-width=".6"/>
        <path d="M70 3v92M2 49h135" fill="none" stroke="#6e7187" stroke-width=".6" stroke-dasharray="2 2"/>
        <circle cx="70" cy="49" r="37" fill="none" stroke="#555271" stroke-width="1.05"/>
        <path d="M44.38 22.35 38.29 68.07 105.82 58.27z" fill="none" stroke="#343850" stroke-width="1.2"/>
        <path d="M44.38 22.35 70 49l35.82 9.27M70 49 38.29 68.07" fill="none" stroke="#605571" stroke-width=".65" stroke-dasharray="2 3"/>
        <circle cx="44.38" cy="22.35" r="2.3" fill="#ac7842"/>
        <circle cx="38.29" cy="68.07" r="1.65" fill="#403d56"/>
        <circle cx="105.82" cy="58.27" r="1.65" fill="#403d56"/>
      </g>

      <g transform="translate(165 44)">
        <rect width="139" height="98" fill="url(#study-mm)" stroke="#757591" stroke-width=".6"/>
        <path d="M12 80h117M12 10v70" fill="none" stroke="#626079" stroke-width=".7"/>
        <path d="M20 69h20V52h30V36h28V20h24M39 52V32h13m18 4v34h17m11-50V9h11M20 69v-8" fill="none" stroke="#6e647e" stroke-width="1.15"/>
        <path id="study-proof" d="M20 69h20V52h30V36h28V20h24" fill="none" stroke="#967044" stroke-width="1.9" stroke-dasharray="24 140"/>
        <g fill="#eee9e0" stroke="#534966" stroke-width="1.15">
          <circle cx="20" cy="69" r="2.2"/><circle cx="40" cy="52" r="2.2"/>
          <circle cx="70" cy="36" r="2.2"/><circle cx="98" cy="20" r="2.2"/>
          <circle cx="52" cy="32" r="1.65"/><circle cx="87" cy="70" r="1.65"/>
          <circle cx="109" cy="9" r="1.65"/>
        </g>
        <rect x="119.6" y="17.6" width="4.8" height="4.8" fill="#9a6d3b"/>
      </g>
      <path d="M15 160h35m4 0h17m4 0h6m4 0h12" stroke="#67627d" stroke-opacity=".65"/>
      <text x="303" y="166" text-anchor="end" fill="#4d3d3a" font-size="12" font-weight="700" letter-spacing="1.4">Q.E.D.</text>
    </g>

    <g transform="translate(1504 117)">
      <rect width="252" height="45" fill="#dad9de" stroke="#898391" filter="url(#study-shadow)"/>
      <rect x="3" y="3" width="246" height="39" fill="#212034" stroke="#f2ece9" stroke-width=".55"/>
      <rect x="16" y="9" width="72" height="27" fill="url(#study-silver)" stroke="#efe9ee" stroke-width=".6"/>
      <rect x="90" y="9" width="72" height="27" fill="url(#study-gold)" stroke="#eee0bd" stroke-width=".6"/>
      <rect x="164" y="9" width="72" height="27" fill="url(#study-lavender)" stroke="#f1dced" stroke-width=".6"/>
      <path d="M16 9h72v27H16zm74 0h72v27H90zm74 0h72v27h-72z" fill="url(#study-fibers)" opacity=".56"/>
      <path d="M7 22.5h6m-3-3v6m229-3h6m-3-3v6" stroke="#ac9ea1" stroke-width=".8"/>
    </g>`;

  const sweep = document.getElementById('study-sweep');
  const echo = document.getElementById('study-echo');
  const proof = document.getElementById('study-proof');

  return (phase) => {
    const degrees = phase * 180 / Math.PI;
    const pulse = (1 + Math.cos(phase + Math.PI / 6)) / 2;
    sweep.setAttribute('transform', `rotate(${degrees} 300 138)`);
    echo.setAttribute('r', 6 + 6 * (1 - pulse));
    echo.setAttribute('opacity', .26 + .62 * pulse);
    proof.setAttribute('stroke-dashoffset', -164 * phase / (2 * Math.PI));
  };
}
