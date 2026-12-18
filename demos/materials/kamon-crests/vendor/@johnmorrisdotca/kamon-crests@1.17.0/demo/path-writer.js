/** Write relative path data from integer coordinates at the selected precision. */
export function writePath(segments, decimals = 3, snap = false) {
  const unit = 10 ** decimals;
  const rulerTolerance = .005 * unit;
  const round = ([x, y]) => [Math.round(x * unit), Math.round(y * unit)];
  const fmt = (n) => (n / unit).toFixed(decimals).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  let out = "";
  let last = "";
  let cur = [0, 0];
  let start = [0, 0];
  let move;
  const emit = (letter, numbers) => {
    const body = numbers.map(fmt).join(" ").replaceAll(" -", "-");
    out += letter === last && letter !== "m" ? (body.startsWith("-") ? body : ` ${body}`) : `${letter}${body}`;
    last = letter;
  };
  for (const segment of segments) {
    const kind = segment.c;
    if (kind === "Z") {
      if (move === undefined) out += "z";
      last = "z";
      cur = start;
      continue;
    }
    const point = round(segment.p);
    const dx = point[0] - cur[0];
    const dy = point[1] - cur[1];
    if (kind === "M") {
      // An empty subpath still contributes to the offset of the next move.
      move = move === undefined ? [dx, dy] : [move[0] + dx, move[1] + dy];
      cur = start = point;
      continue;
    }
    const a = kind === "C" ? round(segment.a) : cur;
    const b = kind === "C" ? round(segment.b) : cur;
    if (dx === 0 && dy === 0 && a[0] === cur[0] && a[1] === cur[1] && b[0] === cur[0] && b[1] === cur[1]) continue;
    if (move !== undefined) {
      emit(out === "" ? "M" : "m", move);
      move = undefined;
    }
    if (kind === "L") {
      if (dy === 0 || (dx !== 0 && Math.abs(dy) < rulerTolerance)) emit("h", [dx]);
      else if (Math.abs(dx) < rulerTolerance) emit("v", [dy]);
      else emit("l", [dx, dy]);
    } else if (kind === "C") {
      emit("c", [a[0] - cur[0], a[1] - cur[1], b[0] - cur[0], b[1] - cur[1], dx, dy]);
    } else {
      // A moved semicircle stays a semicircle when rounding moves its endpoints.
      const chord = Math.hypot(dx, dy);
      const radius = snap && Math.abs(2 * segment.r * unit - chord) < .01 * unit
        ? Math.floor(chord / 2)
        : Math.round(segment.r * unit);
      emit("a", [radius, radius, 0, segment.large * unit, segment.sweep * unit, dx, dy]);
    }
    cur = point;
  }

  if (segments.length === 1 && move !== undefined) emit("M", move);
  return out;
}
