// ==UserScript==
// @name         Restore Shorts Outside Top-Right Three-Dot Menu Button (v4.2 Self-Contained JS)
// @namespace    http://github.io
// @version      4.2
// @description  Self-contained JS that adds a working three-dot More actions button outside the top-right edge of YouTube Shorts.
// @match        https://www.youtube.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  function fullClick(el) {
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const opts = {
      bubbles: true,
      cancelable: true,
      view: window,
      clientX: rect.left + rect.width / 2,
      clientY: rect.top + rect.height / 2
    };
    el.dispatchEvent(new PointerEvent('pointerdown', opts));
    el.dispatchEvent(new MouseEvent('mousedown', opts));
    el.dispatchEvent(new PointerEvent('pointerup', opts));
    el.dispatchEvent(new MouseEvent('mouseup', opts));
    el.click();
  }

  function findMoreActionsBtn() {
    const candidates = Array.from(
      document.querySelectorAll('ytd-menu-renderer button[aria-label="More actions"], button[aria-label="More actions"]')
    );
    return (
      candidates.find((b) => b.offsetParent !== null && !b.closest('#custom-shorts-more-btn')) ||
      candidates.find((b) => !b.closest('#custom-shorts-more-btn')) ||
      null
    );
  }

  function findCommentsBtn() {
    const activeReel =
      document.querySelector('ytd-reel-video-renderer[is-active]') ||
      document.querySelector('ytd-reel-video-renderer');
    const scope = activeReel || document;
    const btns = Array.from(scope.querySelectorAll('button[aria-label]'));
    return (
      btns.find((b) => /comment/i.test(b.getAttribute('aria-label') || '') && b.offsetParent !== null) ||
      document.querySelector('#comments-button button, button[aria-label*="comment" i]')
    );
  }

  function openShortsMenu(e) {
    e.preventDefault();
    e.stopPropagation();
    e.stopImmediatePropagation();

    const existingBtn = findMoreActionsBtn();
    if (existingBtn) {
      fullClick(existingBtn);
      return;
    }

    const commentsBtn = findCommentsBtn();
    if (commentsBtn) {
      fullClick(commentsBtn);
      let tries = 0;
      const poll = setInterval(() => {
        tries++;
        const menuBtn = findMoreActionsBtn();
        if (menuBtn) {
          clearInterval(poll);
          setTimeout(() => fullClick(menuBtn), 60);
        } else if (tries > 30) {
          clearInterval(poll);
        }
      }, 50);
    }
  }

  function createThreeDotButton() {
    const wrapper = document.createElement('div');
    wrapper.id = 'custom-shorts-more-btn';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.title = 'More actions';
    btn.setAttribute('aria-label', 'More actions');

    btn.style.setProperty('display', 'flex', 'important');
    btn.style.setProperty('flex-direction', 'column', 'important');
    btn.style.setProperty('align-items', 'center', 'important');
    btn.style.setProperty('justify-content', 'center', 'important');
    btn.style.setProperty('gap', '3px', 'important');
    btn.style.setProperty('width', '48px', 'important');
    btn.style.setProperty('height', '48px', 'important');
    btn.style.setProperty('border-radius', '50%', 'important');
    btn.style.setProperty('border', 'none', 'important');
    btn.style.setProperty('background-color', 'rgba(255, 255, 255, 0.1)', 'important');
    btn.style.setProperty('cursor', 'pointer', 'important');
    btn.style.setProperty('padding', '0', 'important');
    btn.style.setProperty('margin', '0', 'important');
    btn.style.setProperty('box-shadow', 'none', 'important');

    btn.addEventListener('mouseenter', () => {
      btn.style.setProperty('background-color', 'rgba(255, 255, 255, 0.2)', 'important');
    });
    btn.addEventListener('mouseleave', () => {
      btn.style.setProperty('background-color', 'rgba(255, 255, 255, 0.1)', 'important');
    });

    // Build 3 crisp individual dot elements in pure JS (no CSS gradients or glows)
    for (let i = 0; i < 3; i++) {
      const dot = document.createElement('span');
      dot.style.setProperty('display', 'block', 'important');
      dot.style.setProperty('width', '3.5px', 'important');
      dot.style.setProperty('height', '3.5px', 'important');
      dot.style.setProperty('border-radius', '50%', 'important');
      dot.style.setProperty('background-color', '#f1f1f1', 'important');
      dot.style.setProperty('pointer-events', 'none', 'important');
      btn.appendChild(dot);
    }

    btn.addEventListener('click', openShortsMenu, true);
    wrapper.appendChild(btn);
    document.body.appendChild(wrapper);
    return wrapper;
  }

  function syncShortsTopThreeDot() {
    let wrapper = document.getElementById('custom-shorts-more-btn');

    if (!location.pathname.startsWith('/shorts/')) {
      if (wrapper) wrapper.style.setProperty('display', 'none', 'important');
      return;
    }

    const video =
      document.querySelector('ytd-reel-video-renderer[is-active] video') ||
      document.querySelector('ytd-shorts video');
    if (!video) {
      if (wrapper) wrapper.style.setProperty('display', 'none', 'important');
      return;
    }

    const rect = video.getBoundingClientRect();
    if (rect.width < 100 || rect.height < 100) return;

    if (!wrapper) {
      wrapper = createThreeDotButton();
    }

    // Position outside the right edge of the Shorts video player, aligned near the top
    wrapper.style.setProperty('display', 'block', 'important');
    wrapper.style.setProperty('position', 'fixed', 'important');
    wrapper.style.setProperty('top', `${Math.round(rect.top + 8)}px`, 'important');
    wrapper.style.setProperty('left', `${Math.round(rect.right + 12)}px`, 'important');
    wrapper.style.setProperty('right', 'auto', 'important');
    wrapper.style.setProperty('z-index', '2147483647', 'important');
    wrapper.style.setProperty('pointer-events', 'auto', 'important');
  }

  setInterval(syncShortsTopThreeDot, 250);
  syncShortsTopThreeDot();
})();
