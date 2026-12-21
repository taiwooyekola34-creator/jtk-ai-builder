import { ProjectRecord, PromptTemplate } from '../types/builder';
import { generateProjectFiles } from '../utils/appGenerator';

export const PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'tpl_game_lagos_runner',
    title: 'Lagos Runner (3D Cartoon)',
    platform: 'game',
    accent: 'purple-blue',
    prompt:
      'Lagos Runner Stage 5: 3D cartoon African teenage boy in Lagos sunset city with HiDPI graphics, Lekki-Ikoyi bridge, home screen, independent Music & SFX volume settings, daily missions, saved stats, 60-120Hz delta-time physics, and fast Android touch controls.',
  },
  {
    id: 'tpl_android_tasks',
    title: 'Android Task Planner',
    platform: 'android',
    accent: 'purple-blue',
    prompt:
      'Create an Android task and study planner app called FocusDay for managing projects, priorities, and daily schedules.',
  },
  {
    id: 'tpl_iphone_budget',
    title: 'iPhone Expense Wallet',
    platform: 'iphone',
    accent: 'indigo-cyan',
    prompt:
      'Create an iPhone finance budget app named ClearLedger to track monthly bills, expenses, and savings goals.',
  },
  {
    id: 'tpl_web_store',
    title: 'Modern Gear Website',
    platform: 'website',
    accent: 'violet-teal',
    prompt:
      'Design a dark storefront website called Studio Goods for browsing minimalist desk gear, packs, and accessories.',
  },
  {
    id: 'tpl_game_nebula',
    title: 'Nebula Space Dodger',
    platform: 'game',
    accent: 'purple-blue',
    prompt:
      'Build an arcade space dodger game called Nebula Dodger with smooth touch controls and high score tracking.',
  },
];

export function buildLagosRunnerStarter(): ProjectRecord {
  const prompt =
    'Lagos Runner Stage 5: third-person 3D cartoon African teenage boy running through a polished Lagos sunset city with yellow Danfo buses, cars, barriers, roadblocks, overhead road signs, coin magnet power-up, home screen, Music & SFX volume settings, daily missions & rewards, saved high score & coins, and fast Android touch controls.';
  const generated = generateProjectFiles(prompt, 'game', 'purple-blue', {
    customName: 'Lagos Runner',
    gameMode: 'runner',
  });
  const timestamp = new Date().toISOString();
  return {
    id: 'starter_game_lagos_runner',
    name: 'Lagos Runner',
    prompt,
    platform: 'game',
    accent: 'purple-blue',
    category: generated.category,
    createdAt: timestamp,
    updatedAt: timestamp,
    files: generated.files,
  };
}

export function buildStarterProjects(): ProjectRecord[] {
  const now = Date.now();

  const specs = [
    {
      id: 'starter_android_focusday',
      name: 'FocusDay Android',
      prompt:
        'Create an Android task and study planner app called FocusDay for managing projects, priorities, and daily schedules.',
      platform: 'android' as const,
      accent: 'purple-blue' as const,
      offsetMs: 1000 * 60 * 14,
      gameMode: undefined,
    },
    {
      id: 'starter_iphone_clearledger',
      name: 'ClearLedger iOS',
      prompt:
        'Create an iPhone finance budget app named ClearLedger to track monthly bills, expenses, and savings goals.',
      platform: 'iphone' as const,
      accent: 'indigo-cyan' as const,
      offsetMs: 1000 * 60 * 65,
      gameMode: undefined,
    },
    {
      id: 'starter_web_studiogoods',
      name: 'Studio Goods Web',
      prompt:
        'Design a dark storefront website called Studio Goods for browsing minimalist desk gear, packs, and accessories.',
      platform: 'website' as const,
      accent: 'violet-teal' as const,
      offsetMs: 1000 * 60 * 140,
      gameMode: undefined,
    },
    {
      id: 'starter_game_nebula',
      name: 'Nebula Dodger',
      prompt:
        'Build an arcade space dodger game called Nebula Dodger with smooth touch controls and high score tracking.',
      platform: 'game' as const,
      accent: 'purple-blue' as const,
      offsetMs: 1000 * 60 * 210,
      gameMode: 'dodger' as const,
    },
  ];

  const others = specs.map((spec) => {
    const generated = generateProjectFiles(spec.prompt, spec.platform, spec.accent, {
      customName: spec.name,
      gameMode: spec.gameMode,
    });
    const timestamp = new Date(now - spec.offsetMs).toISOString();
    return {
      id: spec.id,
      name: spec.name,
      prompt: spec.prompt,
      platform: spec.platform,
      accent: spec.accent,
      category: generated.category,
      createdAt: timestamp,
      updatedAt: timestamp,
      files: generated.files,
    };
  });

  return [buildLagosRunnerStarter(), ...others];
}
