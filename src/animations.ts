export interface StepAnimator {
  element: SVGSVGElement;
  update: (progress: number) => void;
}

const SVG_NS = 'http://www.w3.org/2000/svg';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function seg(p: number, start: number, end: number): number {
  if (end <= start) return p >= end ? 1 : 0;
  return clamp01((p - start) / (end - start));
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeOut(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function lerpColor(hexA: string, hexB: string, t: number): string {
  const c = clamp01(t);
  const parse = (h: string): [number, number, number] => {
    const clean = h.replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16),
      parseInt(clean.slice(2, 4), 16),
      parseInt(clean.slice(4, 6), 16),
    ];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  const r = Math.round(lerp(r1, r2, c));
  const g = Math.round(lerp(g1, g2, c));
  const b = Math.round(lerp(b1, b2, c));
  return `rgb(${r}, ${g}, ${b})`;
}

function svgEl<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number> = {},
  children: Array<SVGElement | Text> = [],
): SVGElementTagNameMap[K] {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) {
    node.setAttribute(k, String(v));
  }
  for (const child of children) {
    node.appendChild(child);
  }
  return node;
}

function createStage(idPrefix: string): SVGSVGElement {
  return svgEl('svg', {
    viewBox: '0 0 420 260',
    class: 'step-svg',
    role: 'img',
    'data-step-svg': idPrefix,
  });
}

function addBackdrop(svg: SVGSVGElement, idPrefix: string, counterY = 212): void {
  const defs = svgEl('defs', {}, [
    svgEl('linearGradient', { id: `${idPrefix}-bg`, x1: '0', y1: '0', x2: '0', y2: '1' }, [
      svgEl('stop', { offset: '0%', 'stop-color': '#FDF7ED' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#F5E8D5' }),
    ]),
    svgEl('linearGradient', { id: `${idPrefix}-counter`, x1: '0', y1: '0', x2: '0', y2: '1' }, [
      svgEl('stop', { offset: '0%', 'stop-color': '#E4CCB0' }),
      svgEl('stop', { offset: '100%', 'stop-color': '#D2B390' }),
    ]),
  ]);
  svg.append(
    defs,
    svgEl('rect', { x: 0, y: 0, width: 420, height: 260, rx: 14, fill: `url(#${idPrefix}-bg)` }),
    svgEl('rect', { x: 0, y: counterY, width: 420, height: 260 - counterY, fill: `url(#${idPrefix}-counter)` }),
    svgEl('line', { x1: 0, y1: counterY, x2: 420, y2: counterY, stroke: '#C6A37D', 'stroke-width': 2 }),
  );
}

/* -------------------------------------------------------------------------- */
/* STEP 1: Preheat oven & butter + line the loaf tin                          */
/* -------------------------------------------------------------------------- */
function buildStep1(): StepAnimator {
  const svg = createStage('s1');
  addBackdrop(svg, 's1', 214);

  // Mini Oven panel (left)
  const ovenGroup = svgEl('g', { transform: 'translate(24, 28)' });
  const ovenBox = svgEl('rect', {
    x: 0,
    y: 0,
    width: 122,
    height: 152,
    rx: 12,
    fill: '#3A2A22',
    stroke: '#261A14',
    'stroke-width': 2,
  });
  const dialFace = svgEl('circle', { cx: 32, cy: 26, r: 14, fill: '#F7EFE4', stroke: '#8E735B', 'stroke-width': 2 });
  const dialPointer = svgEl('line', {
    x1: 32,
    y1: 26,
    x2: 32,
    y2: 14,
    stroke: '#D95D24',
    'stroke-width': 2.8,
    'stroke-linecap': 'round',
  });
  const tempBadge = svgEl('rect', { x: 54, y: 14, width: 56, height: 24, rx: 6, fill: '#221712' });
  const tempText = svgEl(
    'text',
    {
      x: 82,
      y: 30,
      'text-anchor': 'middle',
      fill: '#F7B74F',
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '11',
      'font-weight': '600',
    },
    [document.createTextNode('20°C')],
  );
  const ovenWindow = svgEl('rect', {
    x: 12,
    y: 50,
    width: 98,
    height: 86,
    rx: 8,
    fill: '#231814',
    stroke: '#6B5242',
    'stroke-width': 2,
  });
  const ovenGlow = svgEl('rect', {
    x: 14,
    y: 52,
    width: 94,
    height: 82,
    rx: 6,
    fill: '#E86A24',
    opacity: 0,
  });
  const coilTop = svgEl('path', {
    d: 'M 22 64 Q 35 58 48 64 T 74 64 T 100 64',
    fill: 'none',
    stroke: '#5C4337',
    'stroke-width': 3.5,
    'stroke-linecap': 'round',
  });
  const coilBot = svgEl('path', {
    d: 'M 22 124 Q 35 118 48 124 T 74 124 T 100 124',
    fill: 'none',
    stroke: '#5C4337',
    'stroke-width': 3.5,
    'stroke-linecap': 'round',
  });
  const heatWaves = svgEl('g', { opacity: 0 }, [
    svgEl('path', {
      d: 'M 40 108 Q 36 96 42 86 T 40 72',
      fill: 'none',
      stroke: '#FFD28E',
      'stroke-width': 2,
      'stroke-linecap': 'round',
    }),
    svgEl('path', {
      d: 'M 62 110 Q 58 96 64 85 T 62 72',
      fill: 'none',
      stroke: '#FFD28E',
      'stroke-width': 2,
      'stroke-linecap': 'round',
    }),
    svgEl('path', {
      d: 'M 84 108 Q 80 96 86 86 T 84 72',
      fill: 'none',
      stroke: '#FFD28E',
      'stroke-width': 2,
      'stroke-linecap': 'round',
    }),
  ]);
  ovenGroup.append(ovenBox, dialFace, dialPointer, tempBadge, tempText, ovenWindow, ovenGlow, coilTop, coilBot, heatWaves);

  // Loaf tin (right)
  const tinGroup = svgEl('g', {});
  // Shadow
  const tinShadow = svgEl('ellipse', { cx: 282, cy: 215, rx: 105, ry: 12, fill: 'rgba(65, 40, 20, 0.18)' });
  // Back rim / inside of tin
  const tinBack = svgEl('polygon', {
    points: '188,132 376,132 362,208 202,208',
    fill: '#5D6670',
    stroke: '#3F464D',
    'stroke-width': 2,
  });
  const tinInnerFloor = svgEl('polygon', {
    points: '206,184 358,184 350,204 214,204',
    fill: '#757F8A',
  });
  // Butter sheen inside tin
  const butterSheen = svgEl('polygon', {
    points: '193,136 371,136 359,205 205,205',
    fill: '#F7D269',
    opacity: 0,
  });
  // Butter pat moving around tin
  const butterPat = svgEl(
    'g',
    { opacity: 0 },
    [
      svgEl('rect', {
        x: -14,
        y: -9,
        width: 28,
        height: 18,
        rx: 4,
        fill: '#FFE07D',
        stroke: '#D9A732',
        'stroke-width': 1.8,
      }),
      svgEl('path', { d: 'M -10 -4 L 8 -4', stroke: '#FFF5C4', 'stroke-width': 2, 'stroke-linecap': 'round' }),
    ],
  );
  // Parchment paper sheet dropping in & folding
  const parchmentGroup = svgEl('g', { opacity: 0 });
  const parchmentBody = svgEl('polygon', {
    points: '192,135 372,135 360,204 204,204',
    fill: '#FAF2DF',
    stroke: '#D9C8AA',
    'stroke-width': 1.6,
  });
  const parchmentFlapL = svgEl('polygon', {
    points: '192,135 174,126 182,158 202,162',
    fill: '#F1E3C6',
    stroke: '#D5C2A2',
    'stroke-width': 1.4,
  });
  const parchmentFlapR = svgEl('polygon', {
    points: '372,135 390,126 382,158 362,162',
    fill: '#F1E3C6',
    stroke: '#D5C2A2',
    'stroke-width': 1.4,
  });
  parchmentGroup.append(parchmentBody, parchmentFlapL, parchmentFlapR);

  // Front face of loaf tin (covers front lip cleanly)
  const tinFront = svgEl('polygon', {
    points: '188,154 376,154 362,212 202,212',
    fill: '#8E99A4',
    stroke: '#464F57',
    'stroke-width': 2,
  });
  const tinRim = svgEl('rect', {
    x: 181,
    y: 128,
    width: 202,
    height: 9,
    rx: 4.5,
    fill: '#AEB7C2',
    stroke: '#464F57',
    'stroke-width': 1.8,
  });
  const tinLabel = svgEl(
    'text',
    {
      x: 282,
      y: 190,
      'text-anchor': 'middle',
      fill: '#394149',
      'font-family': 'Plus Jakarta Sans, sans-serif',
      'font-size': '10.5',
      'font-weight': '600',
    },
    [document.createTextNode('8.5 × 22 cm')],
  );

  tinGroup.append(tinShadow, tinBack, tinInnerFloor, butterSheen, parchmentGroup, tinFront, tinRim, tinLabel, butterPat);
  svg.append(ovenGroup, tinGroup);

  return {
    element: svg,
    update(p: number) {
      const p1 = easeInOut(seg(p, 0.02, 0.34));
      const angle = lerp(-120, 45, p1);
      dialPointer.setAttribute('transform', `rotate(${angle} 32 26)`);
      const tempVal = Math.round(lerp(20, 180, p1));
      tempText.textContent = `${tempVal}°C`;

      const heatAlpha = p1 * 0.42;
      ovenGlow.setAttribute('opacity', heatAlpha.toFixed(3));
      const coilColor = lerpColor('#5C4337', '#FF7B29', p1);
      coilTop.setAttribute('stroke', coilColor);
      coilBot.setAttribute('stroke', coilColor);
      const shimmer = p > 0.15 ? 0.55 + 0.35 * Math.sin(p * Math.PI * 10) : 0;
      heatWaves.setAttribute('opacity', (p1 * shimmer).toFixed(3));
      heatWaves.setAttribute('transform', `translate(0, ${-3 * Math.sin(p * Math.PI * 8)})`);

      // Phase 2: Butter greasing
      const p2 = seg(p, 0.34, 0.67);
      if (p2 > 0 && p2 < 1) {
        butterPat.setAttribute('opacity', '1');
        const loop = p2 * Math.PI * 2;
        const bx = 282 + Math.cos(loop) * 70;
        const by = 148 + Math.sin(loop) * 16;
        butterPat.setAttribute('transform', `translate(${bx.toFixed(1)}, ${by.toFixed(1)}) rotate(${Math.sin(loop) * 10})`);
      } else {
        butterPat.setAttribute('opacity', '0');
      }
      butterSheen.setAttribute('opacity', (easeOut(p2) * 0.52).toFixed(3));

      // Phase 3: Parchment dropping in
      const p3 = easeOut(seg(p, 0.66, 0.94));
      parchmentGroup.setAttribute('opacity', p3 > 0 ? clamp01(p3 * 2.5).toFixed(3) : '0');
      const dropY = lerp(-85, 0, p3);
      parchmentGroup.setAttribute('transform', `translate(0, ${dropY.toFixed(1)})`);
    },
  };
}

/* -------------------------------------------------------------------------- */
/* STEP 2: Whisk dry spiced ingredients                                       */
/* -------------------------------------------------------------------------- */
function buildStep2(): StepAnimator {
  const svg = createStage('s2');
  addBackdrop(svg, 's2', 216);

  const bowlShadow = svgEl('ellipse', { cx: 210, cy: 216, rx: 94, ry: 12, fill: 'rgba(65, 40, 20, 0.16)' });
  const bowlInner = svgEl('ellipse', { cx: 210, cy: 136, rx: 102, ry: 22, fill: '#E8DAC8', stroke: '#8C6247', 'stroke-width': 2.5 });

  // Dry ingredients inside bowl
  const flourMound = svgEl('path', {
    d: 'M 122 146 Q 210 100 298 146 Q 210 165 122 146 Z',
    fill: '#FFFBF2',
    opacity: 0,
  });
  const spiceLayer = svgEl('g', { opacity: 0 }, [
    svgEl('ellipse', { cx: 210, cy: 128, rx: 46, ry: 10, fill: '#B55727', opacity: 0.78 }), // cinnamon
    svgEl('ellipse', { cx: 185, cy: 132, rx: 22, ry: 7, fill: '#D9A03B', opacity: 0.85 }), // ginger
    svgEl('ellipse', { cx: 238, cy: 132, rx: 18, ry: 6, fill: '#7B824A', opacity: 0.8 }), // cardamom
  ]);
  const blendedDry = svgEl('path', {
    d: 'M 120 144 Q 210 116 300 144 Q 210 162 120 144 Z',
    fill: '#F2DCC0',
    opacity: 0,
  });

  // Falling flour & spice particles
  const flourStream = svgEl('path', {
    d: 'M 210 18 L 195 125 L 225 125 Z',
    fill: '#FFFDF7',
    opacity: 0,
  });
  const spiceDrops = svgEl('g', { opacity: 0 });
  const spiceColors = ['#A0461E', '#D9A03B', '#7B824A', '#FFFFFF', '#A0461E', '#D9A03B'];
  for (let i = 0; i < 18; i++) {
    const x = 162 + ((i * 19) % 96);
    const y = 32 + ((i * 23) % 72);
    spiceDrops.appendChild(svgEl('circle', { cx: x, cy: y, r: (i % 3) + 2, fill: spiceColors[i % spiceColors.length]! }));
  }

  // Front of bowl
  const bowlFront = svgEl('path', {
    d: 'M 108 136 C 110 202, 152 216, 210 216 C 268 216, 310 202, 312 136 Q 210 158 108 136 Z',
    fill: '#F7EFE2',
    stroke: '#8C6247',
    'stroke-width': 2.5,
  });
  const bowlStripe = svgEl('path', {
    d: 'M 118 164 Q 210 184 302 164',
    fill: 'none',
    stroke: '#D95D24',
    'stroke-width': 3.5,
    'stroke-linecap': 'round',
    opacity: 0.7,
  });

  // Balloon whisk
  const whisk = svgEl('g', { transform: 'translate(210, 75)' }, [
    svgEl('rect', { x: -5, y: -72, width: 10, height: 52, rx: 5, fill: '#9A633C', stroke: '#5C3920', 'stroke-width': 1.6 }),
    svgEl('path', {
      d: 'M 0 -20 C -18 5, -20 35, 0 42 C 20 35, 18 5, 0 -20 Z',
      fill: 'none',
      stroke: '#64707D',
      'stroke-width': 2.2,
    }),
    svgEl('path', {
      d: 'M 0 -20 C -9 6, -10 34, 0 42 C 10 34, 9 6, 0 -20 Z',
      fill: 'none',
      stroke: '#85929E',
      'stroke-width': 1.8,
    }),
    svgEl('line', { x1: 0, y1: -20, x2: 0, y2: 42, stroke: '#64707D', 'stroke-width': 1.6 }),
  ]);

  // Flour puff rings when whisking
  const puffs = svgEl('g', { opacity: 0 }, [
    svgEl('circle', { cx: 155, cy: 112, r: 10, fill: '#FFFDF8', opacity: 0.7 }),
    svgEl('circle', { cx: 266, cy: 110, r: 12, fill: '#FFFDF8', opacity: 0.7 }),
    svgEl('circle', { cx: 210, cy: 96, r: 8, fill: '#F7E7CE', opacity: 0.7 }),
  ]);

  // Label tags
  const labelSpices = svgEl(
    'text',
    {
      x: 210,
      y: 28,
      'text-anchor': 'middle',
      fill: '#7A4B2C',
      'font-family': 'Plus Jakarta Sans, sans-serif',
      'font-size': '11.5',
      'font-weight': '600',
      opacity: 0,
    },
    [document.createTextNode('cinnamon · ginger · cardamom · salt')],
  );

  svg.append(
    bowlShadow,
    bowlInner,
    flourMound,
    spiceLayer,
    blendedDry,
    flourStream,
    spiceDrops,
    whisk,
    puffs,
    bowlFront,
    bowlStripe,
    labelSpices,
  );

  return {
    element: svg,
    update(p: number) {
      // Phase 1: Flour falls in
      const p1 = seg(p, 0.0, 0.35);
      const streamOpacity = p1 > 0.05 && p1 < 0.85 ? Math.sin(p1 * Math.PI) * 0.85 : 0;
      flourStream.setAttribute('opacity', streamOpacity.toFixed(3));
      const moundScale = easeOut(clamp01(p1 * 1.2));
      flourMound.setAttribute('opacity', moundScale > 0 ? '1' : '0');
      flourMound.setAttribute('transform', `translate(210, 146) scale(1, ${lerp(0.2, 1, moundScale)}) translate(-210, -146)`);

      // Phase 2: Spices sprinkle in
      const p2 = seg(p, 0.33, 0.65);
      if (p2 > 0 && p2 < 0.95) {
        spiceDrops.setAttribute('opacity', Math.sin(p2 * Math.PI).toFixed(3));
        spiceDrops.setAttribute('transform', `translate(0, ${lerp(-18, 28, p2).toFixed(1)})`);
      } else {
        spiceDrops.setAttribute('opacity', '0');
      }
      labelSpices.setAttribute('opacity', p2 > 0.05 && p2 < 0.98 ? '0.95' : '0');

      // Phase 3: Whisk blends everything
      const p3 = seg(p, 0.62, 1.0);
      spiceLayer.setAttribute('opacity', clamp01(easeOut(p2) * (1 - p3 * 1.1)).toFixed(3));
      blendedDry.setAttribute('opacity', easeInOut(p3).toFixed(3));
      flourMound.setAttribute('opacity', clamp01(moundScale * (1 - p3 * 0.8)).toFixed(3));

      if (p3 > 0) {
        const swirl = p3 * Math.PI * 6;
        const wx = 210 + Math.sin(swirl) * 42;
        const wy = 98 + Math.cos(swirl * 2) * 8;
        const rot = Math.cos(swirl) * 14;
        whisk.setAttribute('transform', `translate(${wx.toFixed(1)}, ${wy.toFixed(1)}) rotate(${rot.toFixed(1)})`);
        puffs.setAttribute('opacity', (Math.sin(p3 * Math.PI) * 0.75).toFixed(3));
        puffs.setAttribute('transform', `translate(0, ${(-10 * p3).toFixed(1)})`);
      } else {
        whisk.setAttribute('transform', `translate(210, ${lerp(20, 82, easeOut(p1)).toFixed(1)})`);
        puffs.setAttribute('opacity', '0');
      }
    },
  };
}

/* -------------------------------------------------------------------------- */
/* STEP 3: Beat eggs & sugar, stir in butter, oil & buttermilk                */
/* -------------------------------------------------------------------------- */
function buildStep3(): StepAnimator {
  const svg = createStage('s3');
  addBackdrop(svg, 's3', 216);

  const bowlShadow = svgEl('ellipse', { cx: 215, cy: 216, rx: 90, ry: 12, fill: 'rgba(65, 40, 20, 0.16)' });
  const glassBack = svgEl('ellipse', {
    cx: 215,
    cy: 132,
    rx: 95,
    ry: 20,
    fill: 'rgba(255, 255, 255, 0.45)',
    stroke: '#8EA2AD',
    'stroke-width': 2.2,
  });

  // Sugar & Egg contents inside glass bowl
  const eggBase = svgEl('path', {
    d: 'M 136 164 Q 215 180 294 164 L 278 202 Q 215 216 152 202 Z',
    fill: '#F7C948',
    opacity: 0,
  });
  const sugarPile = svgEl('path', {
    d: 'M 172 178 Q 215 154 258 178 Q 215 190 172 178 Z',
    fill: '#B57235',
    opacity: 0,
  });
  const wetLiquid = svgEl('path', {
    d: 'M 128 150 Q 215 166 302 150 L 285 202 Q 215 218 145 202 Z',
    fill: '#D9913B',
    opacity: 0,
  });

  // Dropping eggs
  const egg1 = svgEl('g', { opacity: 0 }, [
    svgEl('ellipse', { cx: 0, cy: 0, rx: 14, ry: 10, fill: '#FFFDF7', opacity: 0.9 }),
    svgEl('circle', { cx: 0, cy: 0, r: 7, fill: '#F59E0B' }),
  ]);
  const egg2 = svgEl('g', { opacity: 0 }, [
    svgEl('ellipse', { cx: 0, cy: 0, rx: 14, ry: 10, fill: '#FFFDF7', opacity: 0.9 }),
    svgEl('circle', { cx: 0, cy: 0, r: 7, fill: '#F59E0B' }),
  ]);

  // Pour streams for butter, oil, buttermilk
  const pourStream = svgEl('path', {
    d: 'M 86 78 Q 140 82 178 152',
    fill: 'none',
    stroke: '#F7C844',
    'stroke-width': 7,
    'stroke-linecap': 'round',
    opacity: 0,
  });
  const pitcher = svgEl('g', { opacity: 0 }, [
    svgEl('path', { d: 'M -20 -16 L 16 -16 L 12 18 L -16 18 Z', fill: '#FFFFFF', stroke: '#7E8E99', 'stroke-width': 2 }),
    svgEl('rect', { x: -13, y: -6, width: 22, height: 20, fill: '#F7C844', opacity: 0.85 }),
  ]);
  const pourTag = svgEl(
    'text',
    {
      x: 215,
      y: 34,
      'text-anchor': 'middle',
      fill: '#70472C',
      'font-family': 'Plus Jakarta Sans, sans-serif',
      'font-size': '12',
      'font-weight': '700',
      opacity: 0,
    },
    [document.createTextNode('Melted butter')],
  );

  // Whisk
  const whisk = svgEl('g', { transform: 'translate(215, 92)' }, [
    svgEl('rect', { x: -4.5, y: -68, width: 9, height: 48, rx: 4.5, fill: '#9A633C', stroke: '#5C3920', 'stroke-width': 1.5 }),
    svgEl('path', {
      d: 'M 0 -20 C -16 5, -18 32, 0 38 C 18 32, 16 5, 0 -20 Z',
      fill: 'none',
      stroke: '#64707D',
      'stroke-width': 2,
    }),
    svgEl('line', { x1: 0, y1: -20, x2: 0, y2: 38, stroke: '#64707D', 'stroke-width': 1.6 }),
  ]);

  // Glass bowl front shine
  const glassFront = svgEl('path', {
    d: 'M 120 132 C 122 198, 162 216, 215 216 C 268 216, 308 198, 310 132 Q 215 152 120 132 Z',
    fill: 'rgba(255, 255, 255, 0.22)',
    stroke: '#8EA2AD',
    'stroke-width': 2.5,
  });
  const glassGlint = svgEl('path', {
    d: 'M 134 148 C 136 180, 152 196, 174 202',
    fill: 'none',
    stroke: 'rgba(255,255,255,0.75)',
    'stroke-width': 3.5,
    'stroke-linecap': 'round',
  });

  svg.append(
    bowlShadow,
    glassBack,
    eggBase,
    sugarPile,
    wetLiquid,
    egg1,
    egg2,
    pourStream,
    pitcher,
    whisk,
    glassFront,
    glassGlint,
    pourTag,
  );

  return {
    element: svg,
    update(p: number) {
      // Phase 1: Eggs & brown sugar drop in
      const p1 = seg(p, 0.0, 0.3);
      if (p1 > 0 && p1 < 0.8) {
        const drop1 = easeInOut(clamp01(p1 * 1.8));
        egg1.setAttribute('opacity', (1 - clamp01((p1 - 0.5) * 4)).toFixed(3));
        egg1.setAttribute('transform', `translate(194, ${lerp(52, 164, drop1).toFixed(1)})`);
        const drop2 = easeInOut(clamp01((p1 - 0.12) * 1.8));
        egg2.setAttribute('opacity', p1 > 0.12 ? (1 - clamp01((p1 - 0.6) * 4)).toFixed(3) : '0');
        egg2.setAttribute('transform', `translate(234, ${lerp(48, 164, drop2).toFixed(1)})`);
      } else {
        egg1.setAttribute('opacity', '0');
        egg2.setAttribute('opacity', '0');
      }
      eggBase.setAttribute('opacity', easeOut(clamp01(p1 * 1.4)).toFixed(3));
      sugarPile.setAttribute('opacity', clamp01(seg(p, 0.15, 0.32) * (1 - seg(p, 0.34, 0.52))).toFixed(3));

      // Phase 2: Beat eggs + sugar into caramel emulsion
      const p2 = seg(p, 0.3, 0.58);
      const p3 = seg(p, 0.58, 1.0);
      const whiskActive = p2 > 0 || p3 > 0;
      if (whiskActive) {
        const freq = p2 > 0 && p3 === 0 ? p2 * Math.PI * 6 : (p2 + p3) * Math.PI * 5;
        const wx = 215 + Math.sin(freq) * 34;
        const wy = 104 + Math.cos(freq * 2) * 6;
        whisk.setAttribute('transform', `translate(${wx.toFixed(1)}, ${wy.toFixed(1)}) rotate(${(Math.cos(freq) * 12).toFixed(1)})`);
      } else {
        whisk.setAttribute('transform', 'translate(215, 62)');
      }

      const mixedColor = lerpColor('#F7C948', '#D9913B', p2);
      eggBase.setAttribute('fill', mixedColor);

      // Phase 3: Butter, Oil, Buttermilk pours
      if (p3 > 0) {
        wetLiquid.setAttribute('opacity', easeOut(clamp01(p3 * 1.3)).toFixed(3));
        const liqFill = p3 < 0.35 ? lerpColor('#D9913B', '#E5A83B', p3 / 0.35)
          : p3 < 0.7 ? lerpColor('#E5A83B', '#E8BA55', (p3 - 0.35) / 0.35)
          : lerpColor('#E8BA55', '#EFE0BA', (p3 - 0.7) / 0.3);
        wetLiquid.setAttribute('fill', liqFill);

        let streamCol = '#F5C43D';
        let label = '+ Melted butter (50 g)';
        let sub = seg(p3, 0.0, 0.34);
        if (p3 >= 0.34 && p3 < 0.67) {
          streamCol = '#E5B24C';
          label = '+ Vegetable oil (60 ml)';
          sub = seg(p3, 0.34, 0.67);
        } else if (p3 >= 0.67) {
          streamCol = '#FFF9EC';
          label = '+ Buttermilk (120 ml)';
          sub = seg(p3, 0.67, 1.0);
        }
        const arcAlpha = Math.sin(sub * Math.PI);
        pitcher.setAttribute('opacity', clamp01(arcAlpha * 1.6).toFixed(3));
        pitcher.setAttribute('transform', `translate(78, 72) rotate(${lerp(0, 48, Math.sin(sub * Math.PI)).toFixed(1)})`);
        const inner = pitcher.querySelector('rect');
        if (inner) inner.setAttribute('fill', streamCol);
        pourStream.setAttribute('stroke', streamCol);
        pourStream.setAttribute('opacity', clamp01(arcAlpha * 1.3).toFixed(3));
        pourTag.textContent = label;
        pourTag.setAttribute('opacity', clamp01(arcAlpha * 2).toFixed(3));
      } else {
        wetLiquid.setAttribute('opacity', '0');
        pitcher.setAttribute('opacity', '0');
        pourStream.setAttribute('opacity', '0');
        pourTag.setAttribute('opacity', '0');
      }
    },
  };
}

/* -------------------------------------------------------------------------- */
/* STEP 4: Pour wet into dry, blend, fold in carrots & walnuts                */
/* -------------------------------------------------------------------------- */
function buildStep4(): StepAnimator {
  const svg = createStage('s4');
  addBackdrop(svg, 's4', 216);

  const bowlShadow = svgEl('ellipse', { cx: 235, cy: 216, rx: 92, ry: 12, fill: 'rgba(65, 40, 20, 0.16)' });
  const bowlInner = svgEl('ellipse', { cx: 235, cy: 138, rx: 100, ry: 22, fill: '#E8DAC8', stroke: '#8C6247', 'stroke-width': 2.5 });

  // Batter surface inside bowl
  const batter = svgEl('path', {
    d: 'M 145 144 Q 235 124 325 144 Q 235 162 145 144 Z',
    fill: '#F2DCC0',
  });

  // Tilting wet pitcher on left
  const wetBowl = svgEl('g', { transform: 'translate(76, 66)' }, [
    svgEl('path', { d: 'M -34 -10 C -30 22, 26 22, 30 -10 Z', fill: '#F7EFE2', stroke: '#8E99A4', 'stroke-width': 2 }),
    svgEl('ellipse', { cx: -2, cy: -10, rx: 32, ry: 7, fill: '#EAD39C', stroke: '#8E99A4', 'stroke-width': 1.5 }),
  ]);
  const wetPour = svgEl('path', {
    d: 'M 102 64 Q 168 72 195 138',
    fill: 'none',
    stroke: '#EAD39C',
    'stroke-width': 10,
    'stroke-linecap': 'round',
    opacity: 0,
  });

  // Grated carrots & chopped walnuts falling
  const bitsGroup = svgEl('g', { opacity: 0 });
  for (let i = 0; i < 16; i++) {
    const x = 185 + ((i * 21) % 100);
    const y = 30 + ((i * 17) % 62);
    if (i % 3 === 0) {
      bitsGroup.appendChild(svgEl('circle', { cx: x, cy: y, r: 4.5, fill: '#8B5A2B', stroke: '#5C3818', 'stroke-width': 1 }));
    } else {
      bitsGroup.appendChild(
        svgEl('rect', {
          x,
          y,
          width: 11,
          height: 3.4,
          rx: 1.7,
          fill: '#EC681E',
          transform: `rotate(${(i * 35) % 90} ${x} ${y})`,
        }),
      );
    }
  }

  // Batter flecks once folded in
  const batterFlecks = svgEl('g', { opacity: 0 });
  for (let i = 0; i < 16; i++) {
    const x = 166 + ((i * 23) % 136);
    const y = 138 + ((i * 7) % 14);
    if (i % 4 === 0) {
      batterFlecks.appendChild(svgEl('circle', { cx: x, cy: y, r: 3.5, fill: '#7B4A21' }));
    } else {
      batterFlecks.appendChild(
        svgEl('rect', { x, y, width: 8, height: 2.5, rx: 1.2, fill: '#EB661D', transform: `rotate(${(i * 29) % 80} ${x} ${y})` }),
      );
    }
  }

  // Silicone spatula
  const spatula = svgEl('g', { transform: 'translate(240, 88)' }, [
    svgEl('rect', { x: -4, y: -70, width: 8, height: 55, rx: 4, fill: '#A86D42', stroke: '#5C3920', 'stroke-width': 1.4 }),
    svgEl('path', {
      d: 'M -12 -16 L 12 -16 L 14 20 C 14 28, -14 28, -12 20 Z',
      fill: '#D95D24',
      stroke: '#9B3A12',
      'stroke-width': 1.6,
    }),
  ]);

  const bowlFront = svgEl('path', {
    d: 'M 135 138 C 137 202, 178 216, 235 216 C 292 216, 333 202, 335 138 Q 235 158 135 138 Z',
    fill: '#F7EFE2',
    stroke: '#8C6247',
    'stroke-width': 2.5,
  });

  // Carrot graphic hint on right
  const carrotBadge = svgEl('g', { transform: 'translate(356, 56)', opacity: 0 }, [
    svgEl('path', { d: 'M -8 0 Q 0 -16 8 0 Z', fill: '#547A4B' }),
    svgEl('path', { d: 'M -10 0 L 10 0 L 2 44 Q 0 48 -2 44 Z', fill: '#EB661D', stroke: '#B94710', 'stroke-width': 1.5 }),
    svgEl('circle', { cx: 22, cy: 26, r: 9, fill: '#8B5A2B', stroke: '#5C3818', 'stroke-width': 1.5 }),
  ]);

  svg.append(bowlShadow, bowlInner, batter, batterFlecks, wetBowl, wetPour, bitsGroup, spatula, bowlFront, carrotBadge);

  return {
    element: svg,
    update(p: number) {
      const p1 = seg(p, 0.0, 0.38);
      const p2 = seg(p, 0.36, 0.66);
      const p3 = seg(p, 0.65, 1.0);

      // Phase 1: Pour wet into dry
      const tilt = p1 < 0.8 ? easeInOut(clamp01(p1 * 1.4)) * 48 : lerp(48, 0, seg(p1, 0.8, 1));
      wetBowl.setAttribute('transform', `translate(76, 66) rotate(${tilt.toFixed(1)})`);
      wetBowl.setAttribute('opacity', p1 < 0.96 ? '1' : lerp(1, 0.25, seg(p1, 0.96, 1)).toFixed(3));
      const streamVis = p1 > 0.12 && p1 < 0.84 ? Math.sin(seg(p1, 0.12, 0.84) * Math.PI) : 0;
      wetPour.setAttribute('opacity', clamp01(streamVis * 1.3).toFixed(3));

      // Batter transitions from dry flour to smooth caramel batter
      const blended = easeInOut(clamp01(p1 * 0.4 + p2 * 0.8));
      batter.setAttribute('fill', lerpColor('#F2DCC0', '#C98441', blended));

      // Phase 3: Carrots + walnuts rain & fold
      if (p3 > 0 && p3 < 0.65) {
        const drop = seg(p3, 0, 0.65);
        bitsGroup.setAttribute('opacity', Math.sin(drop * Math.PI).toFixed(3));
        bitsGroup.setAttribute('transform', `translate(0, ${lerp(-18, 42, drop).toFixed(1)})`);
      } else {
        bitsGroup.setAttribute('opacity', '0');
      }
      carrotBadge.setAttribute('opacity', p3 > 0.02 && p3 < 0.92 ? '0.95' : '0');
      batterFlecks.setAttribute('opacity', easeOut(seg(p3, 0.25, 0.78)).toFixed(3));

      // Spatula folding arcs during p2 & p3
      if (p2 > 0 || p3 > 0) {
        const foldPhase = p2 > 0 && p3 === 0 ? p2 * Math.PI * 3 : (p2 + p3) * Math.PI * 3.5;
        const sx = 235 + Math.sin(foldPhase) * 44;
        const sy = 104 + Math.cos(foldPhase) * 8;
        spatula.setAttribute('transform', `translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) rotate(${(Math.sin(foldPhase) * 18).toFixed(1)})`);
      } else {
        spatula.setAttribute('transform', 'translate(310, 82) rotate(12)');
      }
    },
  };
}

/* -------------------------------------------------------------------------- */
/* STEP 5: Scrape batter into the prepared loaf tin                           */
/* -------------------------------------------------------------------------- */
function buildStep5(): StepAnimator {
  const svg = createStage('s5');
  addBackdrop(svg, 's5', 214);

  // Prepared loaf tin (bottom right)
  const tinShadow = svgEl('ellipse', { cx: 282, cy: 215, rx: 98, ry: 12, fill: 'rgba(65, 40, 20, 0.17)' });
  const tinBack = svgEl('polygon', {
    points: '194,136 370,136 356,208 208,208',
    fill: '#FAF2DF',
    stroke: '#464F57',
    'stroke-width': 2,
  });
  const batterClip = svgEl('clipPath', { id: 's5-tin-clip' }, [
    svgEl('polygon', { points: '196,138 368,138 355,205 209,205' }),
  ]);
  const defs = svg.querySelector('defs')!;
  defs.appendChild(batterClip);

  const tinBatterGroup = svgEl('g', { 'clip-path': 'url(#s5-tin-clip)' });
  const tinBatterFill = svgEl('rect', { x: 192, y: 205, width: 180, height: 70, fill: '#C97B3A' });
  const tinBatterBits = svgEl('g', {});
  for (let i = 0; i < 18; i++) {
    const bx = 212 + ((i * 19) % 138);
    const by = 152 + ((i * 13) % 45);
    if (i % 4 === 0) {
      tinBatterBits.appendChild(svgEl('circle', { cx: bx, cy: by, r: 3.5, fill: '#73441D' }));
    } else {
      tinBatterBits.appendChild(svgEl('rect', { x: bx, y: by, width: 7, height: 2.5, rx: 1.2, fill: '#EB661D' }));
    }
  }
  tinBatterGroup.append(tinBatterFill, tinBatterBits);

  const tinFront = svgEl('polygon', {
    points: '194,158 370,158 356,212 208,212',
    fill: '#8E99A4',
    stroke: '#464F57',
    'stroke-width': 2,
  });
  const tinRim = svgEl('rect', {
    x: 188,
    y: 132,
    width: 188,
    height: 8,
    rx: 4,
    fill: '#AEB7C2',
    stroke: '#464F57',
    'stroke-width': 1.8,
  });

  // Tilting mixing bowl on upper-left
  const mixBowl = svgEl('g', { transform: 'translate(108, 76)' }, [
    svgEl('path', {
      d: 'M -58 -14 C -54 32, 54 32, 58 -14 Z',
      fill: '#F7EFE2',
      stroke: '#8C6247',
      'stroke-width': 2.4,
    }),
    svgEl('ellipse', { cx: 0, cy: -14, rx: 58, ry: 12, fill: '#E8DAC8', stroke: '#8C6247', 'stroke-width': 2 }),
    svgEl('ellipse', { cx: 10, cy: -12, rx: 38, ry: 8, fill: '#C97B3A' }),
  ]);

  // Pouring thick batter ribbon
  const batterRibbon = svgEl('path', {
    d: 'M 155 88 Q 222 104 268 174',
    fill: 'none',
    stroke: '#C97B3A',
    'stroke-width': 16,
    'stroke-linecap': 'round',
    opacity: 0,
  });

  // Silicone spatula scraping & leveling
  const spatula = svgEl('g', { transform: 'translate(105, 58)' }, [
    svgEl('rect', { x: -4, y: -56, width: 8, height: 42, rx: 4, fill: '#A86D42', stroke: '#5C3920', 'stroke-width': 1.4 }),
    svgEl('path', {
      d: 'M -11 -14 L 11 -14 L 12 16 C 12 22, -12 22, -11 16 Z',
      fill: '#D95D24',
      stroke: '#9B3A12',
      'stroke-width': 1.6,
    }),
  ]);

  svg.append(tinShadow, tinBack, tinBatterGroup, tinFront, tinRim, batterRibbon, mixBowl, spatula);

  return {
    element: svg,
    update(p: number) {
      const p1 = seg(p, 0.0, 0.55);
      const p2 = seg(p, 0.52, 0.82);
      const p3 = seg(p, 0.80, 1.0);

      // Bowl tilts to pour, then steadies
      const tilt = p1 < 0.85 ? easeInOut(clamp01(p1 * 1.4)) * 46 : lerp(46, 22, p2);
      mixBowl.setAttribute('transform', `translate(108, 78) rotate(${tilt.toFixed(1)})`);

      // Thick ribbon flows during p1 and thins during scrape p2
      const ribbonAlpha = p1 > 0.12 ? (p2 < 0.8 ? 1 : lerp(1, 0, seg(p2, 0.8, 1))) : 0;
      const ribbonW = p2 > 0 ? lerp(16, 6, p2) : 16;
      batterRibbon.setAttribute('opacity', ribbonAlpha.toFixed(3));
      batterRibbon.setAttribute('stroke-width', ribbonW.toFixed(1));

      // Batter rises inside tin
      const fillProg = easeOut(clamp01(p1 * 0.82 + p2 * 0.18));
      const topY = lerp(206, 150, fillProg);
      tinBatterFill.setAttribute('y', topY.toFixed(1));
      tinBatterBits.setAttribute('opacity', fillProg > 0.2 ? '1' : '0');

      // Spatula moves: waits -> scrapes bowl -> smooths tin top
      if (p2 > 0 && p3 === 0) {
        const sx = lerp(82, 148, easeInOut(p2));
        const sy = 68 + Math.sin(p2 * Math.PI * 2) * 10;
        spatula.setAttribute('transform', `translate(${sx.toFixed(1)}, ${sy.toFixed(1)}) rotate(${lerp(-25, 20, p2).toFixed(1)})`);
      } else if (p3 > 0) {
        const sx = lerp(215, 345, easeInOut(p3));
        spatula.setAttribute('transform', `translate(${sx.toFixed(1)}, 138) rotate(-18)`);
      } else {
        spatula.setAttribute('transform', 'translate(74, 48) rotate(-25)');
      }
    },
  };
}

/* -------------------------------------------------------------------------- */
/* STEP 6: Bake ~70 minutes & test with wooden skewer                         */
/* -------------------------------------------------------------------------- */
function buildStep6(): StepAnimator {
  const svg = createStage('s6');
  addBackdrop(svg, 's6', 232);

  // Oven cavity
  const ovenOuter = svgEl('rect', { x: 46, y: 20, width: 328, height: 214, rx: 14, fill: '#33241D', stroke: '#1F1511', 'stroke-width': 2.5 });
  const ovenInside = svgEl('rect', { x: 64, y: 38, width: 292, height: 178, rx: 8, fill: '#2B1D17' });
  const ovenHeat = svgEl('rect', { x: 64, y: 38, width: 292, height: 178, rx: 8, fill: '#E86923', opacity: 0.25 });

  // Heating coils
  const topCoil = svgEl('path', {
    d: 'M 82 52 Q 108 44 134 52 T 186 52 T 238 52 T 290 52 T 338 52',
    fill: 'none',
    stroke: '#FF8433',
    'stroke-width': 4,
    'stroke-linecap': 'round',
  });
  const rack = svgEl('line', { x1: 72, y1: 194, x2: 348, y2: 194, stroke: '#9BA6B2', 'stroke-width': 4, 'stroke-linecap': 'round' });

  // Loaf rising inside tin
  const loafDome = svgEl('path', {
    d: 'M 136 146 Q 210 144 284 146 L 284 162 L 136 162 Z',
    fill: '#C97B3A',
  });
  const crustCrack = svgEl('path', {
    d: 'M 178 122 Q 210 116 242 122',
    fill: 'none',
    stroke: '#6D3413',
    'stroke-width': 2.5,
    'stroke-linecap': 'round',
    opacity: 0,
  });
  const loafTin = svgEl('polygon', {
    points: '126,144 294,144 284,192 136,192',
    fill: '#7F8B97',
    stroke: '#434C54',
    'stroke-width': 2,
  });

  // Timer & temp pill
  const timerBox = svgEl('rect', { x: 76, y: 64, width: 108, height: 28, rx: 7, fill: 'rgba(20, 12, 8, 0.78)', stroke: '#6E4F3D', 'stroke-width': 1 });
  const timerLabel = svgEl(
    'text',
    {
      x: 130,
      y: 82,
      'text-anchor': 'middle',
      fill: '#FAD17A',
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '11.5',
      'font-weight': '600',
    },
    [document.createTextNode('0 min · 180°C')],
  );

  // Wooden tester skewer
  const skewer = svgEl('g', { transform: 'translate(210, 42)', opacity: 0 }, [
    svgEl('line', { x1: 0, y1: -28, x2: 0, y2: 46, stroke: '#E7C896', 'stroke-width': 3.5, 'stroke-linecap': 'round' }),
    svgEl('circle', { cx: 0, cy: -28, r: 4, fill: '#D4A56A' }),
  ]);

  // "Clean!" badge
  const cleanBadge = svgEl('g', { transform: 'translate(268, 76)', opacity: 0 }, [
    svgEl('rect', { x: 0, y: -14, width: 74, height: 26, rx: 13, fill: '#4E7A46' }),
    svgEl(
      'text',
      {
        x: 37,
        y: 3,
        'text-anchor': 'middle',
        fill: '#FFFFFF',
        'font-family': 'Plus Jakarta Sans, sans-serif',
        'font-size': '11.5',
        'font-weight': '700',
      },
      [document.createTextNode('Clean! ✓')],
    ),
  ]);

  svg.append(ovenOuter, ovenInside, ovenHeat, topCoil, rack, loafDome, crustCrack, loafTin, timerBox, timerLabel, skewer, cleanBadge);

  return {
    element: svg,
    update(p: number) {
      const p1 = seg(p, 0.0, 0.56);
      const p2 = seg(p, 0.56, 0.78);
      const p3 = seg(p, 0.78, 1.0);

      // Baking rise & crust browning
      const rise = easeOut(p1);
      const peakY = lerp(146, 102, rise);
      loafDome.setAttribute('d', `M 136 146 Q 210 ${peakY.toFixed(1)} 284 146 L 284 162 L 136 162 Z`);
      loafDome.setAttribute('fill', lerpColor('#D18845', '#9C4C1D', rise));
      crustCrack.setAttribute('opacity', seg(p1, 0.45, 0.95).toFixed(3));
      crustCrack.setAttribute('d', `M 178 ${(peakY + 21).toFixed(1)} Q 210 ${(peakY + 15).toFixed(1)} 242 ${(peakY + 21).toFixed(1)}`);

      const mins = Math.round(lerp(0, 70, p1));
      timerLabel.textContent = `${mins} min · 180°C`;
      ovenHeat.setAttribute('opacity', (0.2 + 0.16 * Math.sin(p * Math.PI * 6)).toFixed(3));

      // Tester insertion & removal
      if (p2 > 0 && p3 === 0) {
        skewer.setAttribute('opacity', '1');
        const depth = Math.sin(p2 * Math.PI * 0.5);
        skewer.setAttribute('transform', `translate(210, ${lerp(56, 114, easeInOut(depth)).toFixed(1)})`);
      } else if (p3 > 0) {
        skewer.setAttribute('opacity', '1');
        const lift = easeOut(clamp01(p3 * 1.4));
        skewer.setAttribute('transform', `translate(210, ${lerp(114, 56, lift).toFixed(1)})`);
      } else {
        skewer.setAttribute('opacity', '0');
      }

      cleanBadge.setAttribute('opacity', easeOut(seg(p3, 0.25, 0.7)).toFixed(3));
    },
  };
}

/* -------------------------------------------------------------------------- */
/* STEP 7: Cool 15 min in tin, then transfer to wire rack                     */
/* -------------------------------------------------------------------------- */
function buildStep7(): StepAnimator {
  const svg = createStage('s7');
  addBackdrop(svg, 's7', 214);

  // Left: Empty tin base (remains on left after lift)
  const tinShadow = svgEl('ellipse', { cx: 116, cy: 215, rx: 72, ry: 10, fill: 'rgba(65, 40, 20, 0.14)' });
  const tinBack = svgEl('polygon', {
    points: '48,148 184,148 174,208 58,208',
    fill: '#5D6670',
    stroke: '#3F464D',
    'stroke-width': 2,
  });

  // Right: Wire cooling rack
  const rackGroup = svgEl('g', { transform: 'translate(228, 186)' }, [
    svgEl('line', { x1: 8, y1: 12, x2: 8, y2: 28, stroke: '#5F6973', 'stroke-width': 3 }),
    svgEl('line', { x1: 158, y1: 12, x2: 158, y2: 28, stroke: '#5F6973', 'stroke-width': 3 }),
    svgEl('rect', { x: 0, y: 8, width: 166, height: 6, rx: 3, fill: '#7D8792', stroke: '#4B535B', 'stroke-width': 1.4 }),
  ]);
  for (let gx = 16; gx <= 150; gx += 18) {
    rackGroup.appendChild(svgEl('line', { x1: gx, y1: 8, x2: gx, y2: 14, stroke: '#4B535B', 'stroke-width': 2 }));
  }

  // Movable loaf + parchment tabs
  const loafGroup = svgEl('g', { transform: 'translate(116, 152)' }, [
    // Parchment tabs
    svgEl('polygon', { points: '-56,-8 -68,-20 -60,24 -50,26', fill: '#F1E3C6', stroke: '#CBB896', 'stroke-width': 1.4 }),
    svgEl('polygon', { points: '56,-8 68,-20 60,24 50,26', fill: '#F1E3C6', stroke: '#CBB896', 'stroke-width': 1.4 }),
    // Loaf body
    svgEl('rect', { x: -56, y: -12, width: 112, height: 48, rx: 8, fill: '#A85623', stroke: '#6E3411', 'stroke-width': 1.8 }),
    // Loaf dome
    svgEl('path', { d: 'M -56 -8 Q 0 -38 56 -8 Z', fill: '#944517' }),
    svgEl('path', { d: 'M -22 -18 Q 0 -24 22 -18', fill: 'none', stroke: '#632B0B', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
  ]);

  // Front of tin (covers bottom of loaf when inside tin)
  const tinFront = svgEl('polygon', {
    points: '48,162 184,162 174,212 58,212',
    fill: '#8E99A4',
    stroke: '#464F57',
    'stroke-width': 2,
  });

  // Steam wisps (fade as it cools)
  const steam = svgEl('g', { opacity: 0.7 }, [
    svgEl('path', { d: 'M 86 108 Q 80 92 88 78', fill: 'none', stroke: '#D2B59B', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
    svgEl('path', { d: 'M 116 104 Q 110 86 118 72', fill: 'none', stroke: '#D2B59B', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
    svgEl('path', { d: 'M 146 108 Q 140 92 148 78', fill: 'none', stroke: '#D2B59B', 'stroke-width': 2.5, 'stroke-linecap': 'round' }),
  ]);

  // Cool air breeze lines (on wire rack)
  const breeze = svgEl('g', { opacity: 0 }, [
    svgEl('path', { d: 'M 232 134 Q 252 126 272 134', fill: 'none', stroke: '#7CA3AD', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
    svgEl('path', { d: 'M 352 146 Q 372 138 392 146', fill: 'none', stroke: '#7CA3AD', 'stroke-width': 2.2, 'stroke-linecap': 'round' }),
    svgEl('path', { d: 'M 254 205 Q 310 212 368 205', fill: 'none', stroke: '#7CA3AD', 'stroke-width': 2, 'stroke-linecap': 'round', 'stroke-dasharray': '6 5' }),
  ]);

  // Timer pill
  const coolBadge = svgEl('rect', { x: 52, y: 26, width: 128, height: 28, rx: 14, fill: '#EFE2CE', stroke: '#C8AF8F', 'stroke-width': 1.5 });
  const coolText = svgEl(
    'text',
    {
      x: 116,
      y: 44,
      'text-anchor': 'middle',
      fill: '#5E3D26',
      'font-family': 'JetBrains Mono, monospace',
      'font-size': '11',
      'font-weight': '600',
    },
    [document.createTextNode('In tin: 0 / 15 min')],
  );

  svg.append(tinShadow, tinBack, rackGroup, loafGroup, tinFront, steam, breeze, coolBadge, coolText);

  return {
    element: svg,
    update(p: number) {
      const p1 = seg(p, 0.0, 0.42);
      const p2 = seg(p, 0.42, 0.72);
      const p3 = seg(p, 0.72, 1.0);

      if (p2 === 0) {
        loafGroup.setAttribute('transform', 'translate(116, 152)');
        steam.setAttribute('opacity', (0.75 * (1 - p1 * 0.45)).toFixed(3));
        steam.setAttribute('transform', `translate(0, ${(-8 * Math.sin(p1 * Math.PI * 3)).toFixed(1)})`);
        const mins = Math.round(lerp(0, 15, p1));
        coolText.textContent = `In tin: ${mins} / 15 min`;
        breeze.setAttribute('opacity', '0');
      } else if (p2 > 0 && p3 === 0) {
        steam.setAttribute('opacity', '0.25');
        const t = easeInOut(p2);
        const lx = lerp(116, 311, t);
        const arc = Math.sin(t * Math.PI) * 76;
        const ly = lerp(152, 158, t) - arc;
        loafGroup.setAttribute('transform', `translate(${lx.toFixed(1)}, ${ly.toFixed(1)})`);
        coolText.textContent = 'Transfer to rack';
        breeze.setAttribute('opacity', '0');
      } else {
        loafGroup.setAttribute('transform', 'translate(311, 158)');
        steam.setAttribute('opacity', (0.25 * (1 - p3)).toFixed(3));
        breeze.setAttribute('opacity', (easeOut(p3) * 0.85).toFixed(3));
        breeze.setAttribute('transform', `translate(${(Math.sin(p3 * Math.PI * 4) * 5).toFixed(1)}, 0)`);
        coolText.textContent = p3 > 0.75 ? 'Cooled completely ✓' : 'Cooling on wire rack';
      }
    },
  };
}

/* -------------------------------------------------------------------------- */
/* STEP 8: Mix honey frosting, spread, drizzle, cinnamon & slice              */
/* -------------------------------------------------------------------------- */
function buildStep8(): StepAnimator {
  const svg = createStage('s8');
  addBackdrop(svg, 's8', 216);

  // Small frosting bowl (top-left)
  const frostBowl = svgEl('g', { transform: 'translate(76, 86)' }, [
    svgEl('path', { d: 'M -42 -4 C -38 28, 38 28, 42 -4 Z', fill: '#F6EDE0', stroke: '#8C6247', 'stroke-width': 2 }),
    svgEl('ellipse', { cx: 0, cy: -4, rx: 42, ry: 9, fill: '#FFF7E8', stroke: '#8C6247', 'stroke-width': 1.8 }),
  ]);
  const frostBlob = svgEl('ellipse', { cx: 76, cy: 82, rx: 28, ry: 6, fill: '#FFFDF7' });
  const spoon = svgEl('g', { transform: 'translate(76, 62)' }, [
    svgEl('line', { x1: 0, y1: -34, x2: 0, y2: 18, stroke: '#9B653C', 'stroke-width': 4.5, 'stroke-linecap': 'round' }),
    svgEl('ellipse', { cx: 0, cy: 20, rx: 7, ry: 5, fill: '#9B653C' }),
  ]);

  // Platter & cooled loaf (center-right)
  const platter = svgEl('ellipse', { cx: 258, cy: 214, rx: 128, ry: 13, fill: '#EFE6D8', stroke: '#BCA78C', 'stroke-width': 1.8 });
  const loafBody = svgEl('g', {}, [
    svgEl('rect', { x: 168, y: 144, width: 170, height: 64, rx: 8, fill: '#A85623', stroke: '#6E3411', 'stroke-width': 1.8 }),
    svgEl('path', { d: 'M 168 148 Q 253 114 338 148 Z', fill: '#944517' }),
  ]);

  // Frosting layer spreading across top
  const frostingClip = svgEl('clipPath', { id: 's8-frost-clip' });
  const frostClipRect = svgEl('rect', { x: 158, y: 100, width: 0, height: 80 });
  frostingClip.appendChild(frostClipRect);
  svg.querySelector('defs')!.appendChild(frostingClip);

  const frostingTop = svgEl(
    'path',
    {
      d: 'M 166 148 Q 178 134 196 130 Q 253 108 310 130 Q 328 134 340 148 Q 332 162 320 152 Q 305 166 292 151 Q 272 168 254 150 Q 232 168 214 150 Q 194 166 180 151 Q 170 160 166 148 Z',
      fill: '#FFFBF0',
      stroke: '#E4D2B5',
      'stroke-width': 1.6,
      'clip-path': 'url(#s8-frost-clip)',
    },
  );

  // Honey drizzle zig-zag & dipper
  const honeyDrizzle = svgEl('path', {
    d: 'M 180 142 Q 195 124 210 140 T 242 136 T 274 136 T 306 140 T 330 144',
    fill: 'none',
    stroke: '#E69B19',
    'stroke-width': 3.5,
    'stroke-linecap': 'round',
    'stroke-dasharray': '220',
    'stroke-dashoffset': '220',
  });
  const dipper = svgEl('g', { opacity: 0 }, [
    svgEl('line', { x1: 0, y1: -44, x2: 0, y2: 0, stroke: '#B07542', 'stroke-width': 4, 'stroke-linecap': 'round' }),
    svgEl('ellipse', { cx: 0, cy: 4, rx: 7, ry: 9, fill: '#C8894B', stroke: '#8C592B', 'stroke-width': 1.4 }),
    svgEl('path', { d: 'M 0 13 L 0 26', stroke: '#E69B19', 'stroke-width': 3, 'stroke-linecap': 'round' }),
  ]);

  // Cinnamon dust particles
  const cinnamonDust = svgEl('g', { opacity: 0 });
  for (let i = 0; i < 16; i++) {
    cinnamonDust.appendChild(
      svgEl('circle', {
        cx: 182 + ((i * 21) % 146),
        cy: 112 + ((i * 11) % 32),
        r: (i % 2) + 1.3,
        fill: '#8E3E18',
      }),
    );
  }

  // Two foreground carrot-cake slices (revealed at the end!)
  const slicesGroup = svgEl('g', { opacity: 0 }, [
    // Slice 1
    svgEl('g', { transform: 'translate(310, 182)' }, [
      svgEl('rect', { x: 0, y: 0, width: 34, height: 32, rx: 4, fill: '#D58B47', stroke: '#7A3D17', 'stroke-width': 1.5 }),
      svgEl('path', { d: 'M -1 2 Q 17 -10 35 2 Z', fill: '#FFFBF0', stroke: '#E0CBA8', 'stroke-width': 1.2 }),
      svgEl('rect', { x: 7, y: 12, width: 6, height: 2.2, rx: 1, fill: '#EB661D' }),
      svgEl('rect', { x: 19, y: 20, width: 7, height: 2.2, rx: 1, fill: '#EB661D' }),
      svgEl('circle', { cx: 14, cy: 23, r: 2.5, fill: '#73441D' }),
    ]),
    // Slice 2
    svgEl('g', { transform: 'translate(348, 190)' }, [
      svgEl('rect', { x: 0, y: 0, width: 34, height: 32, rx: 4, fill: '#D58B47', stroke: '#7A3D17', 'stroke-width': 1.5 }),
      svgEl('path', { d: 'M -1 2 Q 17 -10 35 2 Z', fill: '#FFFBF0', stroke: '#E0CBA8', 'stroke-width': 1.2 }),
      svgEl('rect', { x: 10, y: 10, width: 7, height: 2.2, rx: 1, fill: '#EB661D' }),
      svgEl('rect', { x: 18, y: 19, width: 6, height: 2.2, rx: 1, fill: '#EB661D' }),
      svgEl('circle', { cx: 24, cy: 12, r: 2.5, fill: '#73441D' }),
    ]),
  ]);

  svg.append(platter, frostBowl, frostBlob, spoon, loafBody, frostingTop, honeyDrizzle, dipper, cinnamonDust, slicesGroup);

  return {
    element: svg,
    update(p: number) {
      const p1 = seg(p, 0.0, 0.34);
      const p2 = seg(p, 0.34, 0.64);
      const p3 = seg(p, 0.64, 1.0);

      // Phase 1: Stir cream cheese + honey + vanilla
      if (p1 > 0 && p2 === 0) {
        const stir = p1 * Math.PI * 5;
        spoon.setAttribute('transform', `translate(${(76 + Math.sin(stir) * 16).toFixed(1)}, 62) rotate(${(Math.cos(stir) * 14).toFixed(1)})`);
        frostBlob.setAttribute('fill', lerpColor('#FFFFFF', '#FFF8E2', p1));
      } else {
        spoon.setAttribute('transform', 'translate(76, 62)');
      }

      // Phase 2: Spread frosting across the loaf
      const spreadW = easeInOut(p2) * 195;
      frostClipRect.setAttribute('width', (p2 > 0 ? spreadW : 0).toFixed(1));

      // Phase 3: Drizzle honey, sprinkle cinnamon, reveal 2 slices
      const drizzleProg = easeInOut(seg(p3, 0.0, 0.45));
      honeyDrizzle.setAttribute('stroke-dashoffset', lerp(220, 0, drizzleProg).toFixed(1));
      if (p3 > 0 && p3 < 0.48) {
        dipper.setAttribute('opacity', '1');
        dipper.setAttribute('transform', `translate(${lerp(180, 326, drizzleProg).toFixed(1)}, 98)`);
      } else {
        dipper.setAttribute('opacity', '0');
      }

      cinnamonDust.setAttribute('opacity', easeOut(seg(p3, 0.38, 0.72)).toFixed(3));
      const sliceReveal = easeOut(seg(p3, 0.62, 0.92));
      slicesGroup.setAttribute('opacity', sliceReveal.toFixed(3));
      slicesGroup.setAttribute('transform', `translate(0, ${lerp(12, 0, sliceReveal).toFixed(1)})`);
    },
  };
}

export function createStepAnimator(stepId: number): StepAnimator {
  switch (stepId) {
    case 1:
      return buildStep1();
    case 2:
      return buildStep2();
    case 3:
      return buildStep3();
    case 4:
      return buildStep4();
    case 5:
      return buildStep5();
    case 6:
      return buildStep6();
    case 7:
      return buildStep7();
    case 8:
    default:
      return buildStep8();
  }
}
