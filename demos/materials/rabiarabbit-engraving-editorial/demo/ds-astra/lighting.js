function createHeroLighting(hero, canvas, fx, fy) {
  const w = hero.naturalWidth, h = hero.naturalHeight;
  const lightX = fx * w, lightY = fy * h;
  canvas.width = w;
  canvas.height = h;
  const output = canvas.getContext("2d");
  function surface() {
    const layer = document.createElement("canvas");
    layer.width = w;
    layer.height = h;
    return layer.getContext("2d");
  }

  const shadow = surface();
  shadow.filter = "brightness(.70) saturate(1.10)";
  shadow.drawImage(hero, 0, 0);
  shadow.filter = "none";
  shadow.globalCompositeOperation = "source-atop";
  shadow.fillStyle = "rgba(12,36,85,.18)";
  shadow.fillRect(0, 0, w, h);
  const falloff = shadow.createLinearGradient(lightX + 130, lightY, w * .86, h * .58);
  for (const [stop, alpha] of [[0, 0], [.28, .08], [.51, .33], [.78, .88], [1, .98]]) {
    falloff.addColorStop(stop, `rgba(255,255,255,${alpha})`);
  }
  shadow.globalCompositeOperation = "destination-in";
  shadow.fillStyle = falloff;
  shadow.fillRect(0, 0, w, h);
  const graded = surface();
  graded.drawImage(hero, 0, 0);
  graded.globalCompositeOperation = "source-atop";
  graded.drawImage(shadow.canvas, 0, 0);

  // Positive luminance steps along the incident rays pick up hair and fabric relief.
  const luma = surface();
  luma.fillStyle = "#000";
  luma.fillRect(0, 0, w, h);
  luma.filter = "grayscale(1)";
  luma.drawImage(hero, 0, 0);
  const relief = surface();
  relief.drawImage(luma.canvas, 0, 0);
  relief.globalCompositeOperation = "darken";
  relief.drawImage(luma.canvas, 2 - lightX * .005, -lightY * .005, w * 1.005, h * 1.005);
  relief.globalCompositeOperation = "difference";
  relief.drawImage(luma.canvas, 0, 0);
  relief.globalCompositeOperation = "multiply";
  relief.fillStyle = "#8ceaff";
  relief.fillRect(0, 0, w, h);

  const key = surface();
  key.filter = "brightness(1.30) saturate(.96)";
  key.drawImage(hero, 0, 0);
  key.filter = "none";
  key.globalCompositeOperation = "source-atop";
  key.fillStyle = "rgba(112,218,248,.21)";
  key.fillRect(0, 0, w, h);
  key.globalCompositeOperation = "screen";
  key.drawImage(relief.canvas, 0, 0);

  // Keep the original skin tone through the center of the face and feather into its lit edge.
  const skin = surface();
  skin.drawImage(hero, 0, 0);
  skin.globalCompositeOperation = "destination-in";
  const cheek = skin.createRadialGradient(565, 271, 35, 565, 271, 111);
  cheek.addColorStop(0, "rgba(255,255,255,.93)");
  cheek.addColorStop(.62, "rgba(255,255,255,.72)");
  cheek.addColorStop(1, "rgba(255,255,255,0)");
  skin.fillStyle = cheek;
  skin.fillRect(0, 0, w, h);

  function lightField(pulse) {
    const field = surface();
    const radius = 740 + pulse * 160;
    const radial = field.createRadialGradient(lightX, lightY, 0, lightX, lightY, radius);
    for (const [stop, alpha] of [[0, .54], [.23, .72], [.49, .41], [.74, .12], [1, 0]]) {
      radial.addColorStop(stop, `rgba(255,255,255,${alpha * (.63 + .37 * pulse)})`);
    }
    field.fillStyle = radial;
    field.fillRect(0, 0, w, h);
    // Soft pools follow the hand, sleeve, shoulder, cheek, hair, and apron folds.
    for (const [x, y, rx, ry, tilt, energy] of [
      [100, 607, 120, 43, -.25, .22], [308, 533, 251, 49, -.44, .67],
      [471, 408, 80, 52, -.86, .57], [495, 306, 57, 54, -.3, .47],
      [401, 309, 58, 154, .34, .49], [337, 926, 98, 293, .31, .42]
    ]) {
      field.save();
      field.translate(x, y);
      field.rotate(tilt);
      field.scale(rx, ry);
      const pool = field.createRadialGradient(0, 0, 0, 0, 0, 1);
      pool.addColorStop(0, `rgba(255,255,255,${energy * (.56 + .44 * pulse)})`);
      pool.addColorStop(1, "rgba(255,255,255,0)");
      field.fillStyle = pool;
      field.fillRect(-1, -1, 2, 2);
      field.restore();
    }
    return field;
  }

  function rim(scale, shift, strength, reach) {
    const ctx = surface();
    ctx.drawImage(hero, 0, 0);
    ctx.globalCompositeOperation = "destination-out";
    ctx.drawImage(hero, shift - lightX * scale, -lightY * scale, w * (1 + scale), h * (1 + scale));
    ctx.globalCompositeOperation = "source-in";
    const color = ctx.createRadialGradient(lightX, lightY, 0, lightX, lightY, reach);
    color.addColorStop(0, `rgba(231,255,255,${strength})`);
    color.addColorStop(.34, `rgba(154,240,255,${strength * .98})`);
    color.addColorStop(.69, `rgba(93,218,255,${strength * .75})`);
    color.addColorStop(1, "rgba(56,185,255,0)");
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, w, h);
    return ctx;
  }

  function exposure(pulse) {
    const ctx = surface();
    const lit = surface();
    lit.drawImage(key.canvas, 0, 0);
    lit.globalCompositeOperation = "destination-in";
    lit.drawImage(lightField(pulse).canvas, 0, 0);
    ctx.drawImage(graded.canvas, 0, 0);
    ctx.globalCompositeOperation = "source-atop";
    ctx.drawImage(lit.canvas, 0, 0);
    ctx.drawImage(rim(.019, 5, .28 + .13 * pulse, 850 + 135 * pulse).canvas, 0, 0);
    ctx.drawImage(rim(.0075, 2.8, .80 + .19 * pulse, 865 + 130 * pulse).canvas, 0, 0);
    ctx.drawImage(skin.canvas, 0, 0);
    const radius = 80 + 42 * pulse;
    const contact = ctx.createRadialGradient(lightX, lightY, 0, lightX, lightY, radius);
    contact.addColorStop(0, `rgba(231,252,255,${.39 + .24 * pulse})`);
    contact.addColorStop(.3, `rgba(133,229,255,${.16 + .13 * pulse})`);
    contact.addColorStop(1, "rgba(63,187,245,0)");
    ctx.fillStyle = contact;
    ctx.fillRect(lightX - radius, lightY - radius, 2 * radius, 2 * radius);
    return ctx.canvas;
  }

  const dim = exposure(0), bright = exposure(1);
  return function drawLighting(pulse) {
    output.globalCompositeOperation = "copy";
    output.globalAlpha = 1;
    output.drawImage(dim, 0, 0);
    output.globalCompositeOperation = "source-atop";
    output.globalAlpha = pulse;
    output.drawImage(bright, 0, 0);
  };
}
