/**
 * Convert plain text from the AI into HTML for display.
 * Newlines become <br/>, content is escaped and wrapped in <p> so it displays properly.
 */
export function plainTextToHtml(text) {
  if (text == null || typeof text !== 'string') return '';
  const escaped = text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  const withBreaks = escaped.replace(/\n/g, '<br/>');
  return withBreaks.trim() ? `<p>${withBreaks}</p>` : '<p><br></p>';
}

/** Default content per block type for new blocks */
export const DEFAULT_BLOCK_CONTENT = {
  text: { html: '<p>New text block</p>' },
  button: { text: 'Button', url: '#' },
  image: { src: '', alt: 'Image' },
  video: { url: '', thumbnail: '' },
  divider: {},
  footer: { html: '<p>Footer content</p>' },
  html: { html: '<p>Custom HTML</p>' },
  social: { platforms: [] },
  products: { productIds: [] },
  cart: {},
  payments: {},
};

export const BLOCK_TYPES = [
  'text', 'button', 'image', 'video', 'divider', 'footer', 'html', 'social', 'products', 'cart', 'payments',
];

const STORAGE_KEY = 'hubspot-email-draft';

const defaultEmailState = () => ({
  subject: '',
  previewText: '',
  from: 'Lucas Song (lucas02.song@gmail.com)',
  sendTo: '',
  dontSendTo: '',
  blocks: [],
});

export function loadEmailState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultEmailState();
    const parsed = JSON.parse(raw);
    return {
      ...defaultEmailState(),
      ...parsed,
      blocks: Array.isArray(parsed.blocks) ? parsed.blocks : [],
    };
  } catch {
    return defaultEmailState();
  }
}

export function saveEmailState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

export function generateBlockId() {
  return 'block_' + Math.random().toString(36).slice(2, 11);
}
