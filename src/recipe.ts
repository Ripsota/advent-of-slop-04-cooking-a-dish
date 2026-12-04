export type RecipeSection = 'cake' | 'frosting';

export interface QuantitySpec {
  amount?: number;
  amountMax?: number;
  unit: string;
  unitPlural?: string;
}

export interface Ingredient {
  id: string;
  section: RecipeSection;
  name: string;
  volume?: QuantitySpec;
  metric?: QuantitySpec;
  note?: string;
  stepIds: number[];
}

export interface StepPhase {
  until: number; // 0..1 normalized end time
  label: string;
}

export interface RecipeStep {
  id: number;
  originalPart: number;
  title: string;
  instruction: string;
  badge?: string;
  tools: string[];
  ingredientIds: string[];
  durationMs: number;
  phases: StepPhase[];
}

export const RECIPE_META = {
  title: 'Carrot Bread with Honey Frosting',
  subtitle: 'Fluffy, warmly spiced carrot loaf crowned with a light honey cream-cheese frosting.',
  author: 'Rozkoszny (Maciej Korkosz)',
  sourceUrl: 'https://www.rozkoszny.pl/en/carrot-bread-with-honey-frosting/',
  yield: '1 loaf · 8.5 × 22 cm (4 × 8 in)',
  oven: '180 °C (350 °F)',
  bakeTime: '~70 minutes',
  coolTime: '15 min in tin + wire rack',
} as const;

export const INGREDIENTS: Ingredient[] = [
  {
    id: 'flour',
    section: 'cake',
    name: 'All-purpose flour',
    volume: { amount: 1.75, unit: 'cup', unitPlural: 'cups' },
    metric: { amount: 220, unit: 'g' },
    stepIds: [2, 4],
  },
  {
    id: 'baking-powder',
    section: 'cake',
    name: 'Baking powder',
    volume: { amount: 1.75, unit: 'teaspoon', unitPlural: 'teaspoons' },
    stepIds: [2],
  },
  {
    id: 'baking-soda',
    section: 'cake',
    name: 'Baking soda',
    volume: { amount: 0.5, unit: 'teaspoon', unitPlural: 'teaspoons' },
    stepIds: [2],
  },
  {
    id: 'cinnamon',
    section: 'cake',
    name: 'Ground cinnamon',
    volume: { amount: 1.5, unit: 'teaspoon', unitPlural: 'teaspoons' },
    note: '+ extra pinch for topping',
    stepIds: [2, 8],
  },
  {
    id: 'ginger',
    section: 'cake',
    name: 'Ground ginger',
    volume: { amount: 1.5, unit: 'teaspoon', unitPlural: 'teaspoons' },
    stepIds: [2],
  },
  {
    id: 'cardamom',
    section: 'cake',
    name: 'Ground cardamom',
    volume: { amount: 1, unit: 'teaspoon', unitPlural: 'teaspoons' },
    stepIds: [2],
  },
  {
    id: 'salt',
    section: 'cake',
    name: 'Salt',
    volume: { amount: 0.75, unit: 'teaspoon', unitPlural: 'teaspoons' },
    stepIds: [2],
  },
  {
    id: 'eggs',
    section: 'cake',
    name: 'Eggs',
    volume: { amount: 2, unit: 'large', unitPlural: 'large' },
    stepIds: [3],
  },
  {
    id: 'brown-sugar',
    section: 'cake',
    name: 'Brown sugar',
    volume: { amount: 0.5, unit: 'cup', unitPlural: 'cups' },
    metric: { amount: 100, unit: 'g' },
    stepIds: [3],
  },
  {
    id: 'butter',
    section: 'cake',
    name: 'Butter',
    metric: { amount: 50, unit: 'g' },
    note: 'melted (+ extra to grease the tin)',
    stepIds: [1, 3],
  },
  {
    id: 'oil',
    section: 'cake',
    name: 'Vegetable oil',
    volume: { amount: 0.25, unit: 'cup', unitPlural: 'cups' },
    metric: { amount: 60, unit: 'ml' },
    stepIds: [3],
  },
  {
    id: 'buttermilk',
    section: 'cake',
    name: 'Buttermilk',
    volume: { amount: 0.5, unit: 'cup', unitPlural: 'cups' },
    metric: { amount: 120, unit: 'ml' },
    stepIds: [3],
  },
  {
    id: 'carrots',
    section: 'cake',
    name: 'Carrots',
    volume: { amount: 3, amountMax: 4, unit: 'medium', unitPlural: 'medium' },
    metric: { amount: 300, unit: 'g' },
    note: 'grated on large holes',
    stepIds: [4],
  },
  {
    id: 'walnuts',
    section: 'cake',
    name: 'Walnuts or pecans',
    volume: { amount: 0.5, unit: 'cup', unitPlural: 'cups' },
    metric: { amount: 70, unit: 'g' },
    note: 'roughly chopped',
    stepIds: [4],
  },
  {
    id: 'cream-cheese',
    section: 'frosting',
    name: 'Cream cheese',
    metric: { amount: 250, unit: 'g' },
    note: 'at room temperature',
    stepIds: [8],
  },
  {
    id: 'honey',
    section: 'frosting',
    name: 'Honey',
    volume: { amount: 3, unit: 'tablespoon', unitPlural: 'tablespoons' },
    note: '+ extra for drizzling',
    stepIds: [8],
  },
  {
    id: 'vanilla',
    section: 'frosting',
    name: 'Vanilla extract',
    volume: { amount: 1, unit: 'teaspoon', unitPlural: 'teaspoons' },
    stepIds: [8],
  },
];

export const STEPS: RecipeStep[] = [
  {
    id: 1,
    originalPart: 1,
    title: 'Preheat oven & prepare the loaf tin',
    instruction:
      'Preheat the oven to 180 °C (350 °F). Lightly butter an 8.5 × 22 cm (4 × 8 inch) loaf tin and line it with baking paper.',
    badge: '180 °C / 350 °F',
    tools: ['Oven', '8.5 × 22 cm loaf tin', 'Baking paper'],
    ingredientIds: ['butter'],
    durationMs: 6600,
    phases: [
      { until: 0.34, label: 'Heating oven to 180 °C (350 °F)' },
      { until: 0.67, label: 'Lightly buttering the loaf tin' },
      { until: 1, label: 'Lining tin with baking paper' },
    ],
  },
  {
    id: 2,
    originalPart: 2,
    title: 'Whisk the dry spiced ingredients',
    instruction:
      'In a large bowl, whisk together the all-purpose flour, baking powder, baking soda, cinnamon, ginger, cardamom, and salt until evenly aerated.',
    tools: ['Large mixing bowl', 'Balloon whisk'],
    ingredientIds: ['flour', 'baking-powder', 'baking-soda', 'cinnamon', 'ginger', 'cardamom', 'salt'],
    durationMs: 6600,
    phases: [
      { until: 0.35, label: 'Sifting flour & leaveners into bowl' },
      { until: 0.65, label: 'Adding cinnamon, ginger, cardamom & salt' },
      { until: 1, label: 'Whisking dry spices evenly' },
    ],
  },
  {
    id: 3,
    originalPart: 2,
    title: 'Beat eggs & sugar, then stir in wet ingredients',
    instruction:
      'Beat the eggs with the brown sugar until smooth. Stir in the melted butter, vegetable oil, and then the buttermilk.',
    tools: ['Medium bowl', 'Whisk'],
    ingredientIds: ['eggs', 'brown-sugar', 'butter', 'oil', 'buttermilk'],
    durationMs: 7600,
    phases: [
      { until: 0.3, label: 'Cracking eggs & adding brown sugar' },
      { until: 0.58, label: 'Beating into a caramel-gold ribbon' },
      { until: 1, label: 'Stirring in melted butter, oil & buttermilk' },
    ],
  },
  {
    id: 4,
    originalPart: 2,
    title: 'Combine wet into dry & fold in carrots and nuts',
    instruction:
      'Pour the wet ingredients into the flour mixture and combine just until blended. Whisk or fold in the grated carrots and walnuts.',
    tools: ['Large mixing bowl', 'Spatula / Whisk'],
    ingredientIds: ['flour', 'carrots', 'walnuts'],
    durationMs: 7600,
    phases: [
      { until: 0.38, label: 'Pouring wet mixture into spiced flour' },
      { until: 0.66, label: 'Mixing gently just until blended' },
      { until: 1, label: 'Folding in grated carrots & walnuts' },
    ],
  },
  {
    id: 5,
    originalPart: 2,
    title: 'Scrape batter into the prepared tin',
    instruction:
      'Scrape all of the thick, carrot-flecked batter from the bowl into the parchment-lined loaf tin and smooth the top gently.',
    tools: ['Silicone spatula', 'Prepared loaf tin'],
    ingredientIds: [],
    durationMs: 6400,
    phases: [
      { until: 0.55, label: 'Pouring carrot batter into lined tin' },
      { until: 0.82, label: 'Scraping the bowl clean with spatula' },
      { until: 1, label: 'Leveling the loaf surface' },
    ],
  },
  {
    id: 6,
    originalPart: 3,
    title: 'Bake for ~70 minutes & test the center',
    instruction:
      'Bake at 180 °C (350 °F) for about 70 minutes, until a wooden tester inserted into the center comes out clean.',
    badge: '~70 min · 180 °C',
    tools: ['Oven', 'Wooden tester / skewer'],
    ingredientIds: [],
    durationMs: 7800,
    phases: [
      { until: 0.55, label: 'Rising & browning in 180 °C oven' },
      { until: 0.78, label: 'Inserting wooden tester into center' },
      { until: 1, label: 'Tester comes out clean — ready!' },
    ],
  },
  {
    id: 7,
    originalPart: 3,
    title: 'Cool in tin for 15 minutes, then on a wire rack',
    instruction:
      'Let the carrot bread cool in the tin for 15 minutes, then lift it out and transfer onto a wire rack to cool completely before frosting.',
    badge: '15 min + full cool',
    tools: ['Loaf tin', 'Wire cooling rack'],
    ingredientIds: [],
    durationMs: 7000,
    phases: [
      { until: 0.42, label: 'Resting 15 minutes in the tin' },
      { until: 0.72, label: 'Lifting loaf onto wire cooling rack' },
      { until: 1, label: 'Cooling completely to room temp' },
    ],
  },
  {
    id: 8,
    originalPart: 4,
    title: 'Mix honey frosting, spread, drizzle & slice',
    instruction:
      'Using a spoon, combine the room-temperature cream cheese with honey and vanilla extract. Spread over the cooled loaf, drizzle with extra honey and a pinch of cinnamon, and eat at least two slices at once.',
    badge: 'Serve & enjoy',
    tools: ['Spoon', 'Small bowl', 'Bread knife'],
    ingredientIds: ['cream-cheese', 'honey', 'vanilla', 'cinnamon'],
    durationMs: 8200,
    phases: [
      { until: 0.34, label: 'Stirring cream cheese, honey & vanilla' },
      { until: 0.64, label: 'Spreading velvety frosting over loaf' },
      { until: 1, label: 'Drizzling honey, cinnamon & cutting 2 slices' },
    ],
  },
];

const UNICODE_FRACTIONS: Record<string, string> = {
  '0.25': '¼',
  '0.5': '½',
  '0.75': '¾',
  '0.33': '⅓',
  '0.67': '⅔',
};

export function formatCulinaryNumber(value: number): string {
  const whole = Math.floor(value + 1e-6);
  const rem = value - whole;
  const roundedRem = Math.round(rem * 4) / 4;
  if (roundedRem >= 1) {
    return String(whole + 1);
  }
  if (roundedRem <= 0.01) {
    return String(whole);
  }
  const fracStr = UNICODE_FRACTIONS[String(roundedRem)] ?? roundedRem.toFixed(2);
  return whole > 0 ? `${whole} ${fracStr}` : fracStr;
}

export function formatQuantity(spec: QuantitySpec | undefined, scale: number): string {
  if (!spec || spec.amount === undefined) return '—';
  const scaled = spec.amount * scale;
  if (spec.amountMax !== undefined) {
    const scaledMax = spec.amountMax * scale;
    const unit = scaledMax > 1 && spec.unitPlural ? spec.unitPlural : spec.unit;
    return `${formatCulinaryNumber(scaled)}–${formatCulinaryNumber(scaledMax)} ${unit}`;
  }
  const unit = scaled > 1 && spec.unitPlural ? spec.unitPlural : spec.unit;
  return `${formatCulinaryNumber(scaled)} ${unit}`;
}
