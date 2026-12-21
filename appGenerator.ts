import {
  AccentTheme,
  GameMode,
  GeneratedFiles,
  MobilePattern,
  ProjectRecord,
  TargetPlatform,
  WebsiteStyle,
} from '../types/builder';

interface AccentPalette {
  label: string;
  primary: string;
  secondary: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  muted: string;
}

export const ACCENT_PALETTES: Record<AccentTheme, AccentPalette> = {
  'purple-blue': {
    label: 'Royal Purple & Blue',
    primary: '#7C3AED',
    secondary: '#2563EB',
    surface: '#111625',
    surfaceAlt: '#171E31',
    border: 'rgba(148, 163, 184, 0.16)',
    text: '#F8FAFC',
    muted: '#94A3B8',
  },
  'indigo-cyan': {
    label: 'Deep Indigo & Cyan',
    primary: '#4F46E5',
    secondary: '#0891B2',
    surface: '#0F172A',
    surfaceAlt: '#162038',
    border: 'rgba(148, 163, 184, 0.16)',
    text: '#F8FAFC',
    muted: '#94A3B8',
  },
  'violet-teal': {
    label: 'Violet & Teal',
    primary: '#8B5CF6',
    secondary: '#0D9488',
    surface: '#101522',
    surfaceAlt: '#182032',
    border: 'rgba(148, 163, 184, 0.16)',
    text: '#F8FAFC',
    muted: '#94A3B8',
  },
  'blue-amber': {
    label: 'Cobalt Blue & Amber',
    primary: '#2563EB',
    secondary: '#D97706',
    surface: '#0E1420',
    surfaceAlt: '#161F31',
    border: 'rgba(148, 163, 184, 0.16)',
    text: '#F8FAFC',
    muted: '#94A3B8',
  },
};

interface DomainBlueprint {
  category: string;
  subtitle: string;
  ctaLabel: string;
  tabs: string[];
  items: Array<{
    title: string;
    meta: string;
    value: string;
    done?: boolean;
  }>;
  inputPlaceholder: string;
  summaryLabel: string;
}

export interface GeneratorOptions {
  customName?: string;
  gameMode?: GameMode;
  websiteStyle?: WebsiteStyle;
  mobilePattern?: MobilePattern;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildStandaloneHtml(html: string, css: string, js: string): string {
  let result = html;
  if (result.includes('<link rel="stylesheet" href="styles.css" />')) {
    result = result.replace(
      '<link rel="stylesheet" href="styles.css" />',
      `<style>\n${css}\n  </style>`
    );
  } else if (result.includes('</head>')) {
    result = result.replace('</head>', `  <style>\n${css}\n  </style>\n</head>`);
  } else {
    result = `<style>\n${css}\n</style>\n${result}`;
  }

  if (result.includes('<script src="app.js"></script>')) {
    result = result.replace(
      '<script src="app.js"></script>',
      `<script>\n${js}\n  </script>`
    );
  } else if (result.includes('</body>')) {
    result = result.replace('</body>', `  <script>\n${js}\n  </script>\n</body>`);
  } else {
    result = `${result}\n<script>\n${js}\n</script>`;
  }

  return result;
}

export function inferProjectName(prompt: string, platform: TargetPlatform): string {
  const cleaned = prompt.trim();
  if (!cleaned) {
    if (platform === 'android') return 'Nova Android App';
    if (platform === 'iphone') return 'Apex iOS App';
    if (platform === 'game') return 'Starlight Arcade';
    return 'Atlas Web Studio';
  }

  const namedMatch = cleaned.match(/(?:called|named|titled)\s+["']?([A-Za-z0-9\s&-]{2,28})["']?/i);
  if (namedMatch?.[1]) {
    return namedMatch[1].trim().replace(/[.,!?]+$/, '');
  }

  const stopWords = new Set([
    'create', 'build', 'make', 'design', 'generate', 'an', 'a', 'the', 'app', 'for',
    'with', 'and', 'that', 'website', 'web', 'android', 'iphone', 'ios', 'mobile',
    'game', 'playable', 'application', 'simple', 'modern', 'dark', 'clean', 'to', 'my',
    'of', 'in', 'on', 'using', 'html', 'css', 'javascript',
  ]);

  const words = cleaned
    .replace(/[^a-zA-Z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !stopWords.has(w.toLowerCase()))
    .slice(0, 3);

  if (words.length === 0) {
    if (platform === 'game') return 'Arcade Quest';
    if (platform === 'website') return 'Custom Website';
    return 'Custom Mobile App';
  }

  const title = words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

  if (platform === 'website' || platform === 'game') return title;
  return `${title} App`;
}

function detectGameMode(prompt: string, explicit?: GameMode): GameMode {
  if (explicit) return explicit;
  const lower = prompt.toLowerCase();
  if (/(lagos|runner|parkour|street|sprint|slide|character|boy|obstacle)/.test(lower)) return 'runner';
  if (/(memory|match|card|pair|flip|puzzle)/.test(lower)) return 'memory';
  if (/(tap|click|reaction|target|aim|whack|reflex)/.test(lower)) return 'tapper';
  return 'dodger';
}

function detectDomainBlueprint(prompt: string, platform: TargetPlatform): DomainBlueprint {
  const lower = prompt.toLowerCase();

  if (/(shop|store|ecommerce|market|product|cart|gear|backpack|buy|sell|catalog)/.test(lower)) {
    return {
      category: 'Commerce & Storefront',
      subtitle: 'Curated catalog with instant bag updates and quick checkout',
      ctaLabel: 'Add Item',
      tabs: ['Catalog', 'Featured', 'Bag'],
      items: [
        { title: 'Obsidian Alloy Laptop Stand', meta: 'Workspace · Anodized', value: '$78', done: false },
        { title: 'Matte Insulated Travel Flask', meta: 'Everyday · 750ml', value: '$42', done: true },
        { title: 'Studio Canvas Commuter Pack', meta: 'Carry · Water-resistant', value: '$112', done: false },
        { title: 'Modular USB-C Desk Lamp', meta: 'Lighting · Dimmable', value: '$64', done: false },
      ],
      inputPlaceholder: 'Add product listing (e.g. Ceramic Mug — $24)',
      summaryLabel: 'Items in Bag',
    };
  }

  if (/(finance|budget|expense|money|bank|wallet|crypto|invoice|payment|saving|ledger)/.test(lower)) {
    return {
      category: 'Finance & Budget',
      subtitle: 'Track cash flow, monthly targets, and recurring bills',
      ctaLabel: 'Record Entry',
      tabs: ['Overview', 'Expenses', 'Goals'],
      items: [
        { title: 'Monthly Studio Rent', meta: 'Housing · Auto-pay', value: '$1,450', done: true },
        { title: 'Cloud Hosting & Domains', meta: 'Infrastructure · Monthly', value: '$32', done: true },
        { title: 'Product Reserve Transfer', meta: 'Savings · Weekly', value: '$300', done: false },
        { title: 'Client Design Retainer', meta: 'Income · Pending', value: '+$950', done: false },
      ],
      inputPlaceholder: 'Add transaction (e.g. Software License — $19)',
      summaryLabel: 'Cleared Transactions',
    };
  }

  if (/(food|restaurant|cafe|coffee|menu|order|recipe|delivery|kitchen|pizza|bakery)/.test(lower)) {
    return {
      category: 'Food & Hospitality',
      subtitle: 'Seasonal dishes, kitchen specials, and quick table orders',
      ctaLabel: 'Add to Order',
      tabs: ['Menu', 'Specials', 'Order'],
      items: [
        { title: 'Charred Herb Flatbread', meta: 'Wood-fired · Sea salt', value: '$14', done: false },
        { title: 'Cold Brew Citrus Tonic', meta: 'Espresso bar · Chilled', value: '$6', done: true },
        { title: 'Crispy Maitake Rice Bowl', meta: 'Mains · Sesame glaze', value: '$21', done: false },
        { title: 'Dark Cacao Hazelnut Tart', meta: 'Pastry · House made', value: '$11', done: false },
      ],
      inputPlaceholder: 'Add dish or note (e.g. Extra sourdough)',
      summaryLabel: 'Items Selected',
    };
  }

  if (/(music|audio|podcast|radio|player|beat|song|playlist|sound)/.test(lower)) {
    return {
      category: 'Media & Audio',
      subtitle: 'Curated playlists, offline queue, and clean playback controls',
      ctaLabel: 'Queue Track',
      tabs: ['Library', 'Playlists', 'Queue'],
      items: [
        { title: 'Midnight Transit', meta: 'Ambient Mix · 4:18', value: 'Playing', done: true },
        { title: 'Rain on Glass', meta: 'Focus Piano · 3:42', value: 'Queued', done: false },
        { title: 'Solstice Horizon', meta: 'Electronic · 5:04', value: 'Queued', done: false },
        { title: 'Sunday Sketchbook', meta: 'Acoustic · 2:56', value: 'Saved', done: true },
      ],
      inputPlaceholder: 'Add track or podcast episode',
      summaryLabel: 'Saved Tracks',
    };
  }

  if (/(note|task|todo|planner|study|school|quiz|calendar|project|team|chat|crm)/.test(lower)) {
    return {
      category: 'Productivity & Workflow',
      subtitle: 'Focused daily tasks, structured milestones, and instant capture',
      ctaLabel: 'Add Task',
      tabs: ['Inbox', 'Schedule', 'Completed'],
      items: [
        { title: 'Finalize mobile release checklist', meta: 'Priority · Today 2:00 PM', value: 'High', done: true },
        { title: 'Review responsive spacing on Android', meta: 'Design · 25 min', value: 'Medium', done: false },
        { title: 'Send weekly client progress summary', meta: 'Client · 4:30 PM', value: 'High', done: false },
        { title: 'Organize launch assets & screenshots', meta: 'Release · 15 min', value: 'Low', done: false },
      ],
      inputPlaceholder: 'Type a new task or milestone...',
      summaryLabel: 'Tasks Completed',
    };
  }

  if (platform === 'website' || /(portfolio|agency|saas|landing|company|startup|blog|studio)/.test(lower)) {
    return {
      category: 'Web Experience',
      subtitle: prompt.trim().slice(0, 96) || 'Responsive multi-section website built with JTK AI BUILDER',
      ctaLabel: 'New Section',
      tabs: ['Overview', 'Showcase', 'Contact'],
      items: [
        { title: 'Hero & Value Proposition', meta: 'Above-the-fold · Responsive', value: 'Live', done: true },
        { title: 'Interactive Feature Grid', meta: '3-column desktop · 1-col mobile', value: 'Ready', done: false },
        { title: 'Client Case Studies', meta: 'Verified project highlights', value: '3 items', done: false },
        { title: 'Direct Inquiry Action Bar', meta: 'Fast contact capture', value: 'Active', done: false },
      ],
      inputPlaceholder: 'Add a section or featured item...',
      summaryLabel: 'Published Blocks',
    };
  }

  return {
    category: 'Custom Interactive App',
    subtitle: prompt.trim().slice(0, 96) || 'Interactive cross-device application built with JTK AI BUILDER',
    ctaLabel: 'Add Entry',
    tabs: ['Home', 'Explore', 'Saved'],
    items: [
      { title: 'Core Workspace Overview', meta: 'Ready · Interactive module', value: 'Active', done: true },
      { title: 'Quick Capture & Action Feed', meta: 'Tap to toggle item state', value: 'Ready', done: false },
      { title: 'Saved Collections & Bookmarks', meta: 'Stored in current session', value: '3 items', done: false },
      { title: 'Share & Export Configuration', meta: 'Clean HTML/CSS/JS output', value: 'Ready', done: false },
    ],
    inputPlaceholder: 'Create a new entry...',
    summaryLabel: 'Active Items',
  };
}

function generateLagosRunnerGameFiles(
  name: string,
  prompt: string,
  palette: AccentPalette
): { name: string; category: string; files: GeneratedFiles } {
  const safeTitle = escapeHtml(name);
  const safeHint = escapeHtml(
    prompt.trim().slice(0, 90) ||
      'Swipe anywhere or tap Left, Jump, Slide, Right — Dodge traffic and save coins.'
  );

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="theme-color" content="#090b12" />
  <title>${safeTitle}</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div class="game-shell">
    <header class="game-header">
      <div class="title-block">
        <p class="eyebrow">Lagos Sunset Sprint</p>
        <h1>${safeTitle}</h1>
      </div>
      <div class="header-actions">
        <button id="soundBtn" class="btn-secondary" type="button" aria-label="Open sound settings">Sound</button>
        <button id="missionsBtn" class="btn-secondary" type="button">Missions</button>
        <button id="pauseBtn" class="btn-primary" type="button">Pause</button>
      </div>
    </header>

    <div class="hud-bar">
      <div class="hud-item">
        <span class="hud-label">Score</span>
        <strong id="scoreValue" class="hud-value">0</strong>
      </div>
      <div class="hud-item">
        <span class="hud-label">Saved Coins</span>
        <strong id="coinsValue" class="hud-value">0</strong>
      </div>
      <div class="hud-item">
        <span class="hud-label">Best</span>
        <strong id="bestValue" class="hud-value">0</strong>
      </div>
      <div class="hud-item">
        <span class="hud-label">Magnet</span>
        <strong id="magnetValue" class="hud-value">Off</strong>
      </div>
    </div>

    <main class="stage-wrap">
      <div class="canvas-frame">
        <canvas id="gameCanvas" width="340" height="400" aria-label="${safeTitle} game canvas"></canvas>

        <div id="missionToast" class="mission-toast" role="status" aria-live="polite"></div>

        <section id="homeScreen" class="stage-overlay home-overlay is-visible" role="dialog" aria-label="Lagos Runner Home">
          <div class="home-card">
            <p class="home-kicker">Eko Sunset Edition</p>
            <h2 class="home-title">${safeTitle}</h2>
            <p class="home-sub">Sprint across Lagos roads, dodge yellow Danfo buses, slide under highway signs, and unlock daily coin rewards.</p>

            <div class="home-stats">
              <div class="m-stat">
                <span class="hud-label">Best Score</span>
                <strong id="homeBestValue" class="hud-value">0</strong>
              </div>
              <div class="m-stat">
                <span class="hud-label">Saved Coins</span>
                <strong id="homeCoinsValue" class="hud-value">0</strong>
              </div>
              <div class="m-stat">
                <span class="hud-label">Total Runs</span>
                <strong id="homeRunsValue" class="hud-value">0</strong>
              </div>
            </div>

            <button id="homePlayBtn" class="btn-primary btn-full" type="button">Play Now</button>

            <div class="home-secondary-row">
              <button id="homeMissionsBtn" class="btn-secondary btn-half" type="button">Daily Missions</button>
              <button id="homeSoundBtn" class="btn-secondary btn-half" type="button">Sound Settings</button>
            </div>
          </div>
        </section>

        <section id="pauseOverlay" class="stage-overlay" role="dialog" aria-label="Game paused">
          <div class="overlay-card">
            <h2>Game Paused</h2>
            <p id="pauseSummary" class="overlay-sub">Score: 0 · Run Coins: 0</p>
            <div class="overlay-actions">
              <button id="resumeOverlayBtn" class="btn-primary btn-full" type="button">Resume Run</button>
              <button id="missionsFromPauseBtn" class="btn-secondary btn-full" type="button">Daily Missions</button>
              <button id="soundFromPauseBtn" class="btn-secondary btn-full" type="button">Sound Settings</button>
              <button id="restartOverlayBtn" class="btn-secondary btn-full" type="button">Restart</button>
            </div>
          </div>
        </section>
      </div>

      <div class="runner-controls" aria-label="Movement controls">
        <button id="leftBtn" class="ctrl-btn" type="button">Left</button>
        <button id="jumpBtn" class="ctrl-btn ctrl-accent" type="button">Jump</button>
        <button id="slideBtn" class="ctrl-btn ctrl-accent" type="button">Slide</button>
        <button id="rightBtn" class="ctrl-btn" type="button">Right</button>
      </div>

      <div class="session-actions">
        <button id="startBtn" class="btn-primary btn-session" type="button">Start Run</button>
        <button id="restartBtn" class="btn-secondary btn-session" type="button">Restart</button>
      </div>

      <p class="game-hint">${safeHint}</p>

      <section id="missionsScreen" class="panel-modal" role="dialog" aria-label="Daily missions progress">
        <div class="modal-head">
          <div>
            <p class="eyebrow">Daily Challenges</p>
            <h2>Mission Progress</h2>
          </div>
          <button id="closeMissionsBtn" class="btn-secondary" type="button">Back</button>
        </div>

        <div class="missions-stats">
          <div class="m-stat">
            <span class="hud-label">High Score</span>
            <strong id="mBestValue" class="hud-value">0</strong>
          </div>
          <div class="m-stat">
            <span class="hud-label">Saved Coins</span>
            <strong id="mCoinsValue" class="hud-value">0</strong>
          </div>
          <div class="m-stat">
            <span class="hud-label">Daily Done</span>
            <strong id="mDoneValue" class="hud-value">0/5</strong>
          </div>
        </div>

        <div id="missionsList" class="missions-list"></div>

        <button id="missionsContinueBtn" class="btn-primary btn-full" type="button">Back to Game</button>
      </section>

      <section id="soundScreen" class="panel-modal" role="dialog" aria-label="Sound settings">
        <div class="modal-head">
          <div>
            <p class="eyebrow">Audio Controls</p>
            <h2>Sound Settings</h2>
          </div>
          <button id="closeSoundBtn" class="btn-secondary" type="button">Back</button>
        </div>

        <div class="sound-cards">
          <div class="sound-row">
            <div class="sound-meta">
              <strong class="sound-title">Background Music</strong>
              <span class="sound-desc">Lagos sunset synth groove during runs</span>
            </div>
            <button id="musicBtn" class="btn-secondary toggle-pill" type="button" aria-pressed="true">On</button>
          </div>

          <div class="volume-row">
            <div class="volume-head">
              <label for="musicVolRange" class="hud-label">Music Volume</label>
              <strong id="musicVolLabel" class="hud-value">75%</strong>
            </div>
            <input id="musicVolRange" class="vol-slider" type="range" min="0" max="100" value="75" />
          </div>

          <div class="sound-row">
            <div class="sound-meta">
              <strong class="sound-title">Sound Effects (SFX)</strong>
              <span class="sound-desc">Coins, jumps, slides, magnet &amp; crashes</span>
            </div>
            <button id="sfxBtn" class="btn-secondary toggle-pill" type="button" aria-pressed="true">On</button>
          </div>

          <div class="volume-row">
            <div class="volume-head">
              <label for="sfxVolRange" class="hud-label">SFX Volume</label>
              <strong id="sfxVolLabel" class="hud-value">85%</strong>
            </div>
            <input id="sfxVolRange" class="vol-slider" type="range" min="0" max="100" value="85" />
          </div>
        </div>

        <div class="sound-footer">
          <button id="testSoundBtn" class="btn-secondary btn-session" type="button">Test Audio</button>
          <button id="saveSoundBtn" class="btn-primary btn-session" type="button">Save &amp; Resume</button>
        </div>
      </section>
    </main>
  </div>
  <script src="app.js"></script>
</body>
</html>`;

  const css = `:root {
  --bg: #090b12;
  --surface: ${palette.surface};
  --surface-alt: ${palette.surfaceAlt};
  --border: ${palette.border};
  --primary: ${palette.primary};
  --secondary: ${palette.secondary};
  --text: ${palette.text};
  --muted: ${palette.muted};
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  -webkit-tap-highlight-color: transparent;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
  display: flex;
  justify-content: center;
  touch-action: manipulation;
  overscroll-behavior: contain;
}

.game-shell {
  width: 100%;
  max-width: 460px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.game-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.title-block {
  min-width: 0;
}

.eyebrow {
  font-size: 10px;
  color: var(--muted);
  margin-bottom: 1px;
}

h1 {
  font-size: 16px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.btn-primary, .btn-secondary {
  min-height: 40px;
  padding: 0 11px;
  border-radius: 10px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
  user-select: none;
  touch-action: manipulation;
  transition: transform 0.1s ease, opacity 0.14s ease, border-color 0.14s ease;
}

.btn-primary:active, .btn-secondary:active {
  transform: scale(0.96);
}

.btn-primary:disabled, .btn-secondary:disabled {
  opacity: 0.45;
  cursor: default;
}

.btn-primary {
  border: none;
  background: linear-gradient(135deg, var(--primary), var(--secondary));
  color: #fff;
}

.btn-secondary {
  border: 1px solid var(--border);
  background: var(--surface-alt);
  color: var(--text);
}

.btn-secondary[aria-pressed="true"].toggle-pill {
  border-color: rgba(124, 58, 237, 0.7);
  background: rgba(124, 58, 237, 0.24);
  color: #e9d5ff;
}

.btn-secondary[aria-pressed="false"].toggle-pill {
  color: var(--muted);
  opacity: 0.85;
}

.btn-secondary.has-claim {
  border-color: rgba(251, 191, 36, 0.75);
  color: #fde047;
}

.btn-full {
  width: 100%;
  min-height: 44px;
  font-size: 13px;
}

.btn-half {
  flex: 1;
  min-height: 42px;
  font-size: 12px;
}

.btn-session {
  flex: 1;
  min-height: 42px;
  font-size: 12.5px;
}

.hud-bar {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 6px;
}

.hud-item {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 6px 8px;
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.hud-label {
  font-size: 10px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hud-value {
  font-size: 14px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.stage-wrap {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.canvas-frame {
  position: relative;
  width: 100%;
  display: flex;
  justify-content: center;
}

#gameCanvas {
  width: 100%;
  max-width: 340px;
  height: auto;
  border-radius: 12px;
  border: 1px solid var(--border);
  display: block;
  touch-action: none;
}

.mission-toast {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translate(-50%, -8px);
  opacity: 0;
  background: rgba(15, 23, 42, 0.94);
  border: 1px solid rgba(251, 191, 36, 0.7);
  color: #fef08a;
  padding: 6px 12px;
  border-radius: 10px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  max-width: 92%;
  overflow: hidden;
  text-overflow: ellipsis;
  z-index: 9;
  pointer-events: none;
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.mission-toast.is-visible {
  opacity: 1;
  transform: translate(-50%, 0);
}

.stage-overlay {
  position: absolute;
  inset: 0;
  background: rgba(9, 11, 18, 0.72);
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
  z-index: 8;
  opacity: 0;
  pointer-events: none;
  transform: scale(0.98);
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.stage-overlay.home-overlay {
  align-items: flex-end;
  background: linear-gradient(180deg, rgba(9, 11, 18, 0.1) 0%, rgba(9, 11, 18, 0.85) 56%);
}

.stage-overlay.is-visible {
  opacity: 1;
  pointer-events: auto;
  transform: scale(1);
}

.home-card, .overlay-card {
  width: 100%;
  max-width: 296px;
  background: rgba(17, 22, 37, 0.94);
  border: 1px solid rgba(148, 163, 184, 0.22);
  border-radius: 14px;
  padding: 14px;
  text-align: center;
  display: flex;
  flex-direction: column;
  gap: 9px;
}

.home-kicker {
  font-size: 10.5px;
  font-weight: 700;
  color: #c4b5fd;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.home-title {
  font-size: 20px;
  font-weight: 800;
  color: #fff;
}

.home-sub {
  font-size: 11.5px;
  color: var(--muted);
  line-height: 1.4;
}

.home-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.home-secondary-row {
  display: flex;
  gap: 8px;
}

.overlay-card h2 {
  font-size: 18px;
  font-weight: 700;
}

.overlay-sub {
  font-size: 12px;
  color: #c4b5fd;
  font-variant-numeric: tabular-nums;
}

.overlay-actions {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-top: 2px;
}

.runner-controls {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 7px;
}

.ctrl-btn {
  min-height: 48px;
  border-radius: 11px;
  border: 1px solid var(--border);
  background: var(--surface-alt);
  color: var(--text);
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  user-select: none;
  touch-action: manipulation;
  transition: transform 0.08s ease, background 0.1s ease;
}

.ctrl-accent {
  border-color: rgba(124, 58, 237, 0.48);
  background: rgba(124, 58, 237, 0.2);
}

.ctrl-btn:active, .ctrl-btn.is-pressed {
  transform: scale(0.95);
  background: var(--primary);
  color: #fff;
}

.session-actions {
  width: 100%;
  display: flex;
  gap: 8px;
}

.game-hint {
  font-size: 10.5px;
  color: var(--muted);
  text-align: center;
  line-height: 1.35;
}

.panel-modal {
  position: absolute;
  inset: 0;
  z-index: 16;
  background: var(--surface);
  border-radius: 16px;
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  opacity: 0;
  pointer-events: none;
  transform: translateY(8px);
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.panel-modal.is-visible {
  opacity: 1;
  pointer-events: auto;
  transform: translateY(0);
}

.modal-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.modal-head h2 {
  font-size: 16px;
  font-weight: 700;
}

.missions-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
}

.m-stat {
  background: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 7px 8px;
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.missions-list {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-right: 2px;
}

.mission-row {
  background: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.mission-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8px;
}

.mission-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text);
}

.mission-desc {
  font-size: 11px;
  color: var(--muted);
  margin-top: 1px;
}

.mission-reward {
  font-size: 11px;
  font-weight: 700;
  color: #fde047;
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

.mission-bottom {
  display: flex;
  align-items: center;
  gap: 8px;
}

.mission-bar-wrap {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.mission-track {
  width: 100%;
  height: 6px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.9);
  overflow: hidden;
}

.mission-fill {
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--primary), #38bdf8);
  transition: width 0.2s ease;
}

.mission-count {
  font-size: 10.5px;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

.claim-btn {
  min-height: 38px;
  padding: 0 11px;
  border-radius: 9px;
  font-size: 11px;
  font-weight: 700;
  border: 1px solid var(--border);
  background: rgba(148, 163, 184, 0.1);
  color: var(--muted);
  white-space: nowrap;
  cursor: default;
}

.claim-btn.ready {
  border: none;
  background: linear-gradient(135deg, #f59e0b, #eab308);
  color: #090b12;
  cursor: pointer;
}

.claim-btn.claimed {
  border-color: rgba(34, 197, 94, 0.4);
  background: rgba(34, 197, 94, 0.14);
  color: #86efac;
}

.sound-cards {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.sound-row, .volume-row {
  background: var(--surface-alt);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 11px 12px;
}

.sound-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.sound-meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.sound-title {
  font-size: 13px;
  font-weight: 700;
}

.sound-desc {
  font-size: 11px;
  color: var(--muted);
}

.toggle-pill {
  min-width: 60px;
}

.volume-row {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.volume-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.vol-slider {
  width: 100%;
  height: 28px;
  accent-color: var(--primary);
  cursor: pointer;
}

.sound-footer {
  display: flex;
  gap: 8px;
}

@media (max-height: 600px) {
  .game-shell {
    padding: 8px 10px;
    gap: 6px;
  }
  .stage-wrap {
    padding: 8px;
    gap: 6px;
  }
  #gameCanvas {
    width: auto;
    max-height: 256px;
    aspect-ratio: 340 / 400;
  }
  .ctrl-btn {
    min-height: 44px;
  }
  .game-hint {
    display: none;
  }
}`;

  const js = `const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d", { alpha: false });
const scoreValue = document.getElementById("scoreValue");
const coinsValue = document.getElementById("coinsValue");
const bestValue = document.getElementById("bestValue");
const magnetValue = document.getElementById("magnetValue");
const soundBtn = document.getElementById("soundBtn");
const missionsBtn = document.getElementById("missionsBtn");
const pauseBtn = document.getElementById("pauseBtn");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");
const jumpBtn = document.getElementById("jumpBtn");
const slideBtn = document.getElementById("slideBtn");
const homeScreen = document.getElementById("homeScreen");
const homeBestValue = document.getElementById("homeBestValue");
const homeCoinsValue = document.getElementById("homeCoinsValue");
const homeRunsValue = document.getElementById("homeRunsValue");
const homePlayBtn = document.getElementById("homePlayBtn");
const homeMissionsBtn = document.getElementById("homeMissionsBtn");
const homeSoundBtn = document.getElementById("homeSoundBtn");
const pauseOverlay = document.getElementById("pauseOverlay");
const pauseSummary = document.getElementById("pauseSummary");
const resumeOverlayBtn = document.getElementById("resumeOverlayBtn");
const missionsFromPauseBtn = document.getElementById("missionsFromPauseBtn");
const soundFromPauseBtn = document.getElementById("soundFromPauseBtn");
const restartOverlayBtn = document.getElementById("restartOverlayBtn");
const missionsScreen = document.getElementById("missionsScreen");
const closeMissionsBtn = document.getElementById("closeMissionsBtn");
const missionsContinueBtn = document.getElementById("missionsContinueBtn");
const missionsList = document.getElementById("missionsList");
const mBestValue = document.getElementById("mBestValue");
const mCoinsValue = document.getElementById("mCoinsValue");
const mDoneValue = document.getElementById("mDoneValue");
const soundScreen = document.getElementById("soundScreen");
const closeSoundBtn = document.getElementById("closeSoundBtn");
const saveSoundBtn = document.getElementById("saveSoundBtn");
const musicBtn = document.getElementById("musicBtn");
const sfxBtn = document.getElementById("sfxBtn");
const musicVolRange = document.getElementById("musicVolRange");
const sfxVolRange = document.getElementById("sfxVolRange");
const musicVolLabel = document.getElementById("musicVolLabel");
const sfxVolLabel = document.getElementById("sfxVolLabel");
const testSoundBtn = document.getElementById("testSoundBtn");
const missionToast = document.getElementById("missionToast");

const VIEW_W = 340;
const VIEW_H = 400;
const LANES = [86, 170, 254];
const GROUND_Y = 334;
const HORIZON_Y = 128;
const SAVE_KEY = "lagos_runner_v1";

let dpr = 1;
let skyGradCache = null;
let roadGradCache = null;
let sunGlowCache = null;

function setupHiDPI() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(VIEW_W * dpr);
  canvas.height = Math.round(VIEW_H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  skyGradCache = ctx.createLinearGradient(0, 0, 0, HORIZON_Y);
  skyGradCache.addColorStop(0, "#100a2b");
  skyGradCache.addColorStop(0.4, "#4c1d95");
  skyGradCache.addColorStop(0.75, "#db2777");
  skyGradCache.addColorStop(1, "#f59e0b");

  roadGradCache = ctx.createLinearGradient(0, HORIZON_Y, 0, VIEW_H);
  roadGradCache.addColorStop(0, "#1c223d");
  roadGradCache.addColorStop(1, "#0d101d");

  sunGlowCache = ctx.createRadialGradient(170, HORIZON_Y - 14, 10, 170, HORIZON_Y - 14, 76);
  sunGlowCache.addColorStop(0, "rgba(254, 240, 138, 0.98)");
  sunGlowCache.addColorStop(0.42, "rgba(251, 146, 60, 0.55)");
  sunGlowCache.addColorStop(1, "rgba(219, 39, 119, 0)");
}

let state = "READY"; // READY | PLAYING | PAUSED | GAME_OVER
let missionsOpen = false;
let soundOpen = false;
let targetLane = 1;
let playerX = LANES[1];
let jumpY = 0;
let jumpVy = 0;
let slideTimer = 0;
let magnetTimer = 0;
let landSquash = 0;
let shakeTimer = 0;
let launchTimer = 0;
let runPhase = 0;
let idleClock = 0;
let roadOffset = 0;
let scoreFloat = 0;
let score = 0;
let best = 0;
let savedCoins = 0;
let totalRuns = 0;
let runCoins = 0;
let speed = 4.2;
let obstacles = [];
let pickups = [];
let particles = [];
let sceneryItems = [];
let bgVehicles = [];
let clouds = [];
let stars = [];
let spawnCooldown = 44;
let patternIndex = 0;

let lastScoreText = "";
let lastBestText = "";
let lastMagnetText = "";

let musicEnabled = true;
let sfxEnabled = true;
let musicVolume = 0.75;
let sfxVolume = 0.85;
let audioCtx = null;
let noiseBuffer = null;
let musicInterval = null;
let musicStep = 0;
let toastTimer = null;
let lastFrameTime = performance.now();

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return y + "-" + m + "-" + d;
}

function createDailyMissions() {
  return [
    { id: "coins", title: "Coin Hustler", desc: "Collect 20 coins", target: 20, progress: 0, reward: 50, claimed: false },
    { id: "jumps", title: "Sky Jumper", desc: "Perform 10 jumps", target: 10, progress: 0, reward: 35, claimed: false },
    { id: "slides", title: "Street Slider", desc: "Perform 6 slides", target: 6, progress: 0, reward: 35, claimed: false },
    { id: "score", title: "Lagos Sprinter", desc: "Score 450 in a run", target: 450, progress: 0, reward: 75, claimed: false },
    { id: "magnets", title: "Magnet Master", desc: "Pick up 1 Coin Magnet", target: 1, progress: 0, reward: 40, claimed: false },
  ];
}

let missionDate = getTodayKey();
let missions = createDailyMissions();

function normalizeLoadedState(data) {
  if (!data || typeof data !== "object") return;
  if (typeof data.bestScore === "number" && data.bestScore >= 0) {
    best = Math.max(best, Math.floor(data.bestScore));
  }
  if (typeof data.savedCoins === "number" && data.savedCoins >= 0) {
    savedCoins = Math.max(savedCoins, Math.floor(data.savedCoins));
  }
  if (typeof data.totalRuns === "number" && data.totalRuns >= 0) {
    totalRuns = Math.max(totalRuns, Math.floor(data.totalRuns));
  }
  if (typeof data.musicEnabled === "boolean") musicEnabled = data.musicEnabled;
  if (typeof data.sfxEnabled === "boolean") sfxEnabled = data.sfxEnabled;
  if (typeof data.musicVolume === "number") {
    musicVolume = Math.min(1, Math.max(0, data.musicVolume));
  }
  if (typeof data.sfxVolume === "number") {
    sfxVolume = Math.min(1, Math.max(0, data.sfxVolume));
  }

  const today = getTodayKey();
  if (data.missionDate === today && Array.isArray(data.missions) && data.missions.length > 0) {
    const fresh = createDailyMissions();
    missions = fresh.map((def) => {
      const saved = data.missions.find((m) => m && m.id === def.id);
      if (!saved) return def;
      return {
        ...def,
        progress: Math.min(def.target, Math.max(0, Number(saved.progress) || 0)),
        claimed: Boolean(saved.claimed),
      };
    });
    missionDate = today;
  } else {
    missionDate = today;
    missions = createDailyMissions();
  }
  syncPersistentHud();
  renderMissions();
  syncSoundUi();
}

function saveProgress() {
  const payload = {
    bestScore: best,
    savedCoins,
    totalRuns,
    musicEnabled,
    sfxEnabled,
    musicVolume,
    sfxVolume,
    missionDate,
    missions,
  };
  try {
    window.localStorage.setItem("jtk_" + SAVE_KEY, JSON.stringify(payload));
  } catch (e) {}
  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "JTK_GAME_SAVE", gameKey: SAVE_KEY, payload }, "*");
    }
  } catch (e) {}
}

function loadProgress() {
  try {
    const raw = window.localStorage.getItem("jtk_" + SAVE_KEY);
    if (raw) {
      normalizeLoadedState(JSON.parse(raw));
    }
  } catch (e) {}
  try {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage({ type: "JTK_GAME_LOAD_REQ", gameKey: SAVE_KEY }, "*");
    }
  } catch (e) {}
}

window.addEventListener("message", (event) => {
  const msg = event.data;
  if (msg && msg.type === "JTK_GAME_LOAD" && msg.gameKey === SAVE_KEY && msg.payload) {
    normalizeLoadedState(msg.payload);
  }
});

function syncPersistentHud() {
  const bestStr = String(best);
  if (lastBestText !== bestStr) {
    lastBestText = bestStr;
    bestValue.textContent = bestStr;
    mBestValue.textContent = bestStr;
    homeBestValue.textContent = bestStr;
  }
  const coinsStr = String(savedCoins);
  coinsValue.textContent = coinsStr;
  mCoinsValue.textContent = coinsStr;
  homeCoinsValue.textContent = coinsStr;
  homeRunsValue.textContent = String(totalRuns);

  const doneCount = missions.filter((m) => m.progress >= m.target).length;
  const claimableCount = missions.filter((m) => m.progress >= m.target && !m.claimed).length;
  mDoneValue.textContent = doneCount + "/" + missions.length;
  missionsBtn.textContent = claimableCount > 0 ? "Missions (" + claimableCount + ")" : "Missions";
  missionsBtn.classList.toggle("has-claim", claimableCount > 0);
}

function showMissionToast(text) {
  missionToast.textContent = text;
  missionToast.classList.add("is-visible");
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    missionToast.classList.remove("is-visible");
  }, 2500);
}

function updateMissionProgress(id, amount, isMaxMode) {
  const today = getTodayKey();
  if (missionDate !== today) {
    missionDate = today;
    missions = createDailyMissions();
  }
  const m = missions.find((item) => item.id === id);
  if (!m) return;
  const wasDone = m.progress >= m.target;
  if (isMaxMode) {
    m.progress = Math.min(m.target, Math.max(m.progress, amount));
  } else {
    m.progress = Math.min(m.target, m.progress + amount);
  }
  if (!wasDone && m.progress >= m.target) {
    showMissionToast("Mission Complete: " + m.title + " (+" + m.reward + " Coins)");
    playRewardSfx();
  }
  syncPersistentHud();
  if (missionsOpen) renderMissions();
}

function claimMission(id) {
  ensureAudio();
  const m = missions.find((item) => item.id === id);
  if (!m || m.progress < m.target || m.claimed) return;
  m.claimed = true;
  savedCoins += m.reward;
  playRewardSfx();
  syncPersistentHud();
  renderMissions();
  saveProgress();
  showMissionToast("Claimed +" + m.reward + " Coins!");
}

function renderMissions() {
  missionsList.innerHTML = "";
  missions.forEach((m) => {
    const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
    const isComplete = m.progress >= m.target;
    const row = document.createElement("div");
    row.className = "mission-row";

    const top = document.createElement("div");
    top.className = "mission-top";
    const info = document.createElement("div");
    const titleEl = document.createElement("div");
    titleEl.className = "mission-title";
    titleEl.textContent = m.title;
    const descEl = document.createElement("div");
    descEl.className = "mission-desc";
    descEl.textContent = m.desc;
    info.appendChild(titleEl);
    info.appendChild(descEl);

    const rewardEl = document.createElement("span");
    rewardEl.className = "mission-reward";
    rewardEl.textContent = "+" + m.reward + " Coins";
    top.appendChild(info);
    top.appendChild(rewardEl);

    const bottom = document.createElement("div");
    bottom.className = "mission-bottom";
    const barWrap = document.createElement("div");
    barWrap.className = "mission-bar-wrap";
    const track = document.createElement("div");
    track.className = "mission-track";
    const fill = document.createElement("div");
    fill.className = "mission-fill";
    fill.style.width = pct + "%";
    track.appendChild(fill);

    const countEl = document.createElement("span");
    countEl.className = "mission-count";
    countEl.textContent = m.progress + " / " + m.target;
    barWrap.appendChild(track);
    barWrap.appendChild(countEl);

    const btn = document.createElement("button");
    btn.type = "button";
    if (m.claimed) {
      btn.className = "claim-btn claimed";
      btn.textContent = "Claimed";
      btn.disabled = true;
    } else if (isComplete) {
      btn.className = "claim-btn ready";
      btn.textContent = "Claim +" + m.reward;
      btn.addEventListener("click", () => claimMission(m.id));
    } else {
      btn.className = "claim-btn";
      btn.textContent = "In Progress";
      btn.disabled = true;
    }

    bottom.appendChild(barWrap);
    bottom.appendChild(btn);
    row.appendChild(top);
    row.appendChild(bottom);
    missionsList.appendChild(row);
  });
  syncPersistentHud();
}

// Web Audio API Sound & Afrobeats Groove Engine
function ensureAudio() {
  try {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    if (!noiseBuffer && audioCtx) {
      const len = Math.floor(audioCtx.sampleRate * 0.25);
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = Math.random() * 2 - 1;
      }
    }
    return audioCtx;
  } catch (e) {
    return null;
  }
}

function playSynthNote(freq, startOffset, duration, type, peakGain, isMusic) {
  if (isMusic && (!musicEnabled || musicVolume <= 0)) return;
  if (!isMusic && (!sfxEnabled || sfxVolume <= 0)) return;
  const vol = isMusic ? musicVolume : sfxVolume;
  const scaledGain = Math.max(0.0002, peakGain * vol);

  const actx = ensureAudio();
  if (!actx) return;
  try {
    const t0 = actx.currentTime + startOffset;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(scaledGain, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  } catch (e) {}
}

function playCoinSfx() {
  playSynthNote(1174.66, 0, 0.075, "sine", 0.08, false);
  playSynthNote(1567.98, 0.055, 0.11, "triangle", 0.075, false);
}

function playMagnetSfx() {
  playSynthNote(523.25, 0, 0.09, "triangle", 0.075, false);
  playSynthNote(659.25, 0.06, 0.1, "triangle", 0.075, false);
  playSynthNote(987.77, 0.12, 0.15, "sine", 0.08, false);
}

function playJumpSfx() {
  if (!sfxEnabled || sfxVolume <= 0) return;
  const actx = ensureAudio();
  if (!actx) return;
  try {
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.12);
    gain.gain.setValueAtTime(Math.max(0.001, 0.085 * sfxVolume), now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.14);
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  } catch (e) {}
}

function playSlideSfx() {
  if (!sfxEnabled || sfxVolume <= 0) return;
  const actx = ensureAudio();
  if (!actx) return;
  try {
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.13);
    gain.gain.setValueAtTime(Math.max(0.001, 0.07 * sfxVolume), now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.14);
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start(now);
    osc.stop(now + 0.15);

    if (noiseBuffer) {
      const src = actx.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = actx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1400, now);
      const nGain = actx.createGain();
      nGain.gain.setValueAtTime(Math.max(0.001, 0.05 * sfxVolume), now);
      nGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.12);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(actx.destination);
      src.start(now);
      src.stop(now + 0.13);
    }
  } catch (e) {}
}

function playCollisionSfx() {
  if (!sfxEnabled || sfxVolume <= 0) return;
  const actx = ensureAudio();
  if (!actx) return;
  try {
    const now = actx.currentTime;
    const osc = actx.createOscillator();
    const gain = actx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(155, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.26);
    gain.gain.setValueAtTime(Math.max(0.001, 0.12 * sfxVolume), now);
    gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.28);
    osc.connect(gain);
    gain.connect(actx.destination);
    osc.start(now);
    osc.stop(now + 0.3);

    if (noiseBuffer) {
      const src = actx.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = actx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900, now);
      const nGain = actx.createGain();
      nGain.gain.setValueAtTime(Math.max(0.001, 0.095 * sfxVolume), now);
      nGain.gain.exponentialRampToValueAtTime(0.0005, now + 0.2);
      src.connect(filter);
      filter.connect(nGain);
      nGain.connect(actx.destination);
      src.start(now);
      src.stop(now + 0.22);
    }
  } catch (e) {}
}

function playRewardSfx() {
  playSynthNote(587.33, 0, 0.09, "triangle", 0.07, false);
  playSynthNote(739.99, 0.07, 0.09, "triangle", 0.07, false);
  playSynthNote(880.0, 0.14, 0.12, "triangle", 0.075, false);
  playSynthNote(1174.66, 0.22, 0.18, "sine", 0.08, false);
}

function playMusicTick() {
  if (!musicEnabled || musicVolume <= 0 || state !== "PLAYING" || missionsOpen || soundOpen || document.hidden) return;
  const actx = ensureAudio();
  if (!actx || actx.state !== "running") return;

  const bassPattern = [130.81, 0, 130.81, 155.56, 174.61, 0, 196.0, 174.61];
  const leadPattern = [523.25, 0, 622.25, 587.33, 523.25, 783.99, 0, 698.46, 523.25, 0, 622.25, 783.99, 698.46, 587.33, 523.25, 0];

  const bassFreq = bassPattern[musicStep % bassPattern.length];
  const leadFreq = leadPattern[musicStep % leadPattern.length];

  if (bassFreq > 0) {
    playSynthNote(bassFreq, 0, 0.15, "triangle", 0.042, true);
  }
  if (leadFreq > 0) {
    playSynthNote(leadFreq, 0, 0.12, "sine", 0.032, true);
  }
  if (musicStep % 2 === 1 && noiseBuffer) {
    try {
      const now = actx.currentTime;
      const src = actx.createBufferSource();
      src.buffer = noiseBuffer;
      const filter = actx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(6500, now);
      const gain = actx.createGain();
      gain.gain.setValueAtTime(Math.max(0.0002, 0.015 * musicVolume), now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(actx.destination);
      src.start(now);
      src.stop(now + 0.04);
    } catch (e) {}
  }

  musicStep = (musicStep + 1) % 16;
}

function updateMusicLoop() {
  const shouldPlay = musicEnabled && musicVolume > 0 && state === "PLAYING" && !missionsOpen && !soundOpen && !document.hidden;
  if (shouldPlay && !musicInterval) {
    ensureAudio();
    musicInterval = setInterval(playMusicTick, 165);
  } else if (!shouldPlay && musicInterval) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
}

function syncSoundUi() {
  musicBtn.textContent = musicEnabled ? "On" : "Off";
  musicBtn.setAttribute("aria-pressed", musicEnabled ? "true" : "false");
  sfxBtn.textContent = sfxEnabled ? "On" : "Off";
  sfxBtn.setAttribute("aria-pressed", sfxEnabled ? "true" : "false");

  const mPct = Math.round(musicVolume * 100);
  const sPct = Math.round(sfxVolume * 100);
  musicVolRange.value = String(mPct);
  sfxVolRange.value = String(sPct);
  musicVolLabel.textContent = mPct + "%";
  sfxVolLabel.textContent = sPct + "%";

  const bothOff = !musicEnabled && !sfxEnabled;
  soundBtn.textContent = bothOff ? "Muted" : "Sound";
}

function toggleMusic() {
  ensureAudio();
  musicEnabled = !musicEnabled;
  syncSoundUi();
  updateMusicLoop();
  if (musicEnabled) {
    playSynthNote(523.25, 0, 0.1, "sine", 0.055, true);
    playSynthNote(659.25, 0.07, 0.12, "sine", 0.055, true);
  }
  saveProgress();
}

function toggleSfx() {
  ensureAudio();
  sfxEnabled = !sfxEnabled;
  syncSoundUi();
  if (sfxEnabled) {
    playCoinSfx();
  }
  saveProgress();
}

function initEnvironment() {
  stars = [
    { x: 24, y: 14, r: 1.1, phase: 0.4 },
    { x: 78, y: 22, r: 1.4, phase: 1.6 },
    { x: 132, y: 12, r: 1.0, phase: 2.3 },
    { x: 214, y: 16, r: 1.3, phase: 0.9 },
    { x: 268, y: 24, r: 1.1, phase: 3.1 },
    { x: 318, y: 13, r: 1.4, phase: 1.9 },
  ];

  clouds = [
    { x: 52, y: 28, w: 54, speed: 0.14 },
    { x: 185, y: 20, w: 66, speed: 0.1 },
    { x: 290, y: 36, w: 48, speed: 0.16 },
  ];

  bgVehicles = [
    { x: 30, dir: 1, speed: 0.55, type: "danfo" },
    { x: 155, dir: -1, speed: 0.72, type: "car", color: "#38bdf8" },
    { x: 260, dir: 1, speed: 0.48, type: "keke" },
    { x: 315, dir: -1, speed: 0.62, type: "danfo" },
  ];

  const leftKinds = ["shop", "palm", "danfo", "lamp", "sign"];
  const rightKinds = ["palm", "shop", "lamp", "danfo", "sign"];
  const shopColors = ["#f97316", "#06b6d4", "#8b5cf6", "#eab308", "#ec4899"];
  const signTexts = ["SUYA", "LAGOS", "EKO", "LEKKI", "ANKARA"];

  sceneryItems = [];
  for (let i = 0; i < 6; i++) {
    const z = 0.08 + i * 0.16;
    sceneryItems.push({
      side: -1,
      z,
      kind: leftKinds[i % leftKinds.length],
      color: shopColors[i % shopColors.length],
      label: signTexts[i % signTexts.length],
      seed: i * 1.7,
    });
    sceneryItems.push({
      side: 1,
      z: z + 0.08,
      kind: rightKinds[i % rightKinds.length],
      color: shopColors[(i + 2) % shopColors.length],
      label: signTexts[(i + 2) % signTexts.length],
      seed: i * 2.3,
    });
  }
}

function getPoseName() {
  if (state === "READY") return "Standing";
  if (jumpY > 2) return "Jumping";
  if (slideTimer > 0) return "Sliding";
  return state === "PLAYING" ? "Running" : "Standing";
}

function syncUiState() {
  homeScreen.classList.toggle("is-visible", state === "READY" && !missionsOpen && !soundOpen);
  pauseOverlay.classList.toggle("is-visible", state === "PAUSED" && !missionsOpen && !soundOpen);
  missionsScreen.classList.toggle("is-visible", missionsOpen);
  soundScreen.classList.toggle("is-visible", soundOpen);
  pauseSummary.textContent = "Score: " + score + " · Run Coins: " + runCoins;

  if (state === "PLAYING") {
    pauseBtn.textContent = "Pause";
    pauseBtn.disabled = false;
    startBtn.textContent = "Running";
  } else if (state === "PAUSED") {
    pauseBtn.textContent = "Resume";
    pauseBtn.disabled = false;
    startBtn.textContent = "Resume";
  } else if (state === "GAME_OVER") {
    pauseBtn.textContent = "Pause";
    pauseBtn.disabled = true;
    startBtn.textContent = "Play Again";
  } else {
    pauseBtn.textContent = "Pause";
    pauseBtn.disabled = true;
    startBtn.textContent = "Start Run";
  }
  updateMusicLoop();
}

function startRun() {
  ensureAudio();
  missionsOpen = false;
  soundOpen = false;
  if (state === "READY") {
    totalRuns += 1;
    launchTimer = 26;
    state = "PLAYING";
    saveProgress();
    syncPersistentHud();
    syncUiState();
  } else if (state === "PAUSED") {
    resumeGame();
  } else if (state === "GAME_OVER") {
    resetGame(true);
  }
}

function pauseGame() {
  if (state !== "PLAYING") return;
  state = "PAUSED";
  saveProgress();
  syncUiState();
}

function resumeGame() {
  ensureAudio();
  if (state !== "PAUSED") return;
  missionsOpen = false;
  soundOpen = false;
  state = "PLAYING";
  syncUiState();
}

function togglePause() {
  ensureAudio();
  if (state === "PLAYING") {
    pauseGame();
  } else if (state === "PAUSED") {
    resumeGame();
  } else if (state === "READY") {
    startRun();
  }
}

function openMissions() {
  ensureAudio();
  if (state === "PLAYING") {
    state = "PAUSED";
    saveProgress();
  }
  soundOpen = false;
  missionsOpen = true;
  renderMissions();
  missionsContinueBtn.textContent = state === "PAUSED" ? "Resume Game" : "Back to Game";
  syncUiState();
}

function closeMissions(shouldResume) {
  missionsOpen = false;
  if (shouldResume && state === "PAUSED") {
    state = "PLAYING";
  }
  syncUiState();
}

function openSoundSettings() {
  ensureAudio();
  if (state === "PLAYING") {
    state = "PAUSED";
    saveProgress();
  }
  missionsOpen = false;
  soundOpen = true;
  syncSoundUi();
  saveSoundBtn.textContent = state === "PAUSED" ? "Save & Resume" : "Save & Back";
  syncUiState();
}

function closeSoundSettings(shouldResume) {
  soundOpen = false;
  saveProgress();
  if (shouldResume && state === "PAUSED") {
    state = "PLAYING";
  }
  syncUiState();
}

function resetGame(autoStart) {
  ensureAudio();
  missionsOpen = false;
  soundOpen = false;
  targetLane = 1;
  playerX = LANES[1];
  jumpY = 0;
  jumpVy = 0;
  slideTimer = 0;
  magnetTimer = 0;
  landSquash = 0;
  shakeTimer = 0;
  runCoins = 0;
  scoreFloat = 0;
  score = 0;
  speed = 4.2;
  obstacles = [];
  pickups = [];
  particles = [];
  spawnCooldown = 36;
  patternIndex = 0;
  initEnvironment();

  if (autoStart) {
    totalRuns += 1;
    launchTimer = 26;
    state = "PLAYING";
    saveProgress();
  } else {
    launchTimer = 0;
    state = "READY";
  }

  lastScoreText = "0";
  lastMagnetText = "Off";
  scoreValue.textContent = "0";
  magnetValue.textContent = "Off";
  syncPersistentHud();
  syncUiState();
}

function moveLeft() {
  ensureAudio();
  if (missionsOpen || soundOpen) return;
  if (state === "READY") startRun();
  if (state !== "PLAYING") return;
  targetLane = Math.max(0, targetLane - 1);
}

function moveRight() {
  ensureAudio();
  if (missionsOpen || soundOpen) return;
  if (state === "READY") startRun();
  if (state !== "PLAYING") return;
  targetLane = Math.min(2, targetLane + 1);
}

function triggerJump() {
  ensureAudio();
  if (missionsOpen || soundOpen) return;
  if (state === "READY") startRun();
  if (state !== "PLAYING") return;
  if (jumpY === 0) {
    slideTimer = 0;
    jumpVy = 12.6;
    playJumpSfx();
    spawnDust(playerX, GROUND_Y - 4, 6, "rgba(196, 181, 253, ");
    updateMissionProgress("jumps", 1, false);
  }
}

function triggerSlide() {
  ensureAudio();
  if (missionsOpen || soundOpen) return;
  if (state === "READY") startRun();
  if (state !== "PLAYING") return;
  if (jumpY > 0) {
    jumpVy = Math.min(jumpVy, -8.5);
  }
  if (slideTimer <= 4) {
    updateMissionProgress("slides", 1, false);
  }
  slideTimer = 34;
  playSlideSfx();
  spawnDust(playerX, GROUND_Y - 4, 5, "rgba(196, 181, 253, ");
}

function spawnDust(x, y, count, colorPrefix) {
  const prefix = colorPrefix || "rgba(196, 181, 253, ";
  for (let i = 0; i < count; i++) {
    if (particles.length >= 34) particles.shift();
    particles.push({
      x: x + (Math.random() - 0.5) * 24,
      y: y + (Math.random() - 0.5) * 6,
      vx: (Math.random() - 0.5) * 2.4,
      vy: -0.7 - Math.random() * 1.5,
      life: 18 + Math.random() * 10,
      maxLife: 28,
      r: 2.3 + Math.random() * 2.4,
      colorPrefix: prefix,
    });
  }
}

function drawRoundedRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function drawDanfoSprite(x, y, scale, facingDir) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * (facingDir < 0 ? -1 : 1), scale);

  ctx.fillStyle = "rgba(0, 0, 0, 0.36)";
  drawRoundedRect(-26, -3, 52, 7, 3);
  ctx.fill();

  const busGrad = ctx.createLinearGradient(0, -34, 0, -4);
  busGrad.addColorStop(0, "#fde047");
  busGrad.addColorStop(0.6, "#facc15");
  busGrad.addColorStop(1, "#ca8a04");
  ctx.fillStyle = busGrad;
  drawRoundedRect(-25, -33, 50, 29, 6);
  ctx.fill();

  ctx.fillStyle = "#475569";
  drawRoundedRect(-18, -37, 34, 4, 2);
  ctx.fill();

  ctx.fillStyle = "#18181b";
  ctx.fillRect(-25, -17, 50, 3);
  ctx.fillRect(-25, -12, 50, 2);

  ctx.fillStyle = "#1e293b";
  drawRoundedRect(-20, -30, 12, 10, 2);
  drawRoundedRect(-5, -30, 13, 10, 2);
  drawRoundedRect(11, -30, 11, 10, 2);
  ctx.fill();
  ctx.fillStyle = "rgba(125, 211, 252, 0.35)";
  ctx.fillRect(-18, -29, 4, 8);
  ctx.fillRect(13, -29, 4, 8);

  ctx.fillStyle = "#fef08a";
  ctx.fillRect(21, -13, 4, 4);
  ctx.fillStyle = "#dc2626";
  ctx.fillRect(-25, -13, 3, 4);

  ctx.fillStyle = "#09090b";
  ctx.beginPath();
  ctx.arc(-14, -3, 5.5, 0, Math.PI * 2);
  ctx.arc(14, -3, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#cbd5e1";
  ctx.beginPath();
  ctx.arc(-14, -3, 2.2, 0, Math.PI * 2);
  ctx.arc(14, -3, 2.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawSceneryItem(item) {
  const s = 0.24 + item.z * 0.96;
  const horizonEdge = item.side < 0 ? 94 : 246;
  const nearEdge = item.side < 0 ? 18 : 322;
  const x = horizonEdge + item.z * (nearEdge - horizonEdge);
  const y = HORIZON_Y + item.z * (GROUND_Y - HORIZON_Y);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  if (item.kind === "shop") {
    const dir = item.side < 0 ? 1 : -1;
    ctx.fillStyle = "#1e1b4b";
    ctx.fillRect(dir < 0 ? -34 : 18, -76, 16, 76);

    ctx.fillStyle = item.color;
    drawRoundedRect(-24, -78, 48, 78, 4);
    ctx.fill();

    ctx.fillStyle = "#312e81";
    ctx.fillRect(-26, -84, 52, 7);
    ctx.fillStyle = "#0ea5e9";
    drawRoundedRect(-12, -96, 16, 12, 3);
    ctx.fill();

    ctx.fillStyle = "#94a3b8";
    drawRoundedRect(8, -72, 10, 7, 1.5);
    ctx.fill();

    ctx.fillStyle = "#fef08a";
    drawRoundedRect(-16, -68, 12, 12, 2);
    drawRoundedRect(-1, -68, 8, 12, 2);
    ctx.fill();

    ctx.fillStyle = "#facc15";
    drawRoundedRect(-26, -44, 52, 11, 3);
    ctx.fill();
    ctx.fillStyle = "#7c3aed";
    ctx.fillRect(-20, -44, 8, 11);
    ctx.fillRect(-2, -44, 8, 11);
    ctx.fillRect(14, -44, 8, 11);

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(-17, -54, 34, 8);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 6px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(item.label, 0, -48);

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-12, -31, 24, 31);
    ctx.fillStyle = "rgba(253, 224, 71, 0.2)";
    ctx.fillRect(-9, -28, 18, 28);
  } else if (item.kind === "palm") {
    const sway = Math.sin(idleClock * 2.2 + item.seed) * 4;
    ctx.strokeStyle = "#78350f";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(item.side * -8, -42, sway * 0.5, -80);
    ctx.stroke();

    ctx.fillStyle = "#451a03";
    ctx.beginPath();
    ctx.arc(sway * 0.5 - 3, -76, 3.5, 0, Math.PI * 2);
    ctx.arc(sway * 0.5 + 3, -76, 3.5, 0, Math.PI * 2);
    ctx.fill();

    const frondAngles = [-2.5, -1.9, -1.1, -0.4, 0.3, 0.9];
    frondAngles.forEach((ang, idx) => {
      ctx.save();
      ctx.translate(sway * 0.5, -80);
      ctx.rotate(ang + sway * 0.015);
      ctx.fillStyle = idx % 2 === 0 ? "#22c55e" : "#16a34a";
      ctx.beginPath();
      ctx.ellipse(16, 0, 18, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  } else if (item.kind === "lamp") {
    const armDir = item.side < 0 ? 1 : -1;
    const glow = ctx.createRadialGradient(armDir * 14, -68, 2, armDir * 14, -40, 38);
    glow.addColorStop(0, "rgba(253, 224, 71, 0.55)");
    glow.addColorStop(1, "rgba(253, 224, 71, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(armDir * 14, -46, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -76);
    ctx.lineTo(armDir * 16, -72);
    ctx.stroke();

    ctx.fillStyle = "#fef08a";
    drawRoundedRect(armDir > 0 ? 10 : -20, -73, 10, 5, 2);
    ctx.fill();
  } else if (item.kind === "danfo") {
    ctx.restore();
    const curbOffset = item.side < 0 ? 12 * s : -12 * s;
    drawDanfoSprite(x + curbOffset, y + 2 * s, s * 0.9, item.side < 0 ? 1 : -1);
    return;
  } else if (item.kind === "sign") {
    ctx.fillStyle = "#64748b";
    ctx.fillRect(-2, -52, 4, 52);
    ctx.fillStyle = "#15803d";
    drawRoundedRect(-22, -68, 44, 22, 4);
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.strokeRect(-20, -66, 40, 18);
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 8px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(item.label, 0, -54);
  }

  ctx.restore();
}

function drawLagosBackdrop(dt) {
  ctx.fillStyle = skyGradCache;
  ctx.fillRect(0, 0, VIEW_W, HORIZON_Y);

  stars.forEach((st) => {
    const alpha = 0.35 + Math.sin(idleClock * 2.4 + st.phase) * 0.25;
    ctx.fillStyle = "rgba(248, 250, 252, " + alpha.toFixed(2) + ")";
    ctx.beginPath();
    ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = sunGlowCache;
  ctx.beginPath();
  ctx.arc(170, HORIZON_Y - 14, 76, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#fef08a";
  ctx.beginPath();
  ctx.arc(170, HORIZON_Y - 14, 20, 0, Math.PI * 2);
  ctx.fill();

  clouds.forEach((c) => {
    if (state !== "PAUSED") {
      c.x += c.speed * (state === "PLAYING" ? 1.5 : 0.6) * dt;
      if (c.x - c.w > VIEW_W) c.x = -c.w;
    }
    ctx.fillStyle = "rgba(253, 186, 116, 0.26)";
    drawRoundedRect(c.x, c.y, c.w, 12, 6);
    ctx.fill();
    drawRoundedRect(c.x + 10, c.y - 6, c.w * 0.6, 10, 5);
    ctx.fill();
  });

  const skyline = [
    [6, 66, 26, 62, "#1e1b4b"],
    [35, 52, 22, 76, "#2e1065"],
    [60, 74, 28, 54, "#1e293b"],
    [92, 60, 24, 68, "#312e81"],
    [224, 58, 24, 70, "#312e81"],
    [252, 46, 28, 82, "#1e1b4b"],
    [284, 68, 22, 60, "#2e1065"],
    [310, 56, 26, 72, "#1e293b"],
  ];
  skyline.forEach(([bx, by, bw, bh, col]) => {
    ctx.fillStyle = col;
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = "rgba(253, 224, 71, 0.5)";
    for (let wy = by + 8; wy < HORIZON_Y - 14; wy += 11) {
      ctx.fillRect(bx + 5, wy, 4, 5);
      ctx.fillRect(bx + bw - 9, wy, 4, 5);
    }
  });

  // Lagos Lagoon shimmer + Lekki-Ikoyi cable-stayed bridge
  ctx.fillStyle = "rgba(251, 146, 60, 0.28)";
  ctx.fillRect(114, HORIZON_Y - 14, 112, 5);
  ctx.strokeStyle = "rgba(254, 240, 138, 0.72)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(116, HORIZON_Y - 10);
  ctx.lineTo(170, HORIZON_Y - 56);
  ctx.lineTo(224, HORIZON_Y - 10);
  ctx.moveTo(136, HORIZON_Y - 10);
  ctx.lineTo(170, HORIZON_Y - 46);
  ctx.lineTo(204, HORIZON_Y - 10);
  ctx.moveTo(170, HORIZON_Y - 58);
  ctx.lineTo(170, HORIZON_Y - 10);
  ctx.stroke();

  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, HORIZON_Y - 10, VIEW_W, 12);
  ctx.fillStyle = "#475569";
  ctx.fillRect(0, HORIZON_Y - 10, VIEW_W, 2);

  bgVehicles.forEach((v) => {
    if (state !== "PAUSED") {
      const mult = state === "PLAYING" ? 1.4 : 0.8;
      v.x += v.dir * v.speed * mult * dt;
      if (v.dir > 0 && v.x > VIEW_W + 32) v.x = -32;
      if (v.dir < 0 && v.x < -32) v.x = VIEW_W + 32;
    }

    if (v.type === "danfo") {
      ctx.fillStyle = "#facc15";
      drawRoundedRect(v.x - 11, HORIZON_Y - 20, 22, 10, 2);
      ctx.fill();
      ctx.fillStyle = "#18181b";
      ctx.fillRect(v.x - 11, HORIZON_Y - 14, 22, 2);
    } else if (v.type === "keke") {
      ctx.fillStyle = "#22c55e";
      drawRoundedRect(v.x - 7, HORIZON_Y - 18, 14, 8, 3);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.fillRect(v.x - 4, HORIZON_Y - 17, 8, 3);
    } else {
      ctx.fillStyle = v.color || "#38bdf8";
      drawRoundedRect(v.x - 9, HORIZON_Y - 17, 18, 7, 2);
      ctx.fill();
    }
  });

  ctx.fillStyle = roadGradCache;
  ctx.fillRect(0, HORIZON_Y, VIEW_W, VIEW_H - HORIZON_Y);

  ctx.fillStyle = "#2b3257";
  ctx.beginPath();
  ctx.moveTo(0, HORIZON_Y);
  ctx.lineTo(100, HORIZON_Y);
  ctx.lineTo(32, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(240, HORIZON_Y);
  ctx.lineTo(VIEW_W, HORIZON_Y);
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.lineTo(308, VIEW_H);
  ctx.fill();

  ctx.strokeStyle = "#f59e0b";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(100, HORIZON_Y);
  ctx.lineTo(32, VIEW_H);
  ctx.moveTo(240, HORIZON_Y);
  ctx.lineTo(308, VIEW_H);
  ctx.stroke();

  ctx.strokeStyle = "rgba(254, 240, 138, 0.45)";
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 16]);
  ctx.lineDashOffset = -roadOffset;
  ctx.beginPath();
  ctx.moveTo(146, HORIZON_Y + 4);
  ctx.lineTo(126, VIEW_H);
  ctx.moveTo(194, HORIZON_Y + 4);
  ctx.lineTo(214, VIEW_H);
  ctx.stroke();
  ctx.setLineDash([]);

  if (state === "PLAYING") {
    sceneryItems.forEach((item) => {
      item.z += 0.011 * (speed / 4.2) * dt;
      if (item.z > 1.18) {
        item.z = 0.04;
      }
    });
  }
  sceneryItems
    .slice()
    .sort((a, b) => a.z - b.z)
    .forEach(drawSceneryItem);
}

function draw3DCartoonBoy(x, groundY, jumpHeight, pose, clock) {
  const shadowScale = Math.max(0.42, 1 - jumpHeight / 150);
  ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
  ctx.beginPath();
  ctx.ellipse(x, groundY + 6, 26 * shadowScale, 8 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  const y = groundY - jumpHeight;
  const laneLean =
    state === "PLAYING"
      ? Math.max(-0.18, Math.min(0.18, (LANES[targetLane] - x) * 0.0038))
      : 0;

  ctx.save();
  ctx.translate(x, y);

  if (landSquash > 0.01) {
    const sx = 1 + landSquash * 0.14;
    const sy = 1 - landSquash * 0.12;
    ctx.scale(sx, sy);
  }

  let bob = 0;
  let bodyLean = laneLean;
  let leftCycle = 0;
  let rightCycle = 0;
  let leftArm = 0;
  let rightArm = 0;
  let packBounce = 0;
  let headTurn = 0;
  let slideOffsetY = 0;
  let slidePitch = 0;

  if (pose === "Standing") {
    bob = Math.sin(clock * 2.6) * 1.6;
    headTurn = Math.sin(clock * 1.1) * 1.5;
    leftArm = 0.08 + Math.sin(clock * 2.6) * 0.04;
    rightArm = -0.08 - Math.sin(clock * 2.6) * 0.04;
  } else if (pose === "Running") {
    bob = Math.abs(Math.sin(runPhase * 2)) * -4.2;
    packBounce = Math.cos(runPhase * 2) * 1.8;
    leftCycle = Math.sin(runPhase);
    rightCycle = -Math.sin(runPhase);
    leftArm = -leftCycle;
    rightArm = -rightCycle;
  } else if (pose === "Jumping") {
    bob = -4;
    packBounce = -2.5;
    leftCycle = 0.65;
    rightCycle = 0.35;
    leftArm = -0.95;
    rightArm = -0.95;
  } else if (pose === "Sliding") {
    slideOffsetY = 21;
    slidePitch = 0.42;
    bob = 0;
    packBounce = 1.5;
    leftCycle = -0.75;
    rightCycle = 0.55;
    leftArm = -0.75;
    rightArm = 0.75;
  }

  ctx.translate(0, bob + slideOffsetY);
  ctx.rotate(bodyLean);

  function drawRearLeg(offsetX, cycle) {
    ctx.save();
    const isBackswing = cycle > 0;
    const strideScale =
      pose === "Sliding" ? 0.88 : 1 + cycle * 0.11;
    const liftY =
      pose === "Jumping"
        ? -9 - cycle * 4
        : pose === "Sliding"
        ? -4
        : isBackswing
        ? -cycle * 11
        : 0;
    const spreadX =
      pose === "Sliding" ? offsetX * 1.25 : offsetX + laneLean * 10;

    ctx.translate(spreadX, -29 + liftY * 0.35);
    ctx.scale(strideScale, strideScale);

    ctx.fillStyle = "#1e293b";
    drawRoundedRect(-5.5, 0, 11, 16, 5);
    ctx.fill();

    const calfH = isBackswing ? 13 - cycle * 4 : 13;
    ctx.fillStyle = "#0f172a";
    drawRoundedRect(-5, 13, 10, calfH, 4);
    ctx.fill();

    // Jogger ankle cuff & sock trim
    ctx.fillStyle = "#334155";
    drawRoundedRect(-5, 11 + calfH - 4, 10, 3, 1.5);
    ctx.fill();

    const shoeY = 12 + calfH - 2;
    if ((pose === "Running" && isBackswing && cycle > 0.25) || pose === "Jumping") {
      ctx.fillStyle = "#ef4444";
      drawRoundedRect(-6.5, shoeY - 4, 13, 9, 4);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      drawRoundedRect(-4.5, shoeY - 3, 9, 3, 1.5);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      drawRoundedRect(-6.5, shoeY + 2, 13, 7, 3);
      ctx.fill();
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-4, shoeY + 4.5); ctx.lineTo(4, shoeY + 4.5);
      ctx.moveTo(-4, shoeY + 7); ctx.lineTo(4, shoeY + 7);
      ctx.stroke();
    } else {
      ctx.fillStyle = "#ef4444";
      drawRoundedRect(-6.5, shoeY - 2, 13, 8, 4);
      ctx.fill();
      ctx.fillStyle = "#38bdf8";
      drawRoundedRect(-4, shoeY - 1, 8, 3, 1.5);
      ctx.fill();
      ctx.fillStyle = "#f8fafc";
      drawRoundedRect(-6.5, shoeY + 4, 13, 3.5, 2);
      ctx.fill();
    }

    ctx.restore();
  }

  drawRearLeg(-8.5, leftCycle);
  drawRearLeg(8.5, rightCycle);

  function drawRearArm(offsetX, armPhase) {
    ctx.save();
    const isLeft = offsetX < 0;
    const swingY = pose === "Jumping" ? -10 : armPhase * 8;
    const outX =
      pose === "Jumping"
        ? (isLeft ? -5 : 5)
        : pose === "Sliding"
        ? (isLeft ? -8 : 8)
        : 0;
    const armScale = pose === "Running" ? 1 + armPhase * 0.08 : 1;

    ctx.translate(offsetX + outX, -59 + slidePitch * 8);
    ctx.rotate((isLeft ? 0.16 : -0.16) + armPhase * 0.35);
    ctx.scale(armScale, armScale);

    ctx.fillStyle = "#2563eb";
    drawRoundedRect(-4.5, 0, 9, 17, 4.5);
    ctx.fill();
    ctx.fillStyle = "#38bdf8";
    drawRoundedRect(-4.5, 13, 9, 3, 1.5);
    ctx.fill();

    // Sport wristband on right wrist
    if (!isLeft) {
      ctx.fillStyle = "#f59e0b";
      drawRoundedRect(-4.5, 15.5, 9, 2.5, 1);
      ctx.fill();
    }

    ctx.fillStyle = "#7c4722";
    ctx.beginPath();
    ctx.arc(0, 20 + swingY * 0.15, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawRearArm(-18, leftArm);
  drawRearArm(18, rightArm);

  ctx.save();
  ctx.translate(0, slidePitch * 8);
  if (pose === "Sliding") {
    ctx.scale(1.06, 0.78);
  }

  const jacketGrad = ctx.createLinearGradient(-17, -64, 17, -24);
  jacketGrad.addColorStop(0, "#8b5cf6");
  jacketGrad.addColorStop(0.55, "#6d28d9");
  jacketGrad.addColorStop(1, "#2563eb");
  ctx.fillStyle = jacketGrad;
  drawRoundedRect(-17, -64, 34, 39, 11);
  ctx.fill();

  // Warm sunset shoulder rim highlight & stitched hoodie seam
  ctx.strokeStyle = "rgba(254, 240, 138, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-14, -63);
  ctx.lineTo(14, -63);
  ctx.stroke();

  ctx.fillStyle = "#f59e0b";
  drawRoundedRect(-16, -31, 32, 5, 2.5);
  ctx.fill();
  ctx.fillStyle = "#38bdf8";
  drawRoundedRect(-15, -62, 30, 4, 2);
  ctx.fill();

  ctx.fillStyle = "#1e293b";
  drawRoundedRect(-14, -64, 5, 16, 2.5);
  drawRoundedRect(9, -64, 5, 16, 2.5);
  ctx.fill();

  ctx.fillStyle = "#5b21b6";
  drawRoundedRect(-13, -70, 26, 12, 6);
  ctx.fill();
  ctx.fillStyle = "#7c3aed";
  drawRoundedRect(-10, -69, 20, 8, 4);
  ctx.fill();

  ctx.save();
  ctx.translate(0, packBounce);
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, -61, 4, Math.PI, 0);
  ctx.stroke();

  const packGrad = ctx.createLinearGradient(-15, -60, 15, -28);
  packGrad.addColorStop(0, "#fbbf24");
  packGrad.addColorStop(0.55, "#f59e0b");
  packGrad.addColorStop(1, "#b45309");
  ctx.fillStyle = packGrad;
  drawRoundedRect(-15, -60, 30, 31, 9);
  ctx.fill();

  // Backpack side pocket & top zipper seam
  ctx.fillStyle = "#92400e";
  drawRoundedRect(-15, -45, 3, 11, 1.5);
  drawRoundedRect(12, -45, 3, 11, 1.5);
  ctx.fill();

  ctx.fillStyle = "#1d4ed8";
  drawRoundedRect(-11, -44, 22, 12, 5);
  ctx.fill();
  ctx.fillStyle = "#38bdf8";
  drawRoundedRect(-8, -42, 16, 2.5, 1.2);
  ctx.fill();
  ctx.fillStyle = "#fef08a";
  drawRoundedRect(-3, -49, 6, 3, 1.5);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = "#6e3f1d";
  drawRoundedRect(-5.5, -73, 11, 8, 4);
  ctx.fill();

  ctx.save();
  ctx.translate(headTurn, 0);

  ctx.fillStyle = "#6e3f1d";
  ctx.beginPath();
  ctx.arc(-16.5, -84, 3.8, 0, Math.PI * 2);
  ctx.arc(16.5, -84, 3.8, 0, Math.PI * 2);
  ctx.fill();

  const backSkinGrad = ctx.createRadialGradient(0, -81, 4, 0, -84, 18);
  backSkinGrad.addColorStop(0, "#7c4722");
  backSkinGrad.addColorStop(1, "#4e2910");
  ctx.fillStyle = backSkinGrad;
  ctx.beginPath();
  ctx.arc(0, -84, 16.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#241612";
  ctx.beginPath();
  ctx.arc(0, -86, 15.5, 0.25 * Math.PI, 0.75 * Math.PI, true);
  ctx.fill();

  ctx.fillStyle = "#14111b";
  const backCurls = [
    [-12, -94, 8], [-4, -99, 9.5], [5, -99, 9.5], [12, -94, 8],
    [-14, -86, 6.5], [14, -86, 6.5], [-7, -89, 8.5], [7, -89, 8.5],
    [0, -93, 10], [0, -83, 8],
  ];
  backCurls.forEach(([cx, cy, cr]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "rgba(253, 224, 71, 0.34)";
  ctx.beginPath();
  ctx.ellipse(0, -102, 11, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.restore();
  ctx.restore();
}

function drawLaneCar(x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
  drawRoundedRect(-27, -4, 54, 8, 4);
  ctx.fill();

  ctx.fillStyle = "#09090b";
  drawRoundedRect(-25, -13, 10, 13, 3);
  drawRoundedRect(15, -13, 10, 13, 3);
  ctx.fill();

  const carGrad = ctx.createLinearGradient(0, -34, 0, -6);
  carGrad.addColorStop(0, color);
  carGrad.addColorStop(1, "#0f172a");
  ctx.fillStyle = carGrad;
  drawRoundedRect(-26, -26, 52, 20, 7);
  ctx.fill();

  ctx.fillStyle = color;
  drawRoundedRect(-19, -40, 38, 16, 6);
  ctx.fill();
  ctx.fillStyle = "#1e293b";
  drawRoundedRect(-15, -37, 30, 10, 3);
  ctx.fill();

  ctx.fillStyle = "#ef4444";
  drawRoundedRect(-23, -21, 9, 5, 2);
  drawRoundedRect(14, -21, 9, 5, 2);
  ctx.fill();
  ctx.fillStyle = "#f8fafc";
  drawRoundedRect(-7, -17, 14, 5, 2);
  ctx.fill();

  ctx.restore();
}

function drawMagnetPickup(x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = "rgba(139, 92, 246, 0.3)";
  ctx.beginPath();
  ctx.arc(0, 0, 19, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#8b5cf6";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 0, 10, Math.PI, 0, false);
  ctx.stroke();

  ctx.fillStyle = "#38bdf8";
  ctx.fillRect(-13, 0, 6, 8);
  ctx.fillStyle = "#f8fafc";
  ctx.fillRect(7, 0, 6, 8);

  ctx.restore();
}

function spawnPattern() {
  const openLane = Math.floor(Math.random() * 3);
  const otherA = (openLane + 1) % 3;
  const otherB = (openLane + 2) % 3;
  const carColors = ["#38bdf8", "#ec4899", "#22c55e", "#f97316"];
  const carColor = carColors[patternIndex % carColors.length];
  const signLabels = ["EKO · LAGOS", "LEKKI · VI", "IKEJA"];
  const signText = signLabels[patternIndex % signLabels.length];

  const pattern = patternIndex % 6;
  patternIndex += 1;

  if (pattern === 0) {
    obstacles.push({ lane: otherA, z: 0.04, kind: "danfo" });
    obstacles.push({ lane: otherB, z: 0.04, kind: "car", color: carColor });
    for (let k = 0; k < 3; k++) {
      pickups.push({ lane: openLane, z: 0.02 + k * 0.08, kind: "coin", collected: false });
    }
  } else if (pattern === 1) {
    obstacles.push({ lane: otherA, z: 0.04, kind: "barrier" });
    obstacles.push({ lane: openLane, z: 0.04, kind: "roadblock" });
    pickups.push({ lane: openLane, z: 0.04, kind: "coin", yLift: 34, collected: false });
    pickups.push({ lane: otherB, z: 0.08, kind: "coin", collected: false });
  } else if (pattern === 2) {
    obstacles.push({ lane: openLane, z: 0.04, kind: "overhead", label: signText });
    obstacles.push({ lane: otherA, z: 0.04, kind: "car", color: carColor });
    pickups.push({ lane: openLane, z: 0.04, kind: "coin", collected: false });
    pickups.push({ lane: otherB, z: 0.09, kind: "coin", collected: false });
  } else if (pattern === 3) {
    obstacles.push({ lane: openLane, z: 0.04, kind: "roadblock" });
    obstacles.push({ lane: otherA, z: -0.14, kind: "danfo" });
    pickups.push({ lane: otherA, z: 0.04, kind: "coin", collected: false });
    pickups.push({ lane: otherB, z: -0.10, kind: "coin", collected: false });
  } else if (pattern === 4) {
    obstacles.push({ lane: 0, z: 0.04, kind: "barrier" });
    obstacles.push({ lane: 1, z: 0.04, kind: "roadblock" });
    obstacles.push({ lane: 2, z: 0.04, kind: "barrier" });
    pickups.push({ lane: 1, z: 0.04, kind: "coin", yLift: 36, collected: false });
  } else {
    obstacles.push({ lane: otherA, z: 0.04, kind: "car", color: carColor });
    pickups.push({ lane: openLane, z: 0.04, kind: "magnet", collected: false });
    for (let k = 1; k <= 4; k++) {
      pickups.push({ lane: (openLane + k) % 3, z: -0.02 - k * 0.07, kind: "coin", collected: false });
    }
  }
}

function updateAndDrawEntities(dt) {
  if (state === "PLAYING") {
    spawnCooldown -= dt;
    if (spawnCooldown <= 0) {
      spawnPattern();
      spawnCooldown = Math.max(30, Math.round(62 - speed * 3.2));
    }
  }

  const magnetFollow = 1 - Math.pow(0.76, dt);

  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i];
    if (state === "PLAYING") p.z += 0.013 * (speed / 4.2) * dt;
    const scale = Math.max(0.18, 0.32 + p.z * 0.92);
    const baseLaneX = 170 + (LANES[p.lane] - 170) * (0.28 + p.z * 0.72);
    const baseY = HORIZON_Y + p.z * (GROUND_Y - HORIZON_Y) - (24 + (p.yLift || 0)) * scale;
    let px = p.xPos !== undefined ? p.xPos : baseLaneX;
    let py = p.yPos !== undefined ? p.yPos : baseY;

    if (state === "PLAYING" && p.kind === "coin" && magnetTimer > 0 && p.z > 0.25 && p.z < 1.06) {
      const targetY = GROUND_Y - jumpY - 34;
      px = px + (playerX - px) * magnetFollow;
      py = py + (targetY - py) * magnetFollow;
      p.xPos = px;
      p.yPos = py;
      p.z += 0.014 * dt;
    } else if (state === "PLAYING") {
      p.xPos = undefined;
      p.yPos = undefined;
    }

    if (p.z > 0.02) {
      if (p.kind === "magnet") {
        drawMagnetPickup(px, py + Math.sin(idleClock * 6) * 3, scale);
      } else {
        const spinW = Math.max(0.35, Math.abs(Math.cos(idleClock * 4.5 + p.lane)));
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(spinW, 1);
        ctx.fillStyle = "#fbbf24";
        ctx.beginPath();
        ctx.arc(0, 0, 12 * scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fef3c7";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      }
    }

    if (state === "PLAYING" && !p.collected && p.z > 0.78 && p.z < 1.05) {
      const hitDist = Math.hypot(px - playerX, py - (GROUND_Y - jumpY - 32));
      if (hitDist < 38) {
        p.collected = true;
        if (p.kind === "magnet") {
          magnetTimer = 420;
          lastMagnetText = "7s";
          magnetValue.textContent = "7s";
          playMagnetSfx();
          spawnDust(playerX, GROUND_Y - 32, 9, "rgba(167, 139, 250, ");
          updateMissionProgress("magnets", 1, false);
          saveProgress();
        } else {
          runCoins += 1;
          savedCoins += 1;
          scoreFloat += 25;
          score = Math.floor(scoreFloat);
          lastScoreText = String(score);
          scoreValue.textContent = lastScoreText;
          playCoinSfx();
          spawnDust(px, py, 5, "rgba(253, 224, 71, ");
          updateMissionProgress("coins", 1, false);
          updateMissionProgress("score", score, true);
          if (score > best) {
            best = score;
          }
          syncPersistentHud();
          saveProgress();
        }
        pickups.splice(i, 1);
        continue;
      }
    }
    if (p.z > 1.15) pickups.splice(i, 1);
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const o = obstacles[i];
    if (state === "PLAYING") o.z += 0.013 * (speed / 4.2) * dt;
    if (o.z > 1.15) obstacles.splice(i, 1);
  }

  const orderedObstacles = obstacles.slice().sort((a, b) => a.z - b.z);
  for (let i = 0; i < orderedObstacles.length; i++) {
    const o = orderedObstacles[i];
    if (o.z < 0.02) continue;
    const scale = 0.28 + o.z * 0.88;
    const ox = 170 + (LANES[o.lane] - 170) * (0.28 + o.z * 0.72);
    const oy = HORIZON_Y + o.z * (GROUND_Y - HORIZON_Y);

    if (o.kind === "danfo") {
      drawDanfoSprite(ox, oy, scale * 1.08, 1);
    } else if (o.kind === "car") {
      drawLaneCar(ox, oy, scale, o.color || "#38bdf8");
    } else {
      ctx.save();
      ctx.translate(ox, oy);
      if (o.kind === "overhead") {
        const postH = 84 * scale;
        ctx.fillStyle = "#64748b";
        ctx.fillRect(-26 * scale, -postH, 5 * scale, postH);
        ctx.fillRect(21 * scale, -postH, 5 * scale, postH);
        ctx.fillStyle = "#15803d";
        drawRoundedRect(-31 * scale, -postH, 62 * scale, 28 * scale, 5);
        ctx.fill();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(1, 1.8 * scale);
        ctx.strokeRect(-28 * scale, -postH + 3 * scale, 56 * scale, 22 * scale);
        ctx.fillStyle = "#ffffff";
        ctx.font = "700 " + Math.max(7, Math.round(9 * scale)) + "px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(o.label || "EKO · LAGOS", 0, -postH + 17 * scale);
      } else if (o.kind === "roadblock") {
        ctx.fillStyle = "#dc2626";
        drawRoundedRect(-27 * scale, -28 * scale, 54 * scale, 24 * scale, 5);
        ctx.fill();
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(-18 * scale, -26 * scale, 9 * scale, 20 * scale);
        ctx.fillRect(8 * scale, -26 * scale, 9 * scale, 20 * scale);
        ctx.fillStyle = "#f97316";
        drawRoundedRect(-30 * scale, -14 * scale, 9 * scale, 14 * scale, 2);
        drawRoundedRect(21 * scale, -14 * scale, 9 * scale, 14 * scale, 2);
        ctx.fill();
      } else {
        ctx.fillStyle = "#2563eb";
        drawRoundedRect(-26 * scale, -32 * scale, 52 * scale, 32 * scale, 6);
        ctx.fill();
        ctx.fillStyle = "#f59e0b";
        drawRoundedRect(-22 * scale, -26 * scale, 44 * scale, 8 * scale, 3);
        ctx.fill();
      }
      ctx.restore();
    }

    if (state === "PLAYING" && o.z > 0.87 && o.z < 1.01) {
      const sameLane = Math.abs(playerX - LANES[o.lane]) < 30;
      if (sameLane) {
        const clearedOverhead = o.kind === "overhead" && slideTimer > 0;
        const clearedLow = (o.kind === "barrier" || o.kind === "roadblock") && jumpY > 24;
        if (!clearedOverhead && !clearedLow) {
          state = "GAME_OVER";
          shakeTimer = 12;
          if (score > best) {
            best = score;
          }
          playCollisionSfx();
          syncPersistentHud();
          saveProgress();
          syncUiState();
        }
      }
    }
  }
}

function drawParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const pt = particles[i];
    if (state !== "PAUSED") {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.life -= dt;
    }
    const alpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.colorPrefix + alpha.toFixed(2) + ")";
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
    ctx.fill();
    if (pt.life <= 0) particles.splice(i, 1);
  }
}

function drawOverlays() {
  if (state === "PLAYING" && magnetTimer > 0) {
    const secs = Math.ceil(magnetTimer / 60);
    ctx.fillStyle = "rgba(124, 58, 237, 0.85)";
    drawRoundedRect(12, 12, 114, 26, 8);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("COIN MAGNET " + secs + "s", 69, 29);
  }

  if (state === "GAME_OVER") {
    ctx.fillStyle = "rgba(9, 11, 18, 0.84)";
    drawRoundedRect(34, 118, 272, 126, 16);
    ctx.fill();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "700 20px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Run Complete!", 170, 152);
    ctx.fillStyle = "#c4b5fd";
    ctx.font = "600 13px sans-serif";
    ctx.fillText("Score: " + score + " · Run Coins: " + runCoins, 170, 179);
    ctx.fillStyle = "#fde047";
    ctx.font = "600 12px sans-serif";
    ctx.fillText("Best: " + best + " · Bank: " + savedCoins + " Coins", 170, 202);
    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 11px sans-serif";
    ctx.fillText("Tap Play Again or Restart below", 170, 226);
  }
}

function tick(now) {
  const dt = Math.min(2.2, Math.max(0.25, (now - lastFrameTime) / 16.6667));
  lastFrameTime = now;

  if (state !== "PAUSED") {
    idleClock += 0.016 * dt;
  }

  if (landSquash > 0) {
    landSquash = Math.max(0, landSquash - 0.08 * dt);
  }
  if (shakeTimer > 0) {
    shakeTimer = Math.max(0, shakeTimer - dt);
  }

  if (state === "PLAYING") {
    if (launchTimer > 0) launchTimer = Math.max(0, launchTimer - dt);
    const launchFactor = launchTimer > 0 ? 0.65 + (1 - launchTimer / 26) * 0.35 : 1;
    const baseSpeed = Math.min(9.2, 4.2 + score * 0.0016);
    speed = baseSpeed * launchFactor;

    roadOffset = (roadOffset + speed * 1.4 * dt) % 34;
    runPhase += (0.22 + speed * 0.012) * dt;
    scoreFloat += 1 * dt;
    const nextScore = Math.floor(scoreFloat);
    if (nextScore !== score) {
      score = nextScore;
      const sStr = String(score);
      if (lastScoreText !== sStr) {
        lastScoreText = sStr;
        scoreValue.textContent = sStr;
      }
      if (score > best) {
        best = score;
        const bStr = String(best);
        if (lastBestText !== bStr) {
          lastBestText = bStr;
          bestValue.textContent = bStr;
          mBestValue.textContent = bStr;
          homeBestValue.textContent = bStr;
        }
      }
      if (score % 25 === 0) {
        updateMissionProgress("score", score, true);
      }
      if (score % 120 === 0) {
        saveProgress();
      }
    }

    const laneLerp = 1 - Math.pow(0.72, dt);
    playerX += (LANES[targetLane] - playerX) * laneLerp;

    if (jumpY > 0 || jumpVy > 0) {
      jumpY += jumpVy * dt;
      jumpVy -= 0.72 * dt;
      if (jumpY <= 0) {
        jumpY = 0;
        jumpVy = 0;
        landSquash = 1;
        spawnDust(playerX, GROUND_Y, 4, "rgba(196, 181, 253, ");
      }
    }

    if (slideTimer > 0) slideTimer = Math.max(0, slideTimer - dt);
    if (magnetTimer > 0) {
      magnetTimer = Math.max(0, magnetTimer - dt);
      const mStr = magnetTimer > 0 ? Math.ceil(magnetTimer / 60) + "s" : "Off";
      if (lastMagnetText !== mStr) {
        lastMagnetText = mStr;
        magnetValue.textContent = mStr;
      }
    }

    if (jumpY === 0 && slideTimer === 0 && Math.floor(runPhase * 3) % 5 === 0 && particles.length < 18) {
      spawnDust(playerX, GROUND_Y, 1, "rgba(196, 181, 253, ");
    }
  }

  const pose = getPoseName();

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (shakeTimer > 0) {
    const sx = (Math.random() - 0.5) * shakeTimer * 0.75;
    const sy = (Math.random() - 0.5) * shakeTimer * 0.75;
    ctx.translate(sx, sy);
  }

  drawLagosBackdrop(dt);
  updateAndDrawEntities(dt);
  drawParticles(dt);

  if (magnetTimer > 0 && state === "PLAYING") {
    ctx.strokeStyle = "rgba(139, 92, 246, 0.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(playerX, GROUND_Y - jumpY - 40, 32 + Math.sin(idleClock * 10) * 3, 0, Math.PI * 2);
    ctx.stroke();
  }
  draw3DCartoonBoy(playerX, GROUND_Y, jumpY, pose, idleClock);
  drawOverlays();

  requestAnimationFrame(tick);
}

// Fast Android Pointer & Swipe Input Handling
function bindFastAction(el, fn) {
  let lastPointerTs = 0;
  el.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    lastPointerTs = Date.now();
    el.classList.add("is-pressed");
    fn();
  });
  const clearPress = () => el.classList.remove("is-pressed");
  el.addEventListener("pointerup", clearPress);
  el.addEventListener("pointercancel", clearPress);
  el.addEventListener("pointerleave", clearPress);
  el.addEventListener("click", (e) => {
    if (Date.now() - lastPointerTs < 450) {
      e.preventDefault();
      return;
    }
    fn();
  });
}

bindFastAction(leftBtn, moveLeft);
bindFastAction(rightBtn, moveRight);
bindFastAction(jumpBtn, triggerJump);
bindFastAction(slideBtn, triggerSlide);

let touchStartX = 0;
let touchStartY = 0;
let swipeTriggered = false;

canvas.addEventListener("touchstart", (e) => {
  ensureAudio();
  const t = e.touches[0];
  touchStartX = t.clientX;
  touchStartY = t.clientY;
  swipeTriggered = false;
}, { passive: true });

canvas.addEventListener("touchmove", (e) => {
  if (swipeTriggered || missionsOpen || soundOpen || state === "PAUSED") return;
  const t = e.touches[0];
  const dx = t.clientX - touchStartX;
  const dy = t.clientY - touchStartY;
  if (Math.abs(dx) > 22 || Math.abs(dy) > 22) {
    swipeTriggered = true;
    if (Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) moveLeft(); else moveRight();
    } else {
      if (dy < 0) triggerJump(); else triggerSlide();
    }
  }
}, { passive: true });

canvas.addEventListener("touchend", (e) => {
  if (swipeTriggered || missionsOpen || soundOpen || state === "PAUSED") return;
  const t = e.changedTouches[0];
  const dx = t.clientX - touchStartX;
  const dy = t.clientY - touchStartY;
  if (Math.abs(dx) < 16 && Math.abs(dy) < 16) {
    triggerJump();
    return;
  }
  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx < 0) moveLeft(); else moveRight();
  } else {
    if (dy < 0) triggerJump(); else triggerSlide();
  }
}, { passive: true });

window.addEventListener("keydown", (e) => {
  if (e.key === "p" || e.key === "P" || e.key === "Escape") {
    if (missionsOpen) {
      closeMissions(false);
    } else if (soundOpen) {
      closeSoundSettings(false);
    } else {
      togglePause();
    }
    return;
  }
  if (missionsOpen || soundOpen) return;
  if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") moveLeft();
  if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") moveRight();
  if (e.key === "ArrowUp" || e.key === "w" || e.key === "W" || e.key === " ") {
    e.preventDefault();
    triggerJump();
  }
  if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") {
    e.preventDefault();
    triggerSlide();
  }
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden && state === "PLAYING") {
    pauseGame();
  }
  updateMusicLoop();
});

window.addEventListener("pagehide", () => {
  saveProgress();
  updateMusicLoop();
});

startBtn.addEventListener("click", startRun);
restartBtn.addEventListener("click", () => resetGame(true));
homePlayBtn.addEventListener("click", startRun);
homeMissionsBtn.addEventListener("click", openMissions);
homeSoundBtn.addEventListener("click", openSoundSettings);
soundBtn.addEventListener("click", () => {
  if (soundOpen) closeSoundSettings(false); else openSoundSettings();
});
pauseBtn.addEventListener("click", togglePause);
missionsBtn.addEventListener("click", () => {
  if (missionsOpen) closeMissions(false); else openMissions();
});
resumeOverlayBtn.addEventListener("click", resumeGame);
missionsFromPauseBtn.addEventListener("click", openMissions);
soundFromPauseBtn.addEventListener("click", openSoundSettings);
restartOverlayBtn.addEventListener("click", () => resetGame(true));
closeMissionsBtn.addEventListener("click", () => closeMissions(false));
missionsContinueBtn.addEventListener("click", () => closeMissions(state === "PAUSED"));
closeSoundBtn.addEventListener("click", () => closeSoundSettings(false));
saveSoundBtn.addEventListener("click", () => closeSoundSettings(state === "PAUSED"));
musicBtn.addEventListener("click", toggleMusic);
sfxBtn.addEventListener("click", toggleSfx);
musicVolRange.addEventListener("input", (e) => {
  ensureAudio();
  musicVolume = Number(e.target.value) / 100;
  if (musicVolume > 0 && !musicEnabled) musicEnabled = true;
  syncSoundUi();
  updateMusicLoop();
  saveProgress();
});
sfxVolRange.addEventListener("input", (e) => {
  ensureAudio();
  sfxVolume = Number(e.target.value) / 100;
  if (sfxVolume > 0 && !sfxEnabled) sfxEnabled = true;
  syncSoundUi();
  saveProgress();
});
testSoundBtn.addEventListener("click", () => {
  ensureAudio();
  playCoinSfx();
  setTimeout(playJumpSfx, 130);
});

setupHiDPI();
loadProgress();
renderMissions();
syncSoundUi();
resetGame(false);
requestAnimationFrame((t) => {
  lastFrameTime = t;
  tick(t);
});`;

  return {
    name,
    category: '3D Cartoon Runner Game',
    files: {
      html,
      css,
      js,
      standaloneHtml: buildStandaloneHtml(html, css, js),
    },
  };
}

function generatePlayableGameFiles(
  name: string,
  prompt: string,
  palette: AccentPalette,
  mode: GameMode
): { name: string; category: string; files: GeneratedFiles } {
  if (mode === 'runner') {
    return generateLagosRunnerGameFiles(name, prompt, palette);
  }
  const safeTitle = escapeHtml(name);
  const safeSubtitle = escapeHtml(
    prompt.trim().slice(0, 90) || 'Touch-friendly browser game built with JTK AI BUILDER'
  );

  const categoryLabel =
    mode === 'memory'
      ? 'Puzzle & Memory Game'
      : mode === 'tapper'
      ? 'Reflex Arcade Game'
      : 'Arcade Dodger Game';

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no" />
  <title>${safeTitle}</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div class="game-shell">
    <header class="game-header">
      <div>
        <p class="eyebrow">${categoryLabel}</p>
        <h1>${safeTitle}</h1>
      </div>
      <button id="restartBtn" class="btn-primary" type="button">Restart</button>
    </header>

    <div class="hud-bar">
      <div class="hud-item">
        <span class="hud-label">${mode === 'memory' ? 'Matches' : 'Score'}</span>
        <strong id="scoreValue" class="hud-value">0</strong>
      </div>
      <div class="hud-item">
        <span class="hud-label">${mode === 'memory' ? 'Moves' : mode === 'tapper' ? 'Time Left' : 'Best'}</span>
        <strong id="secondaryValue" class="hud-value">${mode === 'tapper' ? '30s' : '0'}</strong>
      </div>
      <div class="hud-item">
        <span class="hud-label">Status</span>
        <strong id="statusValue" class="hud-value">Ready</strong>
      </div>
    </div>

    <main class="stage-wrap">
      ${
        mode === 'memory'
          ? `<div id="board" class="memory-grid" aria-label="Memory card board"></div>`
          : mode === 'tapper'
          ? `<div id="arena" class="tap-arena" aria-label="Target arena">
        <button id="targetOrb" class="target-orb" type="button">TAP</button>
      </div>`
          : `<canvas id="gameCanvas" width="320" height="360"></canvas>
      <div class="touch-controls">
        <button id="leftBtn" class="ctrl-btn" type="button">Left</button>
        <button id="rightBtn" class="ctrl-btn" type="button">Right</button>
      </div>`
      }
      <p class="game-hint">${safeSubtitle}</p>
    </main>
  </div>
  <script src="app.js"></script>
</body>
</html>`;

  const css = `:root {
  --bg: #090b12;
  --surface: ${palette.surface};
  --surface-alt: ${palette.surfaceAlt};
  --border: ${palette.border};
  --primary: ${palette.primary};
  --secondary: ${palette.secondary};
  --text: ${palette.text};
  --muted: ${palette.muted};
}

* { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
  display: flex;
  justify-content: center;
  touch-action: manipulation;
}

.game-shell {
  width: 100%;
  max-width: 460px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.game-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.eyebrow {
  font-size: 11px;
  color: var(--muted);
  margin-bottom: 2px;
}

h1 {
  font-size: 20px;
  font-weight: 700;
}

.btn-primary {
  min-height: 42px;
  padding: 0 16px;
  border: none;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--primary), var(--secondary));
  color: #fff;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.hud-bar {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.hud-item {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 10px 12px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.hud-label {
  font-size: 11px;
  color: var(--muted);
}

.hud-value {
  font-size: 16px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.stage-wrap {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 14px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

#gameCanvas {
  width: 100%;
  max-width: 320px;
  height: auto;
  border-radius: 12px;
  background: #06080f;
  border: 1px solid var(--border);
  display: block;
}

.touch-controls {
  width: 100%;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.ctrl-btn {
  min-height: 48px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--surface-alt);
  color: var(--text);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.ctrl-btn:active {
  background: var(--primary);
}

.memory-grid {
  width: 100%;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
}

.mem-card {
  aspect-ratio: 1 / 1;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--surface-alt);
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  cursor: pointer;
}

.mem-card.is-open {
  background: linear-gradient(135deg, var(--primary), var(--secondary));
}

.mem-card.is-matched {
  background: rgba(124, 58, 237, 0.28);
  border-color: var(--primary);
}

.tap-arena {
  position: relative;
  width: 100%;
  height: 300px;
  border-radius: 12px;
  background: #06080f;
  border: 1px solid var(--border);
  overflow: hidden;
}

.target-orb {
  position: absolute;
  width: 58px;
  height: 58px;
  border-radius: 999px;
  border: 2px solid #c4b5fd;
  background: linear-gradient(135deg, var(--primary), var(--secondary));
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}

.game-hint {
  font-size: 12px;
  color: var(--muted);
  text-align: center;
}`;

  let js = '';
  if (mode === 'memory') {
    js = `const symbols = ["A", "B", "C", "D", "E", "F", "G", "H"];
const board = document.getElementById("board");
const scoreValue = document.getElementById("scoreValue");
const secondaryValue = document.getElementById("secondaryValue");
const statusValue = document.getElementById("statusValue");
const restartBtn = document.getElementById("restartBtn");

let deck = [];
let openCards = [];
let matches = 0;
let moves = 0;
let locked = false;

function initGame() {
  deck = [...symbols, ...symbols].sort(() => Math.random() - 0.5);
  openCards = [];
  matches = 0;
  moves = 0;
  locked = false;
  scoreValue.textContent = "0";
  secondaryValue.textContent = "0";
  statusValue.textContent = "Play";
  board.innerHTML = "";

  deck.forEach((sym, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "mem-card";
    btn.textContent = "?";
    btn.dataset.symbol = sym;
    btn.dataset.index = String(idx);
    btn.addEventListener("click", () => handleFlip(btn));
    board.appendChild(btn);
  });
}

function handleFlip(card) {
  if (locked || card.classList.contains("is-open") || card.classList.contains("is-matched")) return;
  card.classList.add("is-open");
  card.textContent = card.dataset.symbol;
  openCards.push(card);

  if (openCards.length === 2) {
    moves += 1;
    secondaryValue.textContent = String(moves);
    const [first, second] = openCards;
    if (first.dataset.symbol === second.dataset.symbol) {
      first.classList.add("is-matched");
      second.classList.add("is-matched");
      matches += 1;
      scoreValue.textContent = String(matches);
      openCards = [];
      if (matches === symbols.length) statusValue.textContent = "Won!";
    } else {
      locked = true;
      setTimeout(() => {
        first.classList.remove("is-open");
        second.classList.remove("is-open");
        first.textContent = "?";
        second.textContent = "?";
        openCards = [];
        locked = false;
      }, 550);
    }
  }
}

restartBtn.addEventListener("click", initGame);
initGame();`;
  } else if (mode === 'tapper') {
    js = `const arena = document.getElementById("arena");
const orb = document.getElementById("targetOrb");
const scoreValue = document.getElementById("scoreValue");
const secondaryValue = document.getElementById("secondaryValue");
const statusValue = document.getElementById("statusValue");
const restartBtn = document.getElementById("restartBtn");

let score = 0;
let timeLeft = 30;
let timerId = null;
let active = true;

function moveOrb() {
  const maxX = Math.max(40, arena.clientWidth - 70);
  const maxY = Math.max(40, arena.clientHeight - 70);
  const x = 35 + Math.random() * (maxX - 35);
  const y = 35 + Math.random() * (maxY - 35);
  orb.style.left = x + "px";
  orb.style.top = y + "px";
}

function startGame() {
  clearInterval(timerId);
  score = 0;
  timeLeft = 30;
  active = true;
  scoreValue.textContent = "0";
  secondaryValue.textContent = "30s";
  statusValue.textContent = "Go";
  orb.style.display = "block";
  moveOrb();

  timerId = setInterval(() => {
    timeLeft -= 1;
    secondaryValue.textContent = timeLeft + "s";
    if (timeLeft <= 0) {
      clearInterval(timerId);
      active = false;
      statusValue.textContent = "Done";
      orb.style.display = "none";
    }
  }, 1000);
}

orb.addEventListener("click", () => {
  if (!active) return;
  score += 1;
  scoreValue.textContent = String(score);
  moveOrb();
});

restartBtn.addEventListener("click", startGame);
startGame();`;
  } else {
    js = `const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreValue = document.getElementById("scoreValue");
const secondaryValue = document.getElementById("secondaryValue");
const statusValue = document.getElementById("statusValue");
const restartBtn = document.getElementById("restartBtn");
const leftBtn = document.getElementById("leftBtn");
const rightBtn = document.getElementById("rightBtn");

let player = { x: 140, y: 318, w: 40, h: 16, speed: 5 };
let blocks = [];
let score = 0;
let best = 0;
let running = true;
let moveDir = 0;
let frame = 0;

function resetGame() {
  player.x = 140;
  blocks = [];
  score = 0;
  running = true;
  frame = 0;
  scoreValue.textContent = "0";
  statusValue.textContent = "Playing";
}

function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (running) {
    frame += 1;
    player.x = Math.max(8, Math.min(canvas.width - player.w - 8, player.x + moveDir * player.speed));

    if (frame % 28 === 0) {
      blocks.push({
        x: 12 + Math.random() * (canvas.width - 44),
        y: -20,
        size: 22,
        vy: 2.6 + Math.min(3, score * 0.08),
      });
    }

    for (let i = blocks.length - 1; i >= 0; i--) {
      const b = blocks[i];
      b.y += b.vy;

      const hit =
        b.x < player.x + player.w &&
        b.x + b.size > player.x &&
        b.y < player.y + player.h &&
        b.y + b.size > player.y;

      if (hit) {
        running = false;
        statusValue.textContent = "Game Over";
        if (score > best) {
          best = score;
          secondaryValue.textContent = String(best);
        }
      } else if (b.y > canvas.height) {
        blocks.splice(i, 1);
        score += 1;
        scoreValue.textContent = String(score);
      }
    }
  }

  ctx.fillStyle = "${palette.primary}";
  ctx.fillRect(player.x, player.y, player.w, player.h);

  ctx.fillStyle = "${palette.secondary}";
  blocks.forEach((b) => {
    ctx.fillRect(b.x, b.y, b.size, b.size);
  });

  requestAnimationFrame(loop);
}

window.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") moveDir = -1;
  if (e.key === "ArrowRight") moveDir = 1;
});
window.addEventListener("keyup", () => { moveDir = 0; });

leftBtn.addEventListener("pointerdown", () => { moveDir = -1; });
leftBtn.addEventListener("pointerup", () => { moveDir = 0; });
leftBtn.addEventListener("pointerleave", () => { moveDir = 0; });
rightBtn.addEventListener("pointerdown", () => { moveDir = 1; });
rightBtn.addEventListener("pointerup", () => { moveDir = 0; });
rightBtn.addEventListener("pointerleave", () => { moveDir = 0; });

restartBtn.addEventListener("click", resetGame);
resetGame();
loop();`;
  }

  return {
    name,
    category: categoryLabel,
    files: {
      html,
      css,
      js,
      standaloneHtml: buildStandaloneHtml(html, css, js),
    },
  };
}

export function generateProjectFiles(
  prompt: string,
  platform: TargetPlatform,
  accent: AccentTheme,
  options: GeneratorOptions = {}
): { name: string; category: string; files: GeneratedFiles } {
  const name = options.customName?.trim() || inferProjectName(prompt, platform);
  const palette = ACCENT_PALETTES[accent];

  if (platform === 'game') {
    const mode = detectGameMode(prompt, options.gameMode);
    return generatePlayableGameFiles(name, prompt, palette, mode);
  }

  const blueprint = detectDomainBlueprint(prompt, platform);
  const safeTitle = escapeHtml(name);
  const safeSubtitle = escapeHtml(blueprint.subtitle);
  const safeCategory = escapeHtml(blueprint.category);
  const safePlaceholder = escapeHtml(blueprint.inputPlaceholder);
  const safeCta = escapeHtml(blueprint.ctaLabel);
  const safeSummaryLabel = escapeHtml(blueprint.summaryLabel);

  const platformLabel =
    platform === 'android' ? 'Android App' : platform === 'iphone' ? 'iPhone App' : 'Website';

  const initialItemsJson = JSON.stringify(
    blueprint.items.map((item, idx) => ({
      id: idx + 1,
      title: item.title,
      meta: item.meta,
      value: item.value,
      done: Boolean(item.done),
    }))
  );

  const tabsHtml = blueprint.tabs
    .map(
      (tab, idx) =>
        `<button class="tab-btn${idx === 0 ? ' is-active' : ''}" data-tab="${escapeHtml(tab)}" type="button">${escapeHtml(tab)}</button>`
    )
    .join('\n          ');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle}</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body data-platform="${platform}">
  <div class="app-shell">
    <header class="app-header">
      <div class="header-top">
        <div>
          <p class="eyebrow">${safeCategory} · ${platformLabel}</p>
          <h1>${safeTitle}</h1>
        </div>
        <button id="primaryActionBtn" class="header-cta" type="button">+ ${safeCta}</button>
      </div>
      <p class="subtitle">${safeSubtitle}</p>
      <nav class="tab-bar" aria-label="App sections">
          ${tabsHtml}
      </nav>
    </header>

    <main class="app-main">
      <section class="summary-strip">
        <div class="summary-card">
          <span class="summary-label">${safeSummaryLabel}</span>
          <strong id="completedCount" class="summary-value">0 / 0</strong>
        </div>
        <div class="summary-card">
          <span class="summary-label">Active View</span>
          <strong id="activeTabLabel" class="summary-value">${escapeHtml(blueprint.tabs[0])}</strong>
        </div>
      </section>

      <form id="composerForm" class="composer-form">
        <input
          id="itemInput"
          type="text"
          placeholder="${safePlaceholder}"
          autocomplete="off"
          required
        />
        <button type="submit">Add</button>
      </form>

      <section class="list-section">
        <div class="list-header">
          <h2>Workspace Items</h2>
          <button id="clearDoneBtn" class="text-btn" type="button">Reset</button>
        </div>
        <ul id="itemList" class="item-list"></ul>
      </section>
    </main>

    ${
      platform === 'website'
        ? `<footer class="web-footer">
      <span>${safeTitle}</span>
      <span>Built with JTK AI BUILDER</span>
    </footer>`
        : `<nav class="mobile-dock" aria-label="Bottom Navigation">
      ${blueprint.tabs
        .map(
          (tab, idx) =>
            `<button class="dock-btn${idx === 0 ? ' is-active' : ''}" data-tab="${escapeHtml(tab)}" type="button">${escapeHtml(tab)}</button>`
        )
        .join('\n      ')}
    </nav>`
    }
  </div>

  <script src="app.js"></script>
</body>
</html>`;

  const isWebsite = platform === 'website';
  const css = `:root {
  --bg: #090b12;
  --surface: ${palette.surface};
  --surface-alt: ${palette.surfaceAlt};
  --border: ${palette.border};
  --primary: ${palette.primary};
  --secondary: ${palette.secondary};
  --text: ${palette.text};
  --muted: ${palette.muted};
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
  line-height: 1.5;
}

.app-shell {
  max-width: ${isWebsite ? '1040px' : '480px'};
  margin: 0 auto;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(180deg, rgba(124, 58, 237, 0.08) 0%, rgba(9, 11, 18, 0) 240px);
}

.app-header {
  padding: ${isWebsite ? '24px 28px 16px' : '20px 18px 14px'};
  border-bottom: 1px solid var(--border);
  background: rgba(17, 22, 37, 0.85);
  backdrop-filter: blur(12px);
  position: sticky;
  top: 0;
  z-index: 10;
}

.header-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.eyebrow {
  font-size: 12px;
  color: var(--muted);
  margin-bottom: 4px;
}

h1 {
  font-size: ${isWebsite ? '24px' : '20px'};
  font-weight: 700;
  letter-spacing: -0.02em;
}

.subtitle {
  margin-top: 8px;
  font-size: 13px;
  color: var(--muted);
}

.header-cta {
  border: none;
  border-radius: ${platform === 'android' ? '14px' : '10px'};
  padding: 10px 14px;
  font-size: 13px;
  font-weight: 600;
  color: #ffffff;
  background: linear-gradient(135deg, var(--primary), var(--secondary));
  cursor: pointer;
  white-space: nowrap;
}

.tab-bar {
  display: flex;
  gap: 6px;
  margin-top: 14px;
  padding: 4px;
  border-radius: 12px;
  background: var(--surface-alt);
  border: 1px solid var(--border);
}

.tab-btn {
  flex: 1;
  border: none;
  background: transparent;
  color: var(--muted);
  font-size: 13px;
  font-weight: 600;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.16s ease, color 0.16s ease;
}

.tab-btn.is-active {
  background: var(--primary);
  color: #ffffff;
}

.app-main {
  flex: 1;
  padding: ${isWebsite ? '24px 28px' : '18px 18px 88px'};
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.summary-strip {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.summary-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.summary-label {
  font-size: 12px;
  color: var(--muted);
}

.summary-value {
  font-size: 18px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.composer-form {
  display: flex;
  gap: 8px;
}

.composer-form input {
  flex: 1;
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  font-size: 14px;
  outline: none;
}

.composer-form input:focus {
  border-color: var(--primary);
}

.composer-form button {
  min-height: 44px;
  padding: 0 18px;
  border: none;
  border-radius: 12px;
  background: var(--secondary);
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

.list-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.list-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.list-header h2 {
  font-size: 15px;
  font-weight: 600;
}

.text-btn {
  border: none;
  background: transparent;
  color: var(--muted);
  font-size: 13px;
  cursor: pointer;
  padding: 6px 8px;
}

.text-btn:hover {
  color: var(--text);
}

.item-list {
  list-style: none;
  display: grid;
  grid-template-columns: ${isWebsite ? 'repeat(auto-fill, minmax(280px, 1fr))' : '1fr'};
  gap: 10px;
}

.item-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 14px;
  background: var(--surface);
  border: 1px solid var(--border);
  cursor: pointer;
  transition: transform 0.14s ease, border-color 0.14s ease;
}

.item-card:hover {
  border-color: rgba(124, 58, 237, 0.55);
}

.item-card:active {
  transform: scale(0.99);
}

.item-card.is-done {
  opacity: 0.65;
}

.item-card.is-done .item-title {
  text-decoration: line-through;
}

.item-left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.check-box {
  width: 22px;
  height: 22px;
  border-radius: ${platform === 'iphone' ? '999px' : '6px'};
  border: 2px solid var(--primary);
  display: grid;
  place-items: center;
  flex-shrink: 0;
  font-size: 12px;
  color: #ffffff;
}

.item-card.is-done .check-box {
  background: var(--primary);
}

.item-title {
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.item-meta {
  font-size: 12px;
  color: var(--muted);
}

.item-value {
  font-size: 13px;
  font-weight: 600;
  color: #c4b5fd;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.mobile-dock {
  position: fixed;
  bottom: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 100%;
  max-width: 480px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  background: rgba(17, 22, 37, 0.94);
  backdrop-filter: blur(12px);
  border-top: 1px solid var(--border);
  padding: 8px 12px 12px;
  gap: 8px;
}

.dock-btn {
  min-height: 40px;
  border: none;
  border-radius: 10px;
  background: transparent;
  color: var(--muted);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.dock-btn.is-active {
  background: rgba(124, 58, 237, 0.18);
  color: #ddd6fe;
}

.web-footer {
  padding: 18px 28px;
  border-top: 1px solid var(--border);
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: var(--muted);
}`;

  const js = `const initialItems = ${initialItemsJson};
let items = [...initialItems];
let activeTab = "${escapeHtml(blueprint.tabs[0])}";

const itemList = document.getElementById("itemList");
const composerForm = document.getElementById("composerForm");
const itemInput = document.getElementById("itemInput");
const completedCount = document.getElementById("completedCount");
const activeTabLabel = document.getElementById("activeTabLabel");
const clearDoneBtn = document.getElementById("clearDoneBtn");
const primaryActionBtn = document.getElementById("primaryActionBtn");

function renderItems() {
  const doneTotal = items.filter((item) => item.done).length;
  completedCount.textContent = doneTotal + " / " + items.length;
  activeTabLabel.textContent = activeTab;

  itemList.innerHTML = "";
  items.forEach((item) => {
    const li = document.createElement("li");
    li.className = "item-card" + (item.done ? " is-done" : "");
    li.innerHTML =
      '<div class="item-left">' +
        '<span class="check-box">' + (item.done ? "✓" : "") + '</span>' +
        '<div style="min-width:0">' +
          '<div class="item-title"></div>' +
          '<div class="item-meta"></div>' +
        '</div>' +
      '</div>' +
      '<span class="item-value"></span>';

    li.querySelector(".item-title").textContent = item.title;
    li.querySelector(".item-meta").textContent = item.meta;
    li.querySelector(".item-value").textContent = item.value;

    li.addEventListener("click", () => {
      item.done = !item.done;
      renderItems();
    });

    itemList.appendChild(li);
  });
}

function setActiveTab(nextTab) {
  activeTab = nextTab;
  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.getAttribute("data-tab") === nextTab);
  });
  renderItems();
}

document.querySelectorAll("[data-tab]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setActiveTab(btn.getAttribute("data-tab"));
  });
});

composerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = itemInput.value.trim();
  if (!value) return;

  items.unshift({
    id: Date.now(),
    title: value,
    meta: activeTab + " · Just added",
    value: "New",
    done: false,
  });

  itemInput.value = "";
  renderItems();
});

primaryActionBtn.addEventListener("click", () => {
  itemInput.focus();
});

clearDoneBtn.addEventListener("click", () => {
  items = initialItems.map((item) => ({ ...item }));
  renderItems();
});

renderItems();`;

  return {
    name,
    category: blueprint.category,
    files: {
      html,
      css,
      js,
      standaloneHtml: buildStandaloneHtml(html, css, js),
    },
  };
}

export function createProjectRecord(
  prompt: string,
  platform: TargetPlatform,
  accent: AccentTheme,
  options: GeneratorOptions = {}
): ProjectRecord {
  const now = new Date().toISOString();
  const generated = generateProjectFiles(prompt, platform, accent, options);
  return {
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: generated.name,
    prompt: prompt.trim(),
    platform,
    accent,
    category: generated.category,
    createdAt: now,
    updatedAt: now,
    files: generated.files,
  };
}
