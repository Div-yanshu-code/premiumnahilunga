// content.js
(() => {
  let currentSpeed = 1;
  const maxSpeed = 4;

  // Read saved speed from chrome.storage
  const loadSpeed = () => {
    if (typeof chrome !== "undefined" && chrome.storage) {
      chrome.storage.sync.get({ speed: 1 }, (res) => {
        currentSpeed = res.speed || 1;
        applySpeedToAllVideos();
      });
    } else {
      applySpeedToAllVideos();
    }
  };

  const applySpeedToAllVideos = () => {
    document.querySelectorAll('video').forEach(v => v.playbackRate = currentSpeed);
    const btn = document.getElementById('pnl-speed-btn');
    if (btn) btn.innerText = currentSpeed + 'x';
  };

  // Create overlay speed button
  const ensureSpeedButton = (video) => {
    if (!video || document.getElementById('pnl-speed-btn')) return;

    const wrapper = document.createElement('div');
    wrapper.style.position = 'absolute';
    wrapper.style.top = '8px';
    wrapper.style.right = '8px';
    wrapper.style.zIndex = 99999;
    wrapper.style.pointerEvents = 'none'; // allow clicks pass-through except button
    wrapper.id = 'pnl-wrapper';

    const btn = document.createElement('button');
    btn.id = 'pnl-speed-btn';
    btn.innerText = currentSpeed + 'x';
    btn.style.pointerEvents = 'auto';
    btn.style.padding = '6px 8px';
    btn.style.borderRadius = '6px';
    btn.style.border = 'none';
    btn.style.cursor = 'pointer';
    btn.style.fontWeight = '600';
    btn.style.background = '#ff0000';
    btn.style.color = '#fff';

    btn.onclick = (e) => {
      e.stopPropagation();
      let s = currentSpeed + 0.5;
      if (s > maxSpeed) s = 1;
      currentSpeed = Math.round(s * 10) / 10;
      // apply to visible video
      if (video) video.playbackRate = currentSpeed;
      btn.innerText = currentSpeed + 'x';
      if (typeof chrome !== "undefined" && chrome.storage) {
        chrome.storage.sync.set({ speed: currentSpeed });
      }
    };

    wrapper.appendChild(btn);

    // attach wrapper to video's container
    const videoContainer = video.closest('#movie_player') || document.body;
    videoContainer.style.position = videoContainer.style.position || 'relative';
    videoContainer.appendChild(wrapper);
  };

  // Skip ads if skip button appears
  const trySkipAds = () => {
    const skip = document.querySelector('.ytp-ad-skip-button, .ytp-ad-overlay-close-button');
    if (skip) skip.click();

    // hide ad overlays / pause/ play trick
    const adShowing = document.querySelector('.ad-showing');
    if (adShowing) {
      const v = document.querySelector('video');
      if (v) {
        // try to un-mute and play to bypass some overlays, then restore speed
        try { v.play(); } catch(e) {}
      }
    }
  };

  // Observe DOM changes to detect new videos (SPA YouTube)
  const observer = new MutationObserver((mutations) => {
    // try to find a video element
    const video = document.querySelector('video');
    if (video) {
      // ensure button exists
      ensureSpeedButton(video);
      // apply current speed
      video.playbackRate = currentSpeed;
    }
    // occasionally try skipping ad buttons
    trySkipAds();
  });

  // Start observer on body
  observer.observe(document.documentElement || document.body, {
    childList: true,
    subtree: true
  });

  // initial load
  loadSpeed();

  // periodic safety net for skip
  setInterval(trySkipAds, 1200);
})();
