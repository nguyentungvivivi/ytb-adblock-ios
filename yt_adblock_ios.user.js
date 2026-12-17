// ==UserScript==
// @name         YouTube iOS AdBlock & Background Play
// @namespace    lymx.yt.ios
// @version      1.0
// @description  Strips YouTube video/banner/shorts ads at player JSON level + auto-skip fallback + background playback on iOS Safari
// @match        *://*.youtube.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  "use strict";

  // 1. Keep playback alive in background / locked screen on iOS Safari
  try {
    Object.defineProperty(document, "hidden", { get: () => false, configurable: true });
    Object.defineProperty(document, "visibilityState", { get: () => "visible", configurable: true });
    document.addEventListener("visibilitychange", (e) => e.stopImmediatePropagation(), true);
  } catch (_) {}

  // 2. Strip ad payload fields from YouTube player JSON responses
  function cleanAdData(obj) {
    if (!obj || typeof obj !== "object") return obj;
    delete obj.adPlacements;
    delete obj.playerAds;
    delete obj.adSlots;
    delete obj.adBreakHeartbeatParams;
    if (obj.auxiliaryUi?.messageRenderers?.bkaEnforcementMessageViewModel) {
      delete obj.auxiliaryUi.messageRenderers.bkaEnforcementMessageViewModel;
    }
    return obj;
  }

  // Intercept initial ytInitialPlayerResponse assignment
  let _playerResp;
  try {
    Object.defineProperty(window, "ytInitialPlayerResponse", {
      configurable: true,
      get() { return _playerResp; },
      set(val) { _playerResp = cleanAdData(val); }
    });
  } catch (_) {}

  // Intercept fetch() for /youtubei/v1/player and /youtubei/v1/next
  const origFetch = window.fetch;
  window.fetch = async function (...args) {
    const res = await origFetch.apply(this, args);
    try {
      const url = typeof args[0] === "string" ? args[0] : (args[0]?.url || "");
      if (url.includes("/youtubei/v1/player") || url.includes("/youtubei/v1/next")) {
        const clone = res.clone();
        const json = await clone.json();
        const cleaned = cleanAdData(json);
        return new Response(JSON.stringify(cleaned), {
          status: res.status,
          statusText: res.statusText,
          headers: res.headers
        });
      }
    } catch (_) {}
    return res;
  };

  // 3. Hide ad elements via CSS & auto-skip any fallback stream ad
  const style = document.createElement("style");
  style.textContent = `
    ytm-promoted-sparkles-web-renderer,
    ytm-companion-ad-renderer,
    ytm-ad-slot-renderer,
    .ad-showing .video-ads,
    .ytp-ad-overlay-container,
    ytd-ad-slot-renderer,
    ytd-promoted-sparkles-web-renderer,
    #player-ads { display: none !important; }
  `;
  (document.head || document.documentElement).appendChild(style);

  setInterval(() => {
    const adActive = document.querySelector(".ad-showing, .ad-interrupting");
    const video = document.querySelector("video");
    if (adActive && video && isFinite(video.duration) && video.duration > 0) {
      video.muted = true;
      video.currentTime = video.duration;
    }
    const skipBtn = document.querySelector(".ytp-ad-skip-button, .ytp-skip-ad-button, .ytp-ad-skip-button-modern");
    if (skipBtn) skipBtn.click();
  }, 250);
})();
