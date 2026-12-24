function sheet(w, h, scale = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = w * scale;
  canvas.height = h * scale;
  const ctx = canvas.getContext('2d');
  ctx.scale(scale, scale);
  return ctx;
}
function lettering(word) {
  const c = sheet(720, 240, 3);
  c.translate(0, -290);
  c.fillStyle = 'white';
  if (!word || word === 'Daylight') {
    const glyphs = [
      'M43.5 308.6L87 308.6C130 308.6 159 340 159 382C159 430 130 460 88 460H43Q47 449 47 428V337Q47 320 43.5 308.6ZM59 314V454H86C125 454 145 427 145 383C145 340 123 314 87 314Z',
      'M172.5 384V365C193 354 218 352 233 362Q245 371 245 389V440Q245 456 258 455Q239 469 233 446C207 477 163 458 167 430C170 403 203 395 233 401V387C233 354 198 352 172.5 384ZM233 407C205 399 180 411 180 433C180 458 216 464 233 440Z',
      'M252 357H277Q274 365 279 378L307 445L332 381Q337 367 334 357H349Q341 368 335 384L298 478Q290 503 270 504L269 494Q286 498 294 475L301 460L267 381Q260 364 252 357',
      'M354 308L369.5 305V433Q369.5 452 373 460H354Q358 451 358 433V337Q358 316 354 308',
      'M389 316.5A10 9.6 0 1 0 409 316.5A10 9.6 0 1 0 389 316.5M390.5 357.5H405V434Q405 452 408 460H390Q393.5 452 393.5 434V382Q393.5 365 390.5 357.5',
      'M486.5 362Q498 349 513 352L511 363Q500 357 489 364C518 388 500 431 463 429Q452 429 442 425C429 430 428 446 446 446H484C524 444 524 478 490 496C461 511 418 504 418 477Q418 464 435 456C418 447 423 430 438 423C404 393 435 339 486.5 362ZM463 361C426 361 426 424 463 424C498 424 499 361 463 361ZM441 458C409 481 452 513 490 488C508 476 506 458 483 458Z',
      'M520 307.5L535.5 305V376C565 341 605 355 605 391V438Q605 453 608 460H590Q593 453 593 438V394C593 363 563 350 535.5 381V436Q535.5 452 539 460H520Q524 448 524 436V334Q524 317 520 307.5',
      'M614 361Q634 357 640 331L642 331V357H672V363H642V431C642 454 658 460 676 448Q668 462 652 462C636 462 630 449 630 434V363H614Z',
    ];
    for (const d of glyphs) c.fill(new Path2D(d), 'evenodd');
    return c.canvas;
  }
  c.font = '300 184px "Cormorant Garamond","Didot","Bodoni MT",Georgia,"Times New Roman",serif';
  c.textAlign = 'center';
  c.textBaseline = 'alphabetic';
  const measured = Math.max(1, c.measureText(word).width);
  const fit = Math.min(1, 626 / measured);
  c.save();
  c.translate(360, 456);
  c.scale(fit, fit);
  c.fillText(word, 0, 0);
  c.restore();
  return c.canvas;
}
function footer(scale) {
  const c = sheet(720, 176, scale);
  c.font = Math.min(12.2, Math.max(9.15, 9 / scale)) + 'px Arial';
  c.fillStyle = '#767676';
  c.fillText('© 2026. All rights reserved.', 40, 49.5);
  for (const [x, title, ...lines] of [
    [397, 'Let’s chat', 'Book a call', 'putri@lunagraph.com'],
    [531, 'Connect', 'LinkedIn', 'X'],
    [614, 'Company', 'Features', 'Learn', 'Changelog', 'Support', 'Privacy policy', 'Terms of service'],
  ]) {
    c.fillStyle = '#295779';
    c.fillText(title, x, 49.5);
    c.fillStyle = '#767676';
    lines.forEach((str, i) => c.fillText(str, x, 68 + i * 18.6));
  }
  return c.canvas;
}
export { lettering, footer };
export function drawLettering(word = 'Astralight') {
  const sheet = document.createElement('canvas');
  sheet.width = 720 * 3;
  sheet.height = 180 * 3;
  const pen = sheet.getContext('2d', { alpha: false });
  pen.scale(3, 3);
  pen.translate(0, -280);
  pen.lineJoin = 'round';
  pen.lineWidth = 1.12;
  pen.fillStyle = '#f00';
  pen.strokeStyle = '#0f0';

  const text = String(word || '').trim();
  if (text && text !== 'Astralight') {
    const face =
      '"Cormorant Garamond","Bodoni Moda","Didot","Baskerville","Playfair Display","Georgia","Times New Roman",serif';
    let size = 166;
    pen.textAlign = 'center';
    pen.textBaseline = 'alphabetic';
    pen.font = `300 ${size}px ${face}`;
    const width = pen.measureText(text).width;
    if (width > 648) {
      size = Math.max(54, Math.floor(size * (648 / width)));
      pen.font = `300 ${size}px ${face}`;
    }
    const y = 413 - Math.max(0, (166 - size) * 0.14);
    pen.lineWidth = 1.18;
    pen.fillText(text, 360, y);
    pen.strokeText(text, 360, y);
    return sheet;
  }

  function glyph(curves, x = 0, y = 0) {
    pen.save();
    pen.translate(x, y);
    const shape = new Path2D(curves);
    pen.fill(shape, 'evenodd');
    pen.stroke(shape);
    pen.restore();
  }

  // A
  glyph(`M31.9 413 Q36 407 41.4 396.7 L86.7 289.3 H90.3
    L135.1 397 Q140 409 144.1 413 H123.2 Q123 408 120 400 L110.2 374.8
    H56.1 L45.5 402 Q43 408 43.4 413 Z
    M58.3 369.6 H108.4 L84.4 307.4 Z`);

  // s
  glyph(`M202.6 345.9 C195.8 338.8 186.7 334.1 175.9 334.1
    C165.4 334.1 159 339.4 159 346.8 C159 355.6 167.6 359.6 181 364.9
    C199.3 371.9 209.1 377.6 209.1 390.5 C209.1 404.3 195.1 414.8 175.6 414.8
    Q161.2 414.8 149.1 409.7 L148.5 396.6
    C156.1 404.5 167.4 409.6 178.3 409.6 C191.4 409.6 199.4 403.3 199.4 395.2
    C199.4 386.7 193.1 382.3 176.2 375.7 C158.6 368.9 150.1 363 150.1 351.9
    C150.1 338.4 161.8 329.6 179.2 329.6 Q191 329.6 202.6 333.6 Z`);

  const t = `M217.4 335.3 V332 Q234.6 329 237.2 310.65 H239.6 V330.5 H266 V335.3
    H239.6 V388.4 C239.6 404.4 241.9 409 251.6 409 Q258 409 268.7 403.3
    V408.4 Q255.8 414.9 245.7 414.9 C231.6 414.9 229.4 407.6 229.4 393.2
    V335.3 Z`;
  glyph(t);

  // r
  glyph(`M277.5 332 L289.7 329.8 L289.5 351.8
    C296.9 338 308 327.5 328 330.1 L326.2 340.4
    C310 334.9 295.3 343.7 289.9 358.3 V388.9 Q289.9 406.8 295.1 412.2
    H278.1 Q279.9 407.5 279.9 388.6 V355 Q279.9 336.1 277.5 332 Z`);

  // a
  glyph(`M341.4 352 V337.8 Q358.4 328.7 374.2 328.7
    C392.6 328.7 400.5 337.1 400.5 353.9 V391 Q400.5 406 404.1 414.8
    L391.2 415.4 L390.5 398.2 C381.7 408.8 370.6 414.8 357.9 414.8
    C343.1 414.8 335.4 406.9 335.4 395.2 C335.4 373.8 356.1 362.9 390.5 367.1
    V356.3 C390.5 341.5 384.1 334.5 372 334.5 Q355.2 334.5 341.4 352 Z
    M390.5 371.8 C360.6 368.3 346.2 379.6 346.2 393.6
    C346.2 403 352.1 408.4 361.9 408.4 Q377.2 408.4 390.5 392.1 Z`);

  // l, i
  glyph(`M417 290.9 L429.8 288.6 V390 Q429.8 404.1 432.4 412.5 H416.6
    Q419.4 406 419.4 390 V314 Q419.4 295 417 290.9 Z`);
  glyph(`M447.7 330.5 H460.2 V389 Q460.2 405 462.7 412.6 H447
    Q449.7 406.3 449.7 389 V350 Q449.7 336 447.7 330.5 Z
    M454.5 286.55 Q456 297.5 466.6 299.5 Q456.9 300.4 454.5 314.6
    Q452.8 301.8 442.5 299.6 Q452.4 297.6 454.5 286.55 Z`);

  // g
  glyph(`M519 331.1 Q533 321.1 548 325.6 L546.3 334
    Q534.8 329.6 522.4 332.9 C533.6 338.8 539.6 347.1 539.6 358.7
    C539.6 380.4 519.1 392.9 496 386 C485.7 392.1 485.4 400.8 501.5 401.6
    L526.7 402.7 C542.5 403.6 550.3 409 550.3 419.5
    C550.3 436 529.9 449.55 504.4 449.55 C485.2 449.55 474.1 443.7 474.1 433.1
    Q474.1 421.6 488.5 410.3 C476 404.3 478.8 392.3 491.6 384.2
    C480.9 378.1 475.7 369.6 475.7 359.3 C475.7 338.1 493.9 324.9 519 331.1 Z
    M485.6 355.7 C485.6 370 494.4 383.6 509.8 383.6
    C522 383.6 529.6 375.8 529.6 362.3 C529.6 346.4 519 333.6 505.4 333.6
    C493 333.6 485.6 342.3 485.6 355.7 Z
    M494 412.2 Q482.9 421.4 482.9 430.6 C482.9 440.6 493.2 445.6 509.2 445.6
    C526.2 445.6 541.3 435.8 541.3 424.4 Q541.3 413.9 523.4 413.4 Z`);

  // h
  glyph(`M557.5 290.9 L570 288.6 V345.2 C581 335.6 593 329 605.7 329
    C622.5 329 628.8 339.4 628.8 357.3 V388.9 Q628.8 407.1 631.4 413 H616
    Q618.4 405.5 618.4 388.9 V359.9 C618.4 343 613 335.6 600.3 335.6
    Q586.5 335.6 570 350.1 V388.9 Q570 407.3 572.8 412.9 H557.1
    Q559.7 405.4 559.7 388.9 V312 Q559.7 296.2 557.5 290.9 Z`);
  glyph(t, 420.9);
  return sheet;
}
