/*
 * Appearance: theme, text size and font, chosen in the study app's Settings and kept on this
 * device (localStorage), so the manager and editor pages follow them too. Each choice is put on
 * <html> as a data attribute that styles/app.css reads. Depends on constants.js.
 */
import {
  THEME_STORAGE_KEY,
  TEXT_SIZE_STORAGE_KEY,
  FONT_STORAGE_KEY,
  SKILLS_LOOK_STORAGE_KEY,
  SKILLS_LOOKS,
  SKILLS_LOOK_QUERY,
} from './constants.js';

/**
 * The three settings. Each one's default is `defaultChoice`, or else its first choice. The theme
 * follows the phone until one is chosen (UR-Q), though Light is still listed first.
 */
export const APPEARANCE = {
  theme: {
    label: 'Theme',
    storageKey: THEME_STORAGE_KEY,
    choices: { light: 'Light', dark: 'Dark', phone: 'Match my phone' },
    defaultChoice: 'phone',
  },
  textSize: {
    label: 'Text size',
    storageKey: TEXT_SIZE_STORAGE_KEY,
    choices: { default: 'Default', small: 'Small', large: 'Large' },
  },
  font: {
    label: 'Font',
    storageKey: FONT_STORAGE_KEY,
    choices: { standard: 'Standard', easy: 'Easy read', phone: 'Phone font' },
  },
};

// Downloaded only by a phone that chooses Easy read.
const EASY_READ_FONT_URL =
  'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;500;600;700;800&display=swap';
const EASY_READ_LINK_ID = 'easy-read-font';

// Choices made on this visit, so they hold until a reload where storage is blocked.
const chosen = {};
let followsPhone = false;

/** The current choice of a setting ('theme', 'textSize' or 'font'). */
export function getAppearance(name) {
  const { storageKey, choices, defaultChoice } = APPEARANCE[name];
  let value = chosen[name];
  if (!value) {
    try {
      value = localStorage.getItem(storageKey);
    } catch {
      // Blocked storage: the default below.
    }
  }
  if (Object.hasOwn(choices, value ?? '')) return value;
  return defaultChoice || Object.keys(choices)[0];
}

/** Saves a choice on this device and applies it at once. */
export function setAppearance(name, value) {
  chosen[name] = value;
  try {
    localStorage.setItem(APPEARANCE[name].storageKey, value);
  } catch {
    // Blocked storage: the choice lasts until the page is reloaded.
  }
  applyTheme();
}

const phoneDarkQuery = () => window.matchMedia?.('(prefers-color-scheme: dark)');

/** Reapplies the theme when the phone itself turns dark or light (listens once). */
function followPhone() {
  if (followsPhone) return;
  followsPhone = true;
  phoneDarkQuery()?.addEventListener('change', applyTheme);
}

/** Adds the Easy read font's stylesheet to the page, once. */
function loadEasyReadFont() {
  if (document.getElementById(EASY_READ_LINK_ID)) return;
  const link = document.createElement('link');
  link.id = EASY_READ_LINK_ID;
  link.rel = 'stylesheet';
  link.href = EASY_READ_FONT_URL;
  document.head.append(link);
}

/**
 * The Skills tab's trial look (SK-AP): one named in the address is kept on this phone; "default"
 * (or any other name) clears it. Empty when none is chosen.
 */
export function skillsLook() {
  try {
    const asked = new URLSearchParams(location.search).get(SKILLS_LOOK_QUERY);
    if (asked !== null) {
      if (SKILLS_LOOKS.includes(asked)) localStorage.setItem(SKILLS_LOOK_STORAGE_KEY, asked);
      else localStorage.removeItem(SKILLS_LOOK_STORAGE_KEY);
    }
    const look = localStorage.getItem(SKILLS_LOOK_STORAGE_KEY);
    return SKILLS_LOOKS.includes(look) ? look : '';
  } catch {
    return ''; // blocked storage: the default look
  }
}

/** Puts the saved theme, text size and font on the page. */
export function applyTheme() {
  const theme = getAppearance('theme');
  const font = getAppearance('font');
  const phoneTheme = phoneDarkQuery()?.matches ? 'dark' : 'light';
  const { dataset } = document.documentElement;
  dataset.theme = theme === 'phone' ? phoneTheme : theme;
  dataset.textSize = getAppearance('textSize');
  dataset.font = font;
  const look = skillsLook();
  if (look) dataset.skillsLook = look;
  else delete dataset.skillsLook;
  followPhone();
  if (font === 'easy') loadEasyReadFont();
}
