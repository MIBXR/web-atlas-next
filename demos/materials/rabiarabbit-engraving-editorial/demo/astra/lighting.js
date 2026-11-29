function makePortraitLight(image, fingertip) {
  const w = image.naturalWidth, h = image.naturalHeight;
  const x = w * fingertip.x, y = h * fingertip.y;

  function layer() {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    return canvas.getContext("2d");
  }

  const base = layer(), color = layer(), light = layer();

  function wash(ctx, cx, cy, rx, ry, stops) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(rx, ry);
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (const [position, value] of stops) gradient.addColorStop(position, value);
    ctx.fillStyle = gradient;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  function reserveFace(ctx) {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    wash(ctx, 735, 346, 156, 153, [
      [0, "#000"], [0.75, "#000"], [1, "rgba(0,0,0,0)"]
    ]);
    ctx.restore();
  }

  const shade = color.createLinearGradient(610, 320, 1282, 714);
  shade.addColorStop(0, "rgba(22,28,75,0)");
  shade.addColorStop(0.35, "rgba(23,30,84,.09)");
  shade.addColorStop(0.69, "rgba(23,30,82,.38)");
  shade.addColorStop(1, "rgba(14,20,62,.61)");
  color.fillStyle = shade;
  color.fillRect(0, 0, w, h);
  wash(color, 1055, 1160, 515, 320, [
    [0, "rgba(17,20,61,.40)"], [1, "rgba(17,20,61,0)"]
  ]);
  reserveFace(color);
  const shadow = layer();
  shadow.fillStyle = "#273266";
  shadow.fillRect(0, 0, w, h);
  shadow.globalCompositeOperation = "multiply";
  shadow.drawImage(image, 0, 0);
  shadow.globalCompositeOperation = "destination-in";
  shadow.drawImage(color.canvas, 0, 0);
  base.drawImage(image, 0, 0);
  base.globalCompositeOperation = "source-atop";
  base.drawImage(shadow.canvas, 0, 0);

  wash(light, x, y, 745, 601, [
    [0, "rgba(255,255,241,.85)"],
    [0.042, "rgba(255,237,205,.62)"],
    [0.13, "rgba(220,238,251,.35)"],
    [0.31, "rgba(146,216,255,.26)"],
    [0.7, "rgba(114,186,247,.13)"],
    [1, "rgba(114,186,247,0)"]
  ]);
  wash(light, 226, 631, 89, 148, [
    [0, "rgba(255,232,188,.33)"], [1, "rgba(255,232,188,0)"]
  ]);
  wash(light, 528, 348, 119, 197, [
    [0, "rgba(154,229,255,.25)"], [1, "rgba(154,229,255,0)"]
  ]);
  wash(light, 591, 477, 117, 58, [
    [0, "rgba(255,232,181,.45)"], [1, "rgba(255,232,181,0)"]
  ]);

  function innerRim(offset, blur, stops) {
    color.clearRect(0, 0, w, h);
    color.drawImage(image, 0, 0);
    color.save();
    color.globalCompositeOperation = "destination-out";
    color.filter = "blur(" + blur + "px)";
    color.drawImage(image, offset, 0);
    color.restore();
    color.save();
    color.globalCompositeOperation = "source-in";
    wash(color, x, y, 829, 762, stops);
    color.restore();
    light.drawImage(color.canvas, 0, 0);
  }

  innerRim(16, 4.5, [
    [0, "rgba(255,249,224,.79)"],
    [0.08, "rgba(246,237,211,.58)"],
    [0.18, "rgba(147,233,255,.64)"],
    [0.52, "rgba(127,219,255,.48)"],
    [0.80, "rgba(189,223,255,.29)"],
    [1, "rgba(189,223,255,0)"]
  ]);
  innerRim(5, 1.1, [
    [0, "#fffee9"], [0.16, "#fff1ca"],
    [0.45, "rgba(207,249,255,.96)"],
    [0.72, "rgba(253,225,173,.76)"],
    [1, "rgba(243,223,188,0)"]
  ]);

  light.save();
  light.lineCap = "round";
  light.filter = "blur(2px)";
  light.strokeStyle = "rgba(255,242,201,.68)";
  light.lineWidth = 4;
  light.beginPath();
  light.moveTo(25, 467);
  light.bezierCurveTo(46, 487, 76, 510, 106, 517);
  light.stroke();
  light.strokeStyle = "rgba(229,245,255,.66)";
  light.beginPath();
  light.moveTo(583, 472);
  light.bezierCurveTo(602, 453, 618, 443, 641, 442);
  light.stroke();
  light.restore();
  reserveFace(light);
  light.globalCompositeOperation = "destination-in";
  light.drawImage(image, 0, 0);

  return function paintPortrait(ctx, pulse) {
    ctx.save();
    ctx.drawImage(base.canvas, 0, 0);
    ctx.globalCompositeOperation = "source-atop";
    ctx.globalAlpha *= 0.72 + 0.28 * pulse;
    ctx.drawImage(light.canvas, 0, 0);
    ctx.restore();
  };
}
