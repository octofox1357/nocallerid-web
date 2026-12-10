// 직접 그린 24×24 선 아이콘. 실제 앱·제조사의 아이콘을 베끼지 않는다.
const P = {
  calls: '<path class="f" d="M6.6 3.5c.6 0 1.1.4 1.3 1l1 3c.1.5 0 1-.4 1.4L7 10.3a13 13 0 0 0 6.7 6.7l1.4-1.5c.4-.4.9-.5 1.4-.4l3 1c.6.2 1 .7 1 1.3v2.4c0 .8-.7 1.5-1.5 1.4C10.4 20.8 3.2 13.6 2.8 5c-.1-.8.6-1.5 1.4-1.5z"/>',
  sms: '<path class="f" d="M4 4.5h16a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5H9l-4.5 3.5V17.500H4A1.500 1.500 0 0 1 2.500 16V6A1.500 1.500 0 0 1 4 4.500z"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.600 2.400 3.800 5.600 3.800 9s-1.200 6.600-3.800 9c-2.600-2.400-3.800-5.600-3.800-9S9.400 5.400 12 3z"/>',
  contacts: '<circle class="f" cx="12" cy="8.500" r="4"/><path class="f" d="M4 20c.8-4 4-6 8-6s7.200 2 8 6z"/>',
  photos: '<rect x="3.500" y="4.500" width="17" height="15" rx="3"/><circle class="f" cx="9" cy="9.500" r="1.700"/><path d="M4 17l5-4.500 3.500 3 3.500-4 4.500 5"/>',
  maps: '<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
  vmail: '<circle cx="6.5" cy="12" r="4"/><circle cx="17.500" cy="12" r="4"/><path d="M6.500 16h11"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M10.23 5.33 L10.59 3.11 L13.41 3.11 L13.77 5.33 L15.47 6.03 L17.29 4.72 L19.28 6.71 L17.97 8.53 L18.67 10.23 L20.89 10.59 L20.89 13.41 L18.67 13.77 L17.97 15.47 L19.28 17.29 L17.29 19.28 L15.47 17.97 L13.77 18.67 L13.41 20.89 L10.59 20.89 L10.23 18.67 L8.53 17.97 L6.71 19.28 L4.72 17.29 L6.03 15.47 L5.33 13.77 L3.11 13.41 L3.11 10.59 L5.33 10.23 L6.03 8.53 L4.72 6.71 L6.71 4.72 L8.53 6.03z"/>',
  memo: '<path d="M5 4h14v16H5zM8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
  homeeye: '<rect x="3.500" y="5.500" width="17" height="13" rx="3"/><circle cx="12" cy="12" r="3.500"/><circle class="f" cx="12" cy="12" r="1.200"/>',
  recents: '<path d="M7 6v12M12 6v12M17 6v12"/>',
  home: '<rect x="6" y="6" width="12" height="12" rx="4"/>',
  back: '<path d="M14.500 5.500L8 12l6.500 6.500"/>',
  wifi: '<path d="M3 9c5.200-4.600 12.800-4.600 18 0M6.200 12.600c3.400-2.900 8.200-2.900 11.600 0"/><circle class="f" cx="12" cy="17" r="2"/>',
  signal: '<path class="f" d="M3 20h3v-5H3zM8 20h3v-9H8zM13 20h3V7h-3zM18 20h3V3h-3z"/>',
  plane: '<path class="f" d="M11 3.500c0-.8.4-1.500 1-1.500s1 .7 1 1.500V9l8 5v2l-8-2.500V19l2.5 1.800V22L12 21l-3.500 1v-1.200L11 19v-5.500L3 16v-2l8-5z"/>',
  pin: '<path class="f" d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.500a2.500 2.500 0 1 1 0-5 2.500 2.500 0 0 1 0 5z"/>',
  bolt: '<path class="f" d="M13 2L5 14h5.500L10 22l9-13h-6z"/>',
  missed: '<path d="M5 8l7 7 7-7M5 8v5M5 8h5"/>',
  incoming: '<path d="M17 7L7 17M7 17v-7M7 17h7"/>',
  outgoing: '<path d="M7 17L17 7M17 7v7M17 7h-7"/>',
  search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
  camera: '<path d="M4 8h3l1.5-2.500h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.500"/>',
  play: '<path class="f" d="M8 5l11 7-11 7z"/>',
  pause: '<path class="f" d="M7 5h4v14H7zM13 5h4v14h-4z"/>',
  sound: '<path d="M4 9.500h3.500L12 5.500v13l-4.500-4H4z"/><path d="M15.500 9c1.400 1.800 1.400 4.200 0 6M18 6.500c2.800 3 2.800 8 0 11"/>',
  bluetooth: '<path d="M7 7.500l10 9-5 4.500V3l5 4.500-10 9"/>',
  bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20.500h4"/>',
  display: '<circle cx="12" cy="12" r="4"/><path d="M12 2.500V5M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300L7 7M17 17l1.700 1.700M5.300 18.700L7 17M17 7l1.700-1.700"/>',
  lock: '<rect x="5" y="10.500" width="14" height="10" rx="2.500"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.500v.100"/>',
  data: '<path d="M8 20V5M8 5L4.500 8.500M8 5l3.500 3.500M16 4v15M16 19l-3.500-3.500M16 19l3.500-3.500"/>',
  trash: '<path d="M4 7h16M9 7V4.500h6V7M6.500 7l1 13h9l1-13"/>',
  chevron: '<path d="M9.500 5.500L16 12l-6.500 6.500"/>',
  switch: '<path d="M4 8.500h14L14.500 5M20 15.500H6L9.500 19"/>',
};

export function icon(name, cls = '') {
  const s = document.createElement('span');
  s.className = ('svg ' + cls).trim();
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<svg viewBox="0 0 24 24">${P[name] || ''}</svg>`;
  return s;
}
