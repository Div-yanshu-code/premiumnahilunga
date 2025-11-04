// popup/popup.js
document.addEventListener('DOMContentLoaded', () => {
  const speedInput = document.getElementById('speed');
  const speedVal = document.getElementById('speedVal');
  const saveBtn = document.getElementById('save');
  const setNowBtn = document.getElementById('setNow');

  // load saved
  if (chrome && chrome.storage) {
    chrome.storage.sync.get({ speed: 1 }, (res) => {
      const s = res.speed || 1;
      speedInput.value = s;
      speedVal.innerText = s + 'x';
    });
  }

  speedInput.addEventListener('input', () => {
    speedVal.innerText = Number(speedInput.value).toFixed(1) + 'x';
  });

  saveBtn.addEventListener('click', () => {
    const s = Number(speedInput.value);
    chrome.storage.sync.set({ speed: s }, () => {
      saveBtn.innerText = 'Saved';
      setTimeout(()=> saveBtn.innerText = 'Save', 1000);
    });
  });

  // Apply immediately to active tab by sending a small script using scripting API
  setNowBtn.addEventListener('click', () => {
    const s = Number(speedInput.value);
    // save then execute script to set playbackRate on current page's videos
    chrome.storage.sync.set({ speed: s }, () => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (!tabs || !tabs[0]) return;
        const tabId = tabs[0].id;
        // use scripting to set playbackRate on all videos
        chrome.scripting.executeScript({
          target: { tabId },
          func: (speed) => {
            document.querySelectorAll('video').forEach(v => v.playbackRate = speed);
            const btn = document.getElementById('pnl-speed-btn');
            if (btn) btn.innerText = speed + 'x';
          },
          args: [s]
        });
      });
    });
  });
});
