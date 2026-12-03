const printPlate = (() => {
  const tau = Math.PI * 2;
  const cx = 1613.5, cy = 406.5, radius = 453.5;
  const mono = 'Consolas, "Courier New", monospace';
  let seed = 1859;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function gradient(g, stops) {
    stops.forEach(([offset, color]) => g.addColorStop(offset, color));
    return g;
  }

  function line(c, x1, y1, x2, y2, color, width = 1) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
  }

  function ring(c, x, y, r, color, start = 0, end = tau, width = 1) {
    c.beginPath();
    c.arc(x, y, r, start, end);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }

  function fittedText(c, text, font, x, y, width, height, color) {
    c.save();
    c.font = font;
    const m = c.measureText(text);
    const sx = width / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
    const sy = height / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent);
    c.translate(x + m.actualBoundingBoxLeft * sx, y + m.actualBoundingBoxAscent * sy);
    c.scale(sx, sy);
    c.fillStyle = color;
    c.fillText(text, 0, 0);
    c.restore();
  }

  function stock(c, rgb, variation) {
    const n = 384;
    const tile = document.createElement('canvas');
    tile.width = tile.height = n;
    const t = tile.getContext('2d');
    const pixels = t.createImageData(n, n);
    const clouds = Array.from({length: 32 * 32}, () => random() - 0.5);
    const cloud = (x, y) => clouds[(y % 32) * 32 + x % 32];
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const i = x / 12 | 0, j = y / 12 | 0, u = x % 12 / 12, v = y % 12 / 12;
        const upper = (1-u) * cloud(i,j) + u * cloud(i+1,j);
        const lower = (1-u) * cloud(i,j+1) + u * cloud(i+1,j+1);
        const grain = (random() + random() - 1 + (1-v)*upper + v*lower) * variation;
        const index = (y * n + x) * 4;
        for (let k = 0; k < 3; k++) pixels.data[index+k] = rgb[k] + grain;
        pixels.data[index+3] = 255;
      }
    }
    t.putImageData(pixels, 0, 0);
    return c.createPattern(tile, 'repeat');
  }

  const stocks = {};

  function sideLegend(c) {
    c.save();
    c.translate(58.5, 974.5);
    c.rotate(-Math.PI/2);
    c.lineWidth = 0.85;
    c.strokeStyle = '#9e8778';
    c.fillStyle = 'rgba(195,130,103,.14)';
    const shapes = {
      Z: ['M0 0H26V6L8 34H26V40H0V34L18 6H0Z'],
      E: ['M0 0H7V40H0Z','M0 0H27V6H0Z','M0 17H24V23H0Z','M0 34H27V40H0Z'],
      R: ['M0 0H7V40H0Z','M0 0H15C24 0 29 4 29 12C29 19 24 23 18 24H0V18H14C19 18 22 17 22 12C22 8 19 6 14 6H0Z','M15 23L22 22L31 40H23Z'],
      O: ['M15 0C25 0 30 6 30 16V24C30 34 25 40 15 40C5 40 0 34 0 24V16C0 6 5 0 15 0ZM15 7C9 7 8 11 8 17V23C8 29 9 33 15 33C21 33 22 29 22 23V17C22 11 20 7 15 7Z'],
      N: ['M0 0H7L24 28V0H31V40H24L7 12V40H0Z'],
      T: ['M11 3H19V40H11Z','M0 0H30V7H0Z'],
      H: ['M0 0H7V40H0Z','M23 0H30V40H23Z','M4 17H26V24H4Z'],
      L: ['M0 0H7V40H0Z','M4 34H27V40H4Z'],
      I: ['M0 0H7V40H0Z']
    };
    const starts = [0,32,65,100,151,187,236,270,308,356,388,404,443];
    Array.from('ZERO ON THE LINE'.replaceAll(' ', '')).forEach((letter, i) => {
      c.save();
      c.translate(starts[i], 0);
      for (const d of shapes[letter]) {
        const path = new Path2D(d);
        c.fill(path, 'evenodd');
        c.stroke(path);
      }
      c.restore();
    });
    c.restore();
  }

  function swatches(c) {
    const strips = [
      [42.5,42.5,181,52,.37,[[0,'#836a47'],[.23,'#c9aa79'],[.47,'#f0dbb5'],[.66,'#96754d'],[.86,'#d5b68a'],[1.08,'#715a3d']]],
      [42.5,104,123,34.5,.31,[[0,'#5c3327'],[.27,'#af593b'],[.50,'#df9470'],[.70,'#b56246'],[1.08,'#672e20']]],
      [173.5,104,50,34.5,.58,[[0,'#29242c'],[.42,'#39333f'],[.58,'#17131d'],[1.35,'#201b24']]]
    ];
    for (const [x,y,w,h,skew,stops] of strips) {
      const last = stops[stops.length-1][0];
      const dx = w*last/(1+skew*skew);
      const g = c.createLinearGradient(x,y,x+dx,y+dx*skew);
      stops.forEach(([at,color]) => g.addColorStop(at/last, color));
      c.fillStyle = g;
      c.fillRect(x,y,w,h);
      for (let dx = 1; dx < w; dx++) {
        c.fillStyle = dx%4 === 0 ? 'rgba(44,22,10,.19)' : 'rgba(255,241,208,' + random()*.1 + ')';
        c.fillRect(x+dx,y,0.6,h);
      }
      c.lineWidth = 0.8;
      c.strokeStyle = 'rgba(255,249,225,.63)';
      c.strokeRect(x,y,w,h);
    }
  }

  function board(c) {
    c.save();
    c.translate(140,240);
    c.rotate(-Math.atan(0.1485));
    const w = 2428, h = 907;
    for (const [x,y,angle,length] of [[0,0,0,w],[0,h,0,w],[0,h,-Math.PI/2,h],[w,0,Math.PI/2,h]]) {
      c.save();
      c.translate(x,y);
      c.rotate(angle);
      const torn = new Path2D();
      torn.moveTo(0,5);
      let deviation = -3;
      for (let u = 0; u <= length; u += 2) {
        deviation = deviation*.965 + (random()-.50)*2.5;
        torn.lineTo(u,-2.8 + deviation + 1.8*Math.sin(u*.14) + random()*1.3);
      }
      torn.lineTo(length,8);
      torn.lineTo(0,8);
      c.fillStyle = '#1b1517';
      c.fill(torn);
      for (let i = 0; i < length*2.9; i++) {
        const u = random()*length, d = (random()+random())*8;
        c.fillStyle = 'rgba(47,31,26,' + (0.06+random()*.4) + ')';
        c.fillRect(u,-d-1,random()*1.6+.35,random()*1.1+.35);
      }
      c.restore();
    }
    c.fillStyle = gradient(c.createLinearGradient(0,0,60,h),[
      [0,'#77613f'],[.21,'#d2b588'],[.40,'#fff0d1'],[.58,'#8f714d'],[.81,'#cdb387'],[1,'#f0dec0']]);
    c.fillRect(0,0,w,h);
    c.fillStyle = stocks.ink;
    c.fillRect(11,1.8,w-22,h-6);
    for (let u = 13; u < w-75;) {
      const span = 9 + random()**1.3*68;
      c.beginPath();
      c.moveTo(u,-.6);
      for (let k=0; k<span; k+=1.4) {
        const edge = Math.sin(Math.PI*k/span);
        c.lineTo(u+k,edge*(3 + 1.5*Math.sin((u+k)*.29) + random()*1.8));
      }
      c.lineTo(u+span,-1.1);
      c.fillStyle = stocks.paper;
      c.fill();
      for (let j=0; j<span*.6; j++) {
        c.fillStyle = random()<.5 ? '#6a5040' : '#d4c1a6';
        c.fillRect(u+random()*span,random()*8-1,random()*2+.3,random()+.2);
      }
      u += span+random()*31;
    }
    for (let u = 12; u < w-11; u+=1.7) {
      const chip = 1.6*Math.sin(u*.06)+1.1*Math.sin(u*.17)+1.6*Math.sin(u*.019);
      if (chip > 0) {
        c.fillStyle = random()>.14 ? '#e6d8be' : '#836c50';
        c.fillRect(u,0,1.8,chip*(.8+random()*.6));
      }
    }
    c.beginPath();
    c.rect(11,2,w-22,h-6);
    c.clip();
    for (let i=28; i<w; i+=54) line(c,i,0,i,h,'rgba(110,100,115,.10)',0.7);
    for (let i=16; i<h; i+=54) line(c,0,i,w,i,'rgba(110,100,115,.10)',0.7);
    c.rotate(Math.atan(0.1485));
    c.translate(-140,-240);
    c.fillStyle = gradient(c.createRadialGradient(773,369,0,773,369,555),[
      [0,'rgba(118,63,41,.35)'],[.35,'rgba(108,51,32,.18)'],[.7,'rgba(91,44,31,.06)'],[1,'rgba(95,48,36,0)']]);
    c.fillRect(180,0,1200,960);
    c.fillStyle = 'rgba(146,76,54,.21)';
    const zeta = new Path2D('M491 520C491 538 502 544 512 534C519 527 520 521 531 524C548 527 542 546 515 550C497 575 482 607 481 625C480 636 486 641 500 646C529 657 524 682 495 702L488 697C501 678 502 672 482 664C459 656 452 648 454 627C456 601 475 572 496 549C469 546 469 522 491 520Z');
    const parentheses = new Path2D('M610 527L608 538C580 556 565 598 564 633C563 654 567 670 579 678L577 688C544 678 533 652 536 622C540 578 561 538 610 527ZM716 527C746 535 760 558 757 592C754 636 732 677 683 688L685 678C710 660 726 620 728 585C731 562 726 545 714 537Z');
    const s = new Path2D('M685 583C685 590 677 595 665 595C663 583 661 577 650 577C641 577 636 583 637 591C638 602 652 605 662 610C676 617 683 628 677 642C671 658 655 665 635 664C612 664 602 656 603 644C603 637 610 631 622 630C622 644 624 654 638 654C649 654 657 647 656 638C655 630 646 626 634 621C618 615 611 607 613 593C616 575 632 567 651 567C674 567 686 573 685 583Z');
    c.fill(zeta);
    c.fill(parentheses);
    c.fill(s);
    c.fillRect(774,575,76,12);
    c.fillRect(774,612,76,12);
    fittedText(c,'0','italic bold 190px "Times New Roman", serif',865,536,94,129,c.fillStyle);
    c.fillStyle = 'rgba(209,176,134,.25)';
    c.fill(new Path2D('M868 580H898V735Q898 751 912 751H936V770H811V751H837Q853 751 853 736V608Q828 644 814 635Q806 630 805 616Q835 606 868 580Z'));
    fittedText(c,'/','bold 400px Georgia, serif',881,582,195,315,'rgba(209,176,134,.23)');
    fittedText(c,'2','bold 300px Georgia, serif',1002,707,160,188,'rgba(209,176,134,.22)');
    c.restore();
  }

  function halo(c) {
    c.save();
    c.beginPath();
    c.arc(cx,cy,radius,0,tau);
    c.clip();
    c.beginPath();
    c.moveTo(1130,-50); c.lineTo(1900,-50); c.lineTo(1880,60);
    c.lineTo(1850,320); c.lineTo(1840,910); c.lineTo(1130,910); c.clip();
    c.fillStyle = stocks.paper;
    c.fillRect(1150,-50,925,915);
    c.fillStyle = gradient(c.createRadialGradient(cx,cy,0,cx,cy,radius),[
      [0,'#f7eee1'],[.42,'rgba(247,238,225,.78)'],[.72,'rgba(238,226,211,.32)'],[1,'rgba(172,150,124,.43)']]);
    c.fillRect(1150,-50,925,915);
    for (const r of [160,293,387,438]) ring(c,cx,cy,r,'rgba(91,75,65,.23)',0,tau,.8);
    for (let i=0; i<72; i++) {
      const a = i*tau/72;
      line(c,cx+(radius-2)*Math.cos(a),cy+(radius-2)*Math.sin(a),
        cx+(radius-(i%3===0?12:5))*Math.cos(a),cy+(radius-(i%3===0?12:5))*Math.sin(a),'rgba(96,79,67,.25)',.85);
    }
    c.restore();
    ring(c,cx,cy,640,'rgba(229,189,111,.54)',1.49,3.71,.95);
    ring(c,2340,369,474,'rgba(226,186,108,.61)',1.52,4.09,.85);
    ring(c,1964,317,228,'rgba(229,197,127,.55)',4.45,5.77,.8);
    c.fillStyle = '#696056';
    c.font = '7.8px ' + mono;
    c.fillText('STEPANOV · FOURIER · θ-LIFTS',1376,89.5);
    for (let i=0;i<220;i++) {
      const a = random()*tau, r = Math.sqrt(random());
      const x = 2072+Math.cos(a)*r*155, y = 310+Math.sin(a)*r*163;
      const size = .25+random()**4*1.6;
      c.fillStyle = 'rgba(245,228,205,' + (0.07+random()*.54) + ')';
      c.fillRect(x,y,size,size);
    }
  }

  let paperSeed, slabSeed;

  function prepare(c) {
    stocks.paper = stock(c,[239,228,212],4.3);
    stocks.ink = stock(c,[12,9,15],4.7);
    stocks.etching = stock(c,[240,231,215],7.3);
    paperSeed = seed;
  }

  function background(c, {paper, slab, typography}) {
    c.clearRect(0,0,2816,1024);
    if (paper) {
      c.fillStyle = '#f2ede4';
      c.fillRect(0,0,2816,1024);
      c.fillStyle = stocks.paper;
      c.fillRect(0,0,2816,1024);
    }
    if (typography) sideLegend(c);
    if (paper) {
      seed = paperSeed;
      swatches(c);
      slabSeed = seed;
    }
    if (slab) {
      seed = slabSeed;
      board(c);
      halo(c);
    }
    if (typography) heading(c);
  }

  function heading(c) {
    c.font = '9px ' + mono;
    c.fillStyle = '#cd704b';
    c.fillText('1859 — 2026',310,761.5);
    fittedText(c,'THE CRITICAL LINE','bold 53px Georgia, serif',310,776.5,481,36,'#f8f4e9');
    c.font = '9.5px ' + mono;
    c.fillStyle = '#cec7c7';
    const technical = ['ζ(s) = 0','·','Re(s) = ½','·','LEAN 4','·','17M LOC','·','03 AXIOMS'];
    const x = [310,372,391.5,458,479.5,532,550,607,627];
    technical.forEach((word,i) => c.fillText(word,x[i],844));
  }

  function slabLines(c) {
    line(c,1613.5,17,1613.5,1024,'rgba(255,255,241,.48)',.85);
    line(c,1879.5,24,1879.5,1024,'rgba(255,250,233,.57)',.9);
    line(c,2340,24,2340,1024,'rgba(205,174,116,.50)',.8);
    c.strokeStyle = 'rgba(255,251,237,.56)';
    c.lineWidth = .9;
    c.strokeRect(1360,58.5,660,853.5);
    ring(c,cx,cy,radius,'rgba(255,253,239,.93)',-1.12,2.669,1.2);
  }

  function engravings(c, copper, wood) {
    c.save();
    c.shadowColor = 'rgba(17,12,16,.40)';
    c.shadowBlur = 18;
    c.shadowOffsetY = 7;
    c.fillStyle = stocks.etching;
    c.fillRect(1880,377.5,242,332);
    c.fillStyle = stocks.ink;
    c.fillRect(907.5,740.5,331.5,182);
    c.restore();
    c.save();
    c.beginPath();
    c.rect(1881,378.5,240,330);
    c.clip();
    c.fillStyle = 'rgba(255,250,237,.12)';
    c.fillRect(1881,378.5,240,330);
    for (let x=1880.5;x<2122;x+=16) line(c,x,378,x,710,'rgba(119,100,75,.12)',.7);
    for (let y=377.5;y<710;y+=16) line(c,1880,y,2122,y,'rgba(119,100,75,.12)',.7);
    if (copper.complete && copper.naturalWidth) c.drawImage(copper,1881,379);
    line(c,1975,594.5,2122,594.5,'rgba(196,76,47,.83)',.85);
    ring(c,cx,cy,radius,'rgba(255,252,237,.75)',0,1,.95);
    c.font = '8px ' + mono;
    c.textAlign = 'right';
    c.fillStyle = '#30271e';
    c.fillText('FIG. 02 // COPPERPLATE',2112,395);
    c.restore();
    c.strokeStyle = '#554234';
    c.lineWidth = 1;
    c.strokeRect(1880.5,378,241.5,331.5);
    for (const x of [1880.5,2121.5]) for (const y of [378,709.5]) {
      line(c,x,y,x+(x<2000?7:-7),y,'#c56f49',1.35);
      line(c,x,y,x,y+(y<500?7:-7),'#c56f49',1.35);
    }
    for (let x=907.5;x<1239;x+=16) line(c,x,741,x,922,'rgba(141,126,142,.11)',.8);
    for (let y=740.5;y<923;y+=16) line(c,908,y,1239,y,'rgba(141,126,142,.11)',.8);
    if (wood.complete && wood.naturalWidth) c.drawImage(wood,909,742);
    c.lineWidth = 1.25;
    c.strokeStyle = '#dab47f';
    c.strokeRect(907.7,740.7,331.5,181.8);
  }

  function formula(c) {
    c.fillStyle = gradient(c.createLinearGradient(1300,0,1925,0),[
      [0,'rgba(12,10,12,0)'],[.26,'rgba(12,10,12,.39)'],[.73,'rgba(12,10,12,.39)'],[1,'rgba(12,10,12,0)']]);
    c.fillRect(1300,860,625,164);
    fittedText(c,'Re(s) = ½','bold 58px Georgia, serif',1494,905.5,239,48,'#fffaf0');
    c.fillStyle = '#fff5de';
    for (const x of [1416,1448,1779,1811]) {
      c.beginPath(); c.arc(x,928.5,4.5,0,tau); c.fill();
    }
  }
  function overlay(c, {slab, typography, engravings: showEngravings}, copper, wood) {
    c.clearRect(0,0,2816,1024);
    if (slab) slabLines(c);
    if (showEngravings) engravings(c, copper, wood);
    if (typography) formula(c);
  }

  return {prepare, background, overlay};
})();
