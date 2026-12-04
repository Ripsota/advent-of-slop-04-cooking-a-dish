import './styles.css';
import { createStepAnimator, type StepAnimator } from './animations';
import {
  INGREDIENTS,
  RECIPE_META,
  STEPS,
  formatQuantity,
  type Ingredient,
  type RecipeStep,
} from './recipe';

type UnitMode = 'both' | 'metric' | 'volume';
type ViewMode = 'all' | 'guided';

interface StepRuntime {
  step: RecipeStep;
  card: HTMLElement;
  animator: StepAnimator;
  progress: number;
  playing: boolean;
  holdElapsedMs: number;
  captionEl: HTMLElement;
  playBtn: HTMLButtonElement;
  scrubber: HTMLInputElement;
  doneBtn: HTMLButtonElement;
}

const HOLD_AT_END_MS = 750;

const app = document.querySelector<HTMLElement>('#app');
if (app === null) {
  throw new Error('Missing #app in index.html');
}

const ingredientById = new Map<string, Ingredient>(INGREDIENTS.map((ing) => [ing.id, ing]));

const state = {
  scale: 1,
  unitMode: 'both' as UnitMode,
  viewMode: 'all' as ViewMode,
  guidedStepId: 1,
  globalPlaying: true,
  checkedIngredients: new Set<string>(),
  completedSteps: new Set<number>(),
  highlightedIngredientId: null as string | null,
  highlightedStepId: null as number | null,
};

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function getPhaseLabel(step: RecipeStep, progress: number): string {
  const idx = step.phases.findIndex((ph) => progress <= ph.until);
  const resolvedIdx = idx === -1 ? step.phases.length - 1 : idx;
  const phase = step.phases[resolvedIdx];
  return phase ? `Phase ${resolvedIdx + 1}/${step.phases.length} · ${phase.label}` : '';
}

/* -------------------------------------------------------------------------- */
/* Page Skeleton                                                              */
/* -------------------------------------------------------------------------- */
const page = el('div', 'page');

// Hero
const hero = el('header', 'hero');
const heroTop = el('div', 'hero-top');
const kicker = el('span', 'kicker', 'Day 4 · Cooking a Dish');
const sourceLink = el('a', 'source-link', 'Original Recipe by Rozkoszny ↗');
sourceLink.href = RECIPE_META.sourceUrl;
sourceLink.target = '_blank';
sourceLink.rel = 'noopener noreferrer';
heroTop.append(kicker, sourceLink);

const h1 = el('h1', undefined, RECIPE_META.title);
const subtitle = el('p', 'hero-subtitle', RECIPE_META.subtitle);

const metaGrid = el('div', 'meta-grid');
const metaItems: Array<[string, string]> = [
  ['Yield & Tin', RECIPE_META.yield],
  ['Oven Temp', RECIPE_META.oven],
  ['Bake Time', RECIPE_META.bakeTime],
  ['Cooling', RECIPE_META.coolTime],
];
for (const [label, value] of metaItems) {
  const card = el('div', 'meta-card');
  card.append(el('span', 'meta-label', label), el('span', 'meta-value', value));
  metaGrid.appendChild(card);
}
hero.append(heroTop, h1, subtitle, metaGrid);

/* -------------------------------------------------------------------------- */
/* Dish Photo Showcase                                                        */
/* -------------------------------------------------------------------------- */
const dishShowcase = el('figure', 'dish-showcase');
const dishPhoto = el('img', 'dish-photo');
dishPhoto.src = './carrot-bread.jpg';
dishPhoto.alt =
  'Spiced carrot bread loaf topped with honey cream cheese frosting, honey drizzle, cinnamon, and walnuts beside two thick slices.';
dishPhoto.loading = 'eager';
const dishCaption = el(
  'figcaption',
  'dish-caption',
  'Carrot Bread with Honey Frosting — moist spiced crumb, swoopy honey cream-cheese frosting, extra honey drizzle & walnuts.',
);
dishShowcase.append(dishPhoto, dishCaption);

/* -------------------------------------------------------------------------- */
/* Ingredients Section                                                        */
/* -------------------------------------------------------------------------- */
const ingSection = el('section', 'section-block');
ingSection.id = 'ingredients';

const ingHeader = el('div', 'section-header');
const ingTitleWrap = el('div');
ingTitleWrap.append(
  el('h2', undefined, 'Ingredients Table'),
  el('p', 'section-sub', 'Check off items as you gather them, toggle units, or jump straight to where each ingredient is used.'),
);

const ingToolbar = el('div', 'toolbar');

// Scale toggle
const scaleGroup = el('div', 'segmented');
const scale1Btn = el('button', 'seg-btn is-active', '1× Loaf');
scale1Btn.type = 'button';
const scale2Btn = el('button', 'seg-btn', '2× Loaves');
scale2Btn.type = 'button';
scaleGroup.append(scale1Btn, scale2Btn);

// Unit toggle
const unitGroup = el('div', 'segmented');
const unitButtons: Array<{ mode: UnitMode; btn: HTMLButtonElement }> = (
  [
    ['both', 'Both'],
    ['metric', 'Metric'],
    ['volume', 'Volume'],
  ] as const
).map(([mode, label]) => {
  const btn = el('button', `seg-btn${mode === 'both' ? ' is-active' : ''}`, label);
  btn.type = 'button';
  unitGroup.appendChild(btn);
  return { mode, btn };
});

const gatherBadge = el('span', 'gather-count', `0 / ${INGREDIENTS.length} ready`);
const resetChecksBtn = el('button', 'pill-btn', 'Reset');
resetChecksBtn.type = 'button';

ingToolbar.append(scaleGroup, unitGroup, gatherBadge, resetChecksBtn);
ingHeader.append(ingTitleWrap, ingToolbar);

const tableCard = el('div', 'table-card');
const tableScroll = el('div', 'table-scroll');
const table = el('table', 'ingredients-table');
const thead = el('thead');
const tbody = el('tbody');
table.append(thead, tbody);
tableScroll.appendChild(table);
const tableFootnote = el(
  'div',
  'table-footnote',
  'Note: Rozkoszny’s recipe lists "50 butter, melted" (50 g). Keep a small extra pat to lightly grease the 8.5 × 22 cm loaf tin.',
);
tableCard.append(tableScroll, tableFootnote);
ingSection.append(ingHeader, tableCard);

/* -------------------------------------------------------------------------- */
/* Instructions Section                                                       */
/* -------------------------------------------------------------------------- */
const stepsSection = el('section', 'section-block');
stepsSection.id = 'instructions';

const stepsHeader = el('div', 'section-header');
const stepsTitleWrap = el('div');
stepsTitleWrap.append(
  el('h2', undefined, 'Animated Step-by-Step Instructions'),
  el('p', 'section-sub', 'Every stage has a live animation showing the exact technique—pause, replay, or scrub at any time.'),
);

const stepsToolbar = el('div', 'toolbar');
const viewGroup = el('div', 'segmented');
const allViewBtn = el('button', 'seg-btn is-active', `All Steps (${STEPS.length})`);
allViewBtn.type = 'button';
const guidedViewBtn = el('button', 'seg-btn', 'Guided Focus');
guidedViewBtn.type = 'button';
viewGroup.append(allViewBtn, guidedViewBtn);

const globalPlayBtn = el('button', 'pill-btn is-primary', 'Pause All');
globalPlayBtn.type = 'button';
stepsToolbar.append(viewGroup, globalPlayBtn);
stepsHeader.append(stepsTitleWrap, stepsToolbar);

// Guided nav bar
const guidedNav = el('div', 'guided-nav');
guidedNav.hidden = true;
const prevStepBtn = el('button', 'pill-btn', '← Previous');
prevStepBtn.type = 'button';
const stepDotsWrap = el('div', 'step-dots');
const nextStepBtn = el('button', 'pill-btn is-primary', 'Next Step →');
nextStepBtn.type = 'button';
guidedNav.append(prevStepBtn, stepDotsWrap, nextStepBtn);

const stepsList = el('div', 'steps-list');
stepsSection.append(stepsHeader, guidedNav, stepsList);

/* -------------------------------------------------------------------------- */
/* Footer                                                                     */
/* -------------------------------------------------------------------------- */
const footer = el('footer', 'page-footer');
const footerLeft = el('span');
footerLeft.append(
  document.createTextNode('Recipe by '),
  (() => {
    const a = el('a', undefined, RECIPE_META.author);
    a.href = RECIPE_META.sourceUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  })(),
  document.createTextNode(' · Visualized for Day 4 of Advent of AI Slop.'),
);
const footerRight = el('span', undefined, 'Tip: Click any ingredient chip or step badge to cross-reference.');
footer.append(footerLeft, footerRight);

page.append(hero, dishShowcase, ingSection, stepsSection, footer);
app.appendChild(page);

/* -------------------------------------------------------------------------- */
/* Build Step Runtimes                                                        */
/* -------------------------------------------------------------------------- */
const runtimes: StepRuntime[] = STEPS.map((step) => {
  const card = el('article', 'step-card');
  card.id = `step-${step.id}`;

  const copyCol = el('div', 'step-copy');
  const topBlock = el('div');

  const head = el('div', 'step-head');
  head.append(el('span', 'step-num', `Step ${step.id}`));
  head.append(el('span', 'step-part', `Recipe part ${step.originalPart}`));
  if (step.badge) {
    head.append(el('span', 'step-badge', step.badge));
  }

  const title = el('h3', undefined, step.title);
  const instruction = el('p', 'step-instruction', step.instruction);

  const chipGroups = el('div', 'chip-groups');
  const toolsRow = el('div', 'chip-row');
  toolsRow.appendChild(el('span', 'chip-label', 'Tools'));
  for (const tool of step.tools) {
    toolsRow.appendChild(el('span', 'tool-chip', tool));
  }
  chipGroups.appendChild(toolsRow);

  if (step.ingredientIds.length > 0) {
    const ingRow = el('div', 'chip-row');
    ingRow.appendChild(el('span', 'chip-label', 'Uses'));
    for (const ingId of step.ingredientIds) {
      const ing = ingredientById.get(ingId);
      if (!ing) continue;
      const chip = el('button', 'ing-chip', ing.name);
      chip.type = 'button';
      chip.addEventListener('click', () => jumpToIngredient(ing.id));
      ingRow.appendChild(chip);
    }
    chipGroups.appendChild(ingRow);
  }

  topBlock.append(head, title, instruction);

  const footerActions = el('div', 'step-footer-actions');
  const doneBtn = el('button', 'done-btn', 'Mark step done');
  doneBtn.type = 'button';
  doneBtn.addEventListener('click', () => {
    if (state.completedSteps.has(step.id)) {
      state.completedSteps.delete(step.id);
    } else {
      state.completedSteps.add(step.id);
    }
    syncStepStates();
  });
  footerActions.append(chipGroups, doneBtn);
  copyCol.append(topBlock, footerActions);

  // Stage column
  const stageWrap = el('div', 'stage-wrap');
  const stageFrame = el('div', 'stage-frame');
  const animator = createStepAnimator(step.id);
  animator.element.setAttribute('aria-label', `Animation for Step ${step.id}: ${step.title}`);
  animator.update(0.18);
  stageFrame.appendChild(animator.element);

  const controls = el('div', 'stage-controls');
  const captionEl = el('div', 'phase-caption', getPhaseLabel(step, 0));
  const playBtn = el('button', 'ctrl-btn', 'Pause');
  playBtn.type = 'button';
  const replayBtn = el('button', 'ctrl-btn', 'Replay');
  replayBtn.type = 'button';
  controls.append(captionEl, playBtn, replayBtn);

  const scrubber = el('input', 'scrubber');
  scrubber.type = 'range';
  scrubber.min = '0';
  scrubber.max = '1000';
  scrubber.value = '0';
  scrubber.setAttribute('aria-label', `Scrub Step ${step.id} animation`);

  const runtime: StepRuntime = {
    step,
    card,
    animator,
    progress: ((step.id - 1) * 0.11) % 0.55,
    playing: true,
    holdElapsedMs: 0,
    captionEl,
    playBtn,
    scrubber,
    doneBtn,
  };

  playBtn.addEventListener('click', () => {
    runtime.playing = !runtime.playing;
    runtime.playBtn.textContent = runtime.playing ? 'Pause' : 'Play';
    syncGlobalPlayLabel();
  });

  replayBtn.addEventListener('click', () => {
    runtime.progress = 0;
    runtime.holdElapsedMs = 0;
    runtime.playing = true;
    runtime.playBtn.textContent = 'Pause';
    applyRuntimeFrame(runtime);
    syncGlobalPlayLabel();
  });

  scrubber.addEventListener('input', () => {
    runtime.playing = false;
    runtime.playBtn.textContent = 'Play';
    runtime.progress = Number(scrubber.value) / 1000;
    runtime.holdElapsedMs = 0;
    applyRuntimeFrame(runtime);
    syncGlobalPlayLabel();
  });

  stageWrap.append(stageFrame, controls, scrubber);
  card.append(copyCol, stageWrap);
  stepsList.appendChild(card);

  return runtime;
});

// Guided dots
const dotButtons = STEPS.map((step) => {
  const dot = el('button', 'step-dot', String(step.id));
  dot.type = 'button';
  dot.title = `Step ${step.id}: ${step.title}`;
  dot.addEventListener('click', () => {
    state.guidedStepId = step.id;
    syncViewMode();
  });
  stepDotsWrap.appendChild(dot);
  return dot;
});

/* -------------------------------------------------------------------------- */
/* Rendering & Sync Helpers                                                   */
/* -------------------------------------------------------------------------- */
function renderIngredientsTable(): void {
  thead.innerHTML = '';
  tbody.innerHTML = '';

  const headRow = el('tr');
  const thCheck = el('th', 'check-col', '✓');
  const thIng = el('th', undefined, 'Ingredient');
  headRow.append(thCheck, thIng);

  if (state.unitMode === 'both') {
    headRow.append(el('th', undefined, 'Volume / Count'), el('th', undefined, 'Weight / ml'));
  } else if (state.unitMode === 'metric') {
    headRow.append(el('th', undefined, 'Metric / Amount'));
  } else {
    headRow.append(el('th', undefined, 'Volume / Count'));
  }
  headRow.append(el('th', undefined, 'Used In'));
  thead.appendChild(headRow);

  const colCount = state.unitMode === 'both' ? 5 : 4;

  const sections: Array<{ key: 'cake' | 'frosting'; label: string }> = [
    { key: 'cake', label: 'For the Carrot Bread' },
    { key: 'frosting', label: 'For the Honey Frosting' },
  ];

  for (const sec of sections) {
    const groupTr = el('tr', 'group-row');
    const groupTd = el('td', undefined, sec.label);
    groupTd.colSpan = colCount;
    groupTr.appendChild(groupTd);
    tbody.appendChild(groupTr);

    for (const ing of INGREDIENTS.filter((i) => i.section === sec.key)) {
      const tr = el('tr', 'ingredient-row');
      tr.id = `ing-${ing.id}`;
      if (state.checkedIngredients.has(ing.id)) tr.classList.add('is-checked');
      if (state.highlightedIngredientId === ing.id) tr.classList.add('is-highlighted');

      const tdCheck = el('td', 'check-col');
      const cb = el('input', 'ing-checkbox');
      cb.type = 'checkbox';
      cb.checked = state.checkedIngredients.has(ing.id);
      cb.setAttribute('aria-label', `Mark ${ing.name} ready`);
      cb.addEventListener('change', () => {
        if (cb.checked) {
          state.checkedIngredients.add(ing.id);
        } else {
          state.checkedIngredients.delete(ing.id);
        }
        tr.classList.toggle('is-checked', cb.checked);
        gatherBadge.textContent = `${state.checkedIngredients.size} / ${INGREDIENTS.length} ready`;
      });
      tdCheck.appendChild(cb);

      const tdName = el('td');
      tdName.appendChild(el('span', 'ing-name', ing.name));
      if (ing.note) {
        tdName.appendChild(el('span', 'ing-note', `(${ing.note})`));
      }
      tr.append(tdCheck, tdName);

      if (state.unitMode === 'both') {
        tr.append(
          el('td', 'ing-amount', formatQuantity(ing.volume, state.scale)),
          el('td', 'ing-amount', formatQuantity(ing.metric, state.scale)),
        );
      } else if (state.unitMode === 'metric') {
        const val = ing.metric
          ? formatQuantity(ing.metric, state.scale)
          : formatQuantity(ing.volume, state.scale);
        tr.appendChild(el('td', 'ing-amount', val));
      } else {
        const val = ing.volume
          ? formatQuantity(ing.volume, state.scale)
          : formatQuantity(ing.metric, state.scale);
        tr.appendChild(el('td', 'ing-amount', val));
      }

      const tdSteps = el('td');
      const linksWrap = el('div', 'step-links');
      for (const sid of ing.stepIds) {
        const btn = el('button', 'step-jump', `Step ${sid}`);
        btn.type = 'button';
        btn.addEventListener('click', () => jumpToStep(sid));
        linksWrap.appendChild(btn);
      }
      tdSteps.appendChild(linksWrap);
      tr.appendChild(tdSteps);

      tbody.appendChild(tr);
    }
  }

  gatherBadge.textContent = `${state.checkedIngredients.size} / ${INGREDIENTS.length} ready`;
}

function jumpToStep(stepId: number): void {
  state.highlightedStepId = stepId;
  if (state.viewMode === 'guided') {
    state.guidedStepId = stepId;
    syncViewMode();
  }
  const target = document.getElementById(`step-${stepId}`);
  if (target) {
    target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  syncStepStates();
  window.setTimeout(() => {
    if (state.highlightedStepId === stepId) {
      state.highlightedStepId = null;
      syncStepStates();
    }
  }, 1800);
}

function jumpToIngredient(ingId: string): void {
  state.highlightedIngredientId = ingId;
  renderIngredientsTable();
  const row = document.getElementById(`ing-${ingId}`);
  if (row) {
    row.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  window.setTimeout(() => {
    if (state.highlightedIngredientId === ingId) {
      state.highlightedIngredientId = null;
      renderIngredientsTable();
    }
  }, 1800);
}

function syncStepStates(): void {
  for (const rt of runtimes) {
    const isDone = state.completedSteps.has(rt.step.id);
    rt.card.classList.toggle('is-done', isDone);
    rt.card.classList.toggle('is-highlighted', state.highlightedStepId === rt.step.id);
    rt.doneBtn.classList.toggle('is-done', isDone);
    rt.doneBtn.textContent = isDone ? 'Completed ✓' : 'Mark step done';
  }
  dotButtons.forEach((dot, i) => {
    const id = i + 1;
    dot.classList.toggle('is-active', id === state.guidedStepId);
    dot.classList.toggle('is-done', state.completedSteps.has(id));
  });
}

function syncViewMode(): void {
  const isGuided = state.viewMode === 'guided';
  allViewBtn.classList.toggle('is-active', !isGuided);
  guidedViewBtn.classList.toggle('is-active', isGuided);
  guidedNav.hidden = !isGuided;

  for (const rt of runtimes) {
    rt.card.hidden = isGuided && rt.step.id !== state.guidedStepId;
  }

  prevStepBtn.disabled = state.guidedStepId <= 1;
  nextStepBtn.disabled = state.guidedStepId >= STEPS.length;
  syncStepStates();
}

function syncGlobalPlayLabel(): void {
  const anyPlaying = runtimes.some((r) => r.playing);
  state.globalPlaying = anyPlaying;
  globalPlayBtn.textContent = anyPlaying ? 'Pause All' : 'Play All';
}

function applyRuntimeFrame(rt: StepRuntime): void {
  rt.animator.update(rt.progress);
  rt.captionEl.textContent = getPhaseLabel(rt.step, rt.progress);
  rt.scrubber.value = String(Math.round(rt.progress * 1000));
}

/* -------------------------------------------------------------------------- */
/* Event Listeners                                                            */
/* -------------------------------------------------------------------------- */
scale1Btn.addEventListener('click', () => {
  state.scale = 1;
  scale1Btn.classList.add('is-active');
  scale2Btn.classList.remove('is-active');
  renderIngredientsTable();
});

scale2Btn.addEventListener('click', () => {
  state.scale = 2;
  scale2Btn.classList.add('is-active');
  scale1Btn.classList.remove('is-active');
  renderIngredientsTable();
});

for (const { mode, btn } of unitButtons) {
  btn.addEventListener('click', () => {
    state.unitMode = mode;
    for (const item of unitButtons) {
      item.btn.classList.toggle('is-active', item.mode === mode);
    }
    renderIngredientsTable();
  });
}

resetChecksBtn.addEventListener('click', () => {
  state.checkedIngredients.clear();
  renderIngredientsTable();
});

allViewBtn.addEventListener('click', () => {
  state.viewMode = 'all';
  syncViewMode();
});

guidedViewBtn.addEventListener('click', () => {
  state.viewMode = 'guided';
  syncViewMode();
});

prevStepBtn.addEventListener('click', () => {
  if (state.guidedStepId > 1) {
    state.guidedStepId -= 1;
    syncViewMode();
  }
});

nextStepBtn.addEventListener('click', () => {
  if (state.guidedStepId < STEPS.length) {
    state.guidedStepId += 1;
    syncViewMode();
  }
});

globalPlayBtn.addEventListener('click', () => {
  const nextPlaying = !state.globalPlaying;
  for (const rt of runtimes) {
    rt.playing = nextPlaying;
    rt.playBtn.textContent = nextPlaying ? 'Pause' : 'Play';
  }
  syncGlobalPlayLabel();
});

window.addEventListener('keydown', (e) => {
  if (state.viewMode !== 'guided') return;
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLButtonElement) return;
  if (e.key === 'ArrowLeft' && state.guidedStepId > 1) {
    state.guidedStepId -= 1;
    syncViewMode();
  } else if (e.key === 'ArrowRight' && state.guidedStepId < STEPS.length) {
    state.guidedStepId += 1;
    syncViewMode();
  }
});

/* -------------------------------------------------------------------------- */
/* Animation Loop                                                             */
/* -------------------------------------------------------------------------- */
renderIngredientsTable();
syncViewMode();
for (const rt of runtimes) {
  applyRuntimeFrame(rt);
}

let lastTime = performance.now();
function tick(now: number): void {
  const dt = Math.min(80, now - lastTime);
  lastTime = now;

  for (const rt of runtimes) {
    if (!rt.playing || rt.card.hidden) continue;
    if (rt.progress >= 1) {
      rt.holdElapsedMs += dt;
      if (rt.holdElapsedMs >= HOLD_AT_END_MS) {
        rt.progress = 0;
        rt.holdElapsedMs = 0;
      }
    } else {
      rt.progress = Math.min(1, rt.progress + dt / rt.step.durationMs);
    }
    applyRuntimeFrame(rt);
  }

  requestAnimationFrame(tick);
}

requestAnimationFrame(tick);
