const glyphs={
  soundOff:'<path d="m11 5-5 4H3v6h3l5 4zM16 9l5 6m0-6-5 6"/>',
  soundOn:'<path d="m11 5-5 4H3v6h3l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  library:'<path d="m12 2 9 5-9 5-9-5zM3 12l9 5 9-5M3 17l9 5 9-5"/>',
  rack:'<path d="m4 19 9-9a5 5 0 0 1 6-7l-3 4 2 2 4-3a5 5 0 0 1-7 6l-9 9z"/>',
  controls:'<path d="M3 7h8m5 0h5M3 17h3m5 0h10"/><circle cx="13.5" cy="7" r="2.5"/><circle cx="8.5" cy="17" r="2.5"/>',
  pointer:'<path d="m5 3 13 9-7 1-3 6z"/>', minus:'<path d="M5 12h14"/>',plus:'<path d="M5 12h14M12 5v14"/>',
  home:'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/><circle cx="12" cy="12" r="3"/>',
  undo:'<path d="M8 5 3 10l5 5M4 10h10a6 6 0 0 1 0 12" transform="translate(0 -2)"/>',
  reset:'<path d="M4 5v5h5M4.6 9A8 8 0 1 1 5 16"/>'
};
export const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+glyphs[key]+'</svg>';
const profiles=[
  '<path d="M4 39h53l4-3h9M8 37l6-5h7l4-3h12l8 6M23 32l3-18h10l3 18M25 19h11m-12 6h13M24 14h14v-3H24zM27 11V6h8v5m-9-5 5-4 5 4m-5-4V0M44 31h15m-14 0v5m10-5v6m3-9h7v5h-7z"/>',
  '<path d="M3 35h64M3 28h64M8 28v8h6v-8m43 0v8h6v-8M9 27l10-14 10-6h12l10 6 10 14M19 13v15L29 7v21L40 7v21l11-15v15m-32-1 10-12m11 0 11 12M3 39h65"/>',
  '<path d="M6 39h59M19 37h30m-28-2 1-9h24l1 9M15 27l9-4 9-6 9 6 10 4-8 1H22zM23 22v-6m18 6v-6M17 16l8-3 8-6 8 6 7 3-7 1H24zM32 8V2m-2 3h4M27 36v-6h12v6m14-10 2-2h10l2 2m-11 1v9m7-9v9"/>'
];
export const schematic = i => '<svg aria-hidden="true" viewBox="0 0 72 45" fill="none" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round">'+profiles[i]+'</svg>';
const illustrations=[
  '<path fill="#573a29" d="m3 15 12-6 14 7v12l-12 6-14-7z"/><path fill="#fb9358" d="m3 14 12-6 14 7-12 6z"/><path fill="#c76a3c" d="m3 15 13 7v10L3 26z"/><path fill="#f39051" d="m17 22 12-6v10l-12 6z"/><path d="m7 12 14 7v6l4-2v-6l-14-7z" fill="#39413b"/><path d="M17 10V7c0-4 7-4 7-8" stroke="#f0cb97" stroke-width="2" fill="none"/><path fill="#fbdca2" d="m5 21 5 2v3l-5-2z"/>',
  '<path fill="#8eafaa" d="m5 19 12-8 8 4-12 9z"/><path fill="#517b7b" d="m5 19 8 5v5l-8-5z"/><path fill="#aacdc0" d="m13 24 12-8v5l-12 8z"/><path fill="#68796a" d="m10 26-4 6-3-2 4-7z"/><path fill="#75c7c8" d="m21 10 5-3 5 2-5 4z"/><path stroke="#b9f5ee" stroke-width="2" d="m27 8 6-5"/><path fill="#e1d399" d="m8 18 5-3 4 2-5 3z"/>',
  '<path fill="#a55a35" d="m9 19 7-4 6 3v11l-8 4-5-3z"/><path fill="#e8a55c" d="m9 20 5 3v9l-5-3z"/><path fill="#ffd493" d="m9 19 7-4 6 3-8 4z"/><path d="m16 17 1-6 6-3 2 2-5 4-1 3" fill="#89a7a0"/><path fill="#f69c4e" d="m24 10-2-4 3-5 1 4 4-3-1 5z"/><path fill="#ffdd82" d="m25 8 1-4 1 2 1-1-1 3z"/>'
];
export const toolIcon = i=>'<svg aria-hidden="true" viewBox="0 0 34 35">'+illustrations[i]+'</svg>';
