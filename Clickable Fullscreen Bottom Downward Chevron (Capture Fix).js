// ==UserScript==
// @name         Clickable Fullscreen Bottom Downward Chevron (Capture Fix)
// @namespace    http://github.io
// @version      2.2
// @description  Makes the fullscreen bottom-center downward chevron reliably clickable to open the video grid / scroll down.
// @match        https://www.youtube.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  function openGridOrScroll(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    // 1. Try YouTube's native fullscreen grid expand button if present
    const gridBtn = document.querySelector(
      '#movie_player .ytp-fullscreen-grid-expand-button, #movie_player [class*="fullscreen-grid"] button'
    );
    if (gridBtn) {
      gridBtn.click();
      return;
    }

    // 2. Dispatch downward wheel event on #movie_player to trigger YouTube's fullscreen grid
    const player = document.querySelector('#movie_player');
    if (player) {
      player.dispatchEvent(
        new WheelEvent('wheel', {
          deltaY: 400,
          deltaMode: 0,
          bubbles: true,
          cancelable: true
        })
      );
    }

    // 3. Scroll down to #below (and exit fullscreen first if the page locks scroll in fullscreen)
    setTimeout(() => {
      const target =
        document.querySelector('ytd-watch-flexy #below') ||
        document.querySelector('ytd-comments#comments');
      if (window.scrollY < 50 && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
        setTimeout(() => {
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 150);
      } else if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 80);
  }

  function syncBottomChevron() {
    const host = document.fullscreenElement || document.querySelector('#movie_player');
    if (!host) return;

    let btn = document.getElementById('custom-ytp-bottom-chevron');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'custom-ytp-bottom-chevron';
      btn.type = 'button';
      btn.title = 'More videos';
      btn.setAttribute('aria-label', 'More videos');
      btn.addEventListener('pointerdown', openGridOrScroll, true);
      btn.addEventListener('click', openGridOrScroll, true);
    }

    if (btn.parentElement !== host) {
      host.appendChild(btn);
    }
  }

  setInterval(syncBottomChevron, 400);
  syncBottomChevron();
})();
