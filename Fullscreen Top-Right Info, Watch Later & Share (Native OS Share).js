// ==UserScript==
// @name         Fullscreen Top-Right Info, Watch Later & Share (Native OS Share)
// @namespace    http://github.io
// @version      3.1
// @description  Injects Watch later & Share buttons in fullscreen YouTube; Share triggers the native OS share sheet.
// @match        https://www.youtube.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  function getChannelName() {
    const el = document.querySelector(
      'ytd-watch-flexy #owner #channel-name a, ytd-watch-flexy ytd-video-owner-renderer #channel-name a, ytd-watch-flexy #upload-info #channel-name yt-formatted-string'
    );
    return el ? el.textContent.trim() : '';
  }

  function syncTopRightButtons() {
    const host = document.fullscreenElement || document.querySelector('#movie_player');
    if (!host) return;

    // 1. Update native Info (.ytp-cards-button) tooltip to "More from {channel_name}"
    const cardsBtn = document.querySelector('#movie_player .ytp-cards-button');
    if (cardsBtn) {
      const ch = getChannelName();
      const infoText = ch ? `More from ${ch}` : 'More from this channel';
      cardsBtn.setAttribute('title', infoText);
      cardsBtn.setAttribute('aria-label', infoText);
      cardsBtn.setAttribute('data-title-no-tooltip', infoText);
    }

    // 2. Watch later button
    let wlBtn = document.getElementById('custom-ytp-watch-later');
    if (!wlBtn) {
      wlBtn = document.createElement('button');
      wlBtn.id = 'custom-ytp-watch-later';
      wlBtn.className = 'custom-ytp-top-icon-btn';
      wlBtn.type = 'button';
      wlBtn.title = 'Watch later';
      wlBtn.setAttribute('aria-label', 'Whatch later');
      wlBtn.style.setProperty('top', '2px', 'important');
      wlBtn.style.setProperty('right', '46px', 'important');
      wlBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const saveBtn = document.querySelector(
          'ytd-watch-flexy #actions button[aria-label*="Save" i], ytd-watch-flexy ytd-button-renderer button[aria-label*="Save" i]'
        );
        if (saveBtn) saveBtn.click();
      });
    }
    if (wlBtn.parentElement !== host) host.appendChild(wlBtn);

    // 3. Share button -> Opens Native OS Share Sheet (navigator.share)
    let shareBtn = document.getElementById('custom-ytp-share');
    if (!shareBtn) {
      shareBtn = document.createElement('button');
      shareBtn.id = 'custom-ytp-share';
      shareBtn.className = 'custom-ytp-top-icon-btn';
      shareBtn.type = 'button';
      shareBtn.title = 'Share';
      shareBtn.setAttribute('aria-label', 'Share');
      shareBtn.style.setProperty('top', '2px', 'important');
      shareBtn.style.setProperty('right', '2px', 'important');
      shareBtn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const shareData = {
          title: document.title.replace(/\s*-\s*YouTube$/, ''),
          url: window.location.href
        };

        if (navigator.share) {
          try {
            await navigator.share(shareData);
            return;
          } catch (err) {
            // Ignore user-cancelled share sheet; fall back only if unsupported
            if (err && err.name === 'AbortError') return;
          }
        }

        const pageShareBtn = document.querySelector('ytd-watch-flexy #actions button[aria-label*="Share" i]');
        if (pageShareBtn) pageShareBtn.click();
      });
    }
    if (shareBtn.parentElement !== host) host.appendChild(shareBtn);
  }

  setInterval(syncTopRightButtons, 400);
  syncTopRightButtons();
})();