function drawEngravings(hero, lightSvg, darkSvg) {
  const source = hero.getBoundingClientRect();
  for (const svg of [lightSvg, darkSvg]) {
    const negative = svg === darkSvg;
    const id = negative ? "intaglio" : "silverpoint";
    const width = svg.clientWidth, height = svg.clientHeight;
    const frame = svg.getBoundingClientRect();
    const scaleX = width / frame.width, scaleY = height / frame.height;
    const x = (source.left - frame.left) * scaleX;
    const y = (source.top - frame.top) * scaleY;
    const region = `x="-18" y="-18" width="${width + 36}" height="${height + 36}"`;
    const field = `width="${width}" height="${height}"`;
    const ink = negative ? "#b7d8e7" : "#28394b";
    const luminance = negative ? ".24 .64 .12 0 0" : "-.24 -.64 -.12 1 0";
    const white = "0 0 0 0 1  0 0 0 0 1  0 0 0 0 1";
    const tone = `<feColorMatrix in="SourceGraphic" values="${white} ${luminance}" result="tone"/>`;
    const ref = name => `url(#${id}-${name})`;

    function mask(name, steps) {
      return `<filter id="${id}-f-${name}" filterUnits="userSpaceOnUse" ${region} color-interpolation-filters="sRGB">${steps}</filter>
        <mask id="${id}-${name}" maskUnits="userSpaceOnUse" ${region} style="mask-type:alpha">
          <use href="#${id}-source" filter="${ref("f-" + name)}"/>
        </mask>`;
    }
    function toneMask(name, gain, threshold) {
      return mask(name, tone + `<feComponentTransfer><feFuncA type="linear" slope="${gain}" intercept="${-threshold * gain}"/></feComponentTransfer>`);
    }
    function hatch(name, angle, step, line) {
      let strokes = "";
      for (let i = -2; i < 7; i++) {
        const lane = (i + 5) % 5;
        const x = (i + .5) * step + [0, .15, -.12, -.1, .21][lane];
        const bend = [3.6, 4.1, 4.35, 4.18, 3.9][lane];
        strokes += `<path d="M${x} 0 C${x+bend} 15 ${x+bend} 30 ${x} 42 S${x-bend} 69 ${x} 84"
          stroke-width="${line * [1, .85, .95, 1.12, .9][lane]}"/>`;
      }
      return `<pattern id="${id}-${name}" patternUnits="userSpaceOnUse"
          width="${step * 5}" height="84" patternTransform="rotate(${angle})">
        <g stroke="${ink}" fill="none">${strokes}</g>
      </pattern>`;
    }
    const contours = mask("edge", tone + `
      <feGaussianBlur in="tone" stdDeviation=".60" result="narrow"/>
      <feGaussianBlur in="tone" stdDeviation="2.15" result="wide"/>
      <feComposite in="tone" in2="narrow" operator="arithmetic" k2="8.5" k3="-8.5" result="nib"/>
      <feComposite in="narrow" in2="wide" operator="arithmetic" k2="2.65" k3="-2.65" result="shoulder"/>
      <feMorphology in="SourceAlpha" operator="erode" radius="1" result="interior"/>
      <feComposite in="SourceAlpha" in2="interior" operator="out" result="silhouette"/>
      <feMerge><feMergeNode in="shoulder"/><feMergeNode in="nib"/><feMergeNode in="silhouette"/></feMerge>`);

    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.innerHTML = `<defs>
      <image id="${id}-source" x="${x}" y="${y}" width="${source.width * scaleX}" height="${source.height * scaleY}" preserveAspectRatio="none"/>
      <svg id="${id}-relief" ${field}><rect ${field} fill="#808080"/><use href="#${id}-source"/></svg>
      <filter id="${id}-bend" filterUnits="userSpaceOnUse" ${region} color-interpolation-filters="sRGB">
        <feImage href="#${id}-relief" x="0" y="0" ${field} preserveAspectRatio="none"/>
        <feGaussianBlur stdDeviation="3.2"/>
        <feColorMatrix values=".24 .64 .12 0 0  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1 0" result="relief"/>
        <feDisplacementMap in="SourceGraphic" in2="relief" scale="29" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <mask id="${id}-figure" maskUnits="userSpaceOnUse" ${region} style="mask-type:alpha"><use href="#${id}-source"/></mask>
      ${toneMask("wash", 1, 0)}
      ${toneMask("broad", negative ? 1.85 : 1.35, negative ? .12 : .16)}
      ${toneMask("middle", 2.8, negative ? .40 : .59)}
      ${toneMask("dense", 4.8, negative ? .68 : .78)}
      ${contours}
      ${mask("gold", `<feColorMatrix values="${white} 4.2 1.6 -5.8 0 -.60"/>`)}
      ${negative ? "" : mask("blue", `<feColorMatrix values="${white} -4 0 4 0 -1.27"/>`)}
      ${hatch("primary", 42, 3.28, negative ? .86 : .79)}
      ${hatch("cross", -46, 4.65, .52)}
      ${hatch("cut", 39, 1.95, .43)}
    </defs>
    ${negative ? `<rect ${field} fill="#081124"/>` :
      `<rect ${field} fill="#f4f6f8" opacity=".47"/><rect ${field} fill="#f4f6f8" mask="${ref("figure")}"/>`}
    <rect ${field} fill="${ink}" opacity="${negative ? .10 : .22}" mask="${ref("wash")}"/>
    <rect ${region} fill="${ref("primary")}" filter="${ref("bend")}" mask="${ref("broad")}"/>
    <rect ${region} fill="${ref("cross")}" filter="${ref("bend")}" mask="${ref("middle")}"/>
    <rect ${region} fill="${ref("cut")}" filter="${ref("bend")}" opacity=".75" mask="${ref("dense")}"/>
    <rect ${field} fill="${negative ? "#e3f4ff" : "#182839"}" opacity=".94" mask="${ref("edge")}"/>
    <g mask="${ref("edge")}">
      <rect ${field} fill="#d8b36a" opacity="${negative ? .66 : .52}" mask="${ref("gold")}"/>
      ${negative ? "" : `<rect ${field} fill="#2b7fff" opacity=".48" mask="${ref("blue")}"/>`}
    </g>`;
    svg.querySelector("image").setAttribute("href", hero.currentSrc || hero.src);
  }
}
