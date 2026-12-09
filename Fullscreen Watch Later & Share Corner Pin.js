// ==UserScript==
// @name         Fullscreen Watch Later & Share Corner Pin
// @match        https://youtube.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  const STYLE_ID = 'yt-fs-true-corner-pin';

  const injectCornerCSS = () => {
    if (document.getElementById(STYLE_ID)) return;
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      /* 1. Delete Info ("i") button completely */
      #movie_player .ytp-cards-button,
      #movie_player .ytp-cards-teaser,
      #movie_player button[aria-label*="Info" i],
      #movie_player button[title*="Info" i] {
        display: none !important;
      }

      /* 2. Remove .ytp-chrome-top inset/padding in fullscreen so 0,0 is the true screen corner */
      #movie_player.ytp-fullscreen .ytp-chrome-top,
      #movie_player.ytp-big-mode .ytp-chrome-top {
        top: 0px !important;
        left: 0px !important;
        right: 0px !important;
        width: 100% !important;
        margin: 0px !important;
        padding: 0px !important;
        background: transparent !important;
        background-image: none !important;
        box-shadow: none !important;
      }

      /* 3. Pull .ytp-chrome-top-buttons flush into the top-right corner */
      #movie_player.ytp-fullscreen .ytp-chrome-top-buttons,
      #movie_player.ytp-big-mode .ytp-chrome-top-buttons {
        position: absolute !important;
        top: 0px !important;
        right: 0px !important;
        left: auto !important;
        margin: 0px !important;
        padding: 0px !important;
        gap: 0px !important;
        display: flex !important;
        flex-direction: row !important;
        align-items: center !important;
        background: transparent !important;
        background-color: transparent !important;
        border: none !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
        z-index: 2147483647 !important;
      }

      /* 4. Strip dark circles, lines & padding on Watch Later + Share buttons */
      #movie_player.ytp-fullscreen .ytp-watch-later-button,
      #movie_player.ytp-fullscreen .ytp-share-button,
      #movie_player.ytp-fullscreen button[aria-label*="Watch later" i],
      #movie_player.ytp-fullscreen button[aria-label*="Share" i],
      #movie_player.ytp-big-mode .ytp-watch-later-button,
      #movie_player.ytp-big-mode .ytp-share-button,
      #movie_player.ytp-big-mode button[aria-label*="Watch later" i],
      #movie_player.ytp-big-mode button[aria-label*="Share" i] {
        position: relative !important;
        top: 0px !important;
        right: 0px !important;
        left: auto !important;
        width: 40px !important;
        height: 40px !important;
        min-width: 40px !important;
        margin: 0px !important;
        padding: 0px !important;
        transform: none !important;
        background: transparent !important;
        background-color: transparent !important;
        border: none !important;
        outline: none !important;
        box-shadow: none !important;
        backdrop-filter: none !important;
        -webkit-backdrop-filter: none !important;
      }

      #movie_player .ytp-watch-later-button::before,
      #movie_player .ytp-watch-later-button::after,
      #movie_player .ytp-share-button::before,
      #movie_player .ytp-share-button::after {
        display: none !important;
      }

      /* 5. Matching drop shadow behind Share icon SVG (to match Watch Later) */
      #movie_player .ytp-share-button svg,
      #movie_player button[aria-label*="Share" i] svg {
        filter: drop-shadow(0 0 2px rgba(0, 0, 0, 0.75)) !important;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  };

  const forceCornerStyles = () => {
    injectCornerCSS();
    const player = document.querySelector('#movie_player');
    if (!player) return;

    player.querySelectorAll('.ytp-cards-button, .ytp-cards-teaser, button[aria-label*="Info" i], button[title*="Info" i]').forEach(el => el.remove());

    const isFS = Boolean(document.fullscreenElement) || player.classList.contains('ytp-fullscreen') || player.classList.contains('ytp-big-mode');
    const topBar = player.querySelector('.ytp-chrome-top');
    const topButtons = player.querySelector('.ytp-chrome-top-buttons');

    if (topBar && isFS) {
      topBar.style.setProperty('top', '0px', 'important');
      topBar.style.setProperty('left', '0px', 'important');
      topBar.style.setProperty('right', '0px', 'important');
      topBar.style.setProperty('width', '100%', 'important');
      topBar.style.setProperty('margin', '0px', 'important');
      topBar.style.setProperty('padding', '0px', 'important');
    }

    if (topButtons && isFS) {
      topButtons.style.setProperty('position', 'absolute', 'important');
      topButtons.style.setProperty('top', '0px', 'important');
      topButtons.style.setProperty('right', '0px', 'important');
      topButtons.style.setProperty('left', 'auto', 'important');
      topButtons.style.setProperty('margin', '0px', 'important');
      topButtons.style.setProperty('padding', '0px', 'important');
      topButtons.style.setProperty('background', 'transparent', 'important');
      topButtons.style.setProperty('border', 'none', 'important');
      topButtons.style.setProperty('box-shadow', 'none', 'important');
    }
  };

  injectCornerCSS();
  document.addEventListener('fullscreenchange', forceCornerStyles);
  new MutationObserver(forceCornerStyles).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style']
  });
  setInterval(forceCornerStyles, 200);
})();
