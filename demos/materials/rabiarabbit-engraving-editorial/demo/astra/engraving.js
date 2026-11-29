function makeEngraving(image, crop, dark) {
  const { x, y, width, height } = crop;

  function sheet() {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas.getContext("2d");
  }

  const source = sheet();
  source.fillStyle = "white";
  source.fillRect(0, 0, width, height);
  source.filter = "grayscale(1)";
  source.drawImage(image, x, y, width, height, 0, 0, width, height);

  const plate = sheet();
  plate.fillStyle = "white";
  plate.fillRect(0, 0, width, height);
  plate.globalAlpha = 0.12;
  plate.drawImage(source.canvas, 0, 0);
  plate.globalAlpha = 1;
  plate.globalCompositeOperation = "multiply";

  function hatch(angle, spacing, weight, tone, ink) {
    const field = sheet();
    field.fillStyle = "white";
    field.fillRect(0, 0, width, height);
    const reach = Math.ceil(Math.hypot(width, height));
    field.save();
    field.translate(width / 2, height / 2);
    field.rotate(angle);
    field.beginPath();
    for (let row = -reach; row <= reach; row += spacing) {
      for (let column = -reach; column <= reach + 8; column += 8) {
        const curve = 4.1 * Math.sin((column + 0.28 * row + x) / 52)
                    + 1.8 * Math.sin((column - 0.47 * row + y) / 29);
        if (column === -reach) field.moveTo(column, row + curve);
        else field.lineTo(column, row + curve);
      }
    }
    field.strokeStyle = ink;
    field.lineWidth = weight;
    field.stroke();
    field.restore();
    field.globalCompositeOperation = "screen";
    field.filter = tone;
    field.drawImage(source.canvas, 0, 0);
    plate.drawImage(field.canvas, 0, 0);
  }

  hatch(-0.77, 4.0, 0.85, "brightness(1.03) contrast(1.6)", "#282828");
  hatch(0.54, 5.2, 0.72, "brightness(1.34) contrast(2.1)", "#474747");
  hatch(-0.87, 8.5, 0.65, "brightness(1.72) contrast(2.2)", "#686868");

  // Local luminance divided by its blurred surround preserves fine ink contours.
  function contours(radius, highlights) {
    const lines = sheet();
    lines.filter = highlights ? "invert(1)" : "none";
    lines.drawImage(source.canvas, 0, 0);
    lines.globalCompositeOperation = "color-dodge";
    lines.filter = highlights ? `blur(${radius}px)` : `blur(${radius}px) invert(1)`;
    lines.drawImage(source.canvas, 0, 0);
    return lines.canvas;
  }

  plate.filter = "brightness(.5) contrast(3.2) brightness(2)";
  plate.drawImage(contours(1.15, false), 0, 0);
  plate.globalAlpha = 0.42;
  plate.filter = "brightness(.5) contrast(1.9) brightness(2)";
  plate.drawImage(contours(3.4, false), 0, 0);

  const print = sheet();
  print.filter = dark ? "invert(1)" : "none";
  print.drawImage(plate.canvas, 0, 0);
  print.filter = "none";
  print.globalCompositeOperation = dark ? "multiply" : "screen";
  print.fillStyle = dark ? "#e8e3d6" : "#353245";
  print.fillRect(0, 0, width, height);
  print.globalCompositeOperation = dark ? "screen" : "multiply";
  print.fillStyle = dark ? "#111724" : "#f7f5ef";
  print.fillRect(0, 0, width, height);

  const accent = sheet();
  accent.filter = dark ? "invert(1) brightness(2)" : "brightness(.5) contrast(2) brightness(2)";
  accent.drawImage(contours(2.2, true), 0, 0);
  accent.filter = "none";
  accent.globalCompositeOperation = dark ? "multiply" : "screen";
  accent.fillStyle = dark ? "#edcb8c" : "#458caa";
  accent.fillRect(0, 0, width, height);
  const cx = width * (dark ? 0.48 : 0.70);
  const cy = height * 0.50;
  const radius = Math.min(width, height) * 0.32;
  const aperture = accent.createRadialGradient(cx, cy, 0, cx, cy, radius);
  aperture.addColorStop(0, "#000");
  aperture.addColorStop(0.55, "#000c");
  aperture.addColorStop(1, "#0000");
  accent.globalCompositeOperation = "destination-in";
  accent.fillStyle = aperture;
  accent.fillRect(0, 0, width, height);
  print.drawImage(accent.canvas, 0, 0);

  print.globalCompositeOperation = "destination-in";
  print.drawImage(image, x, y, width, height, 0, 0, width, height);
  return print.canvas;
}
