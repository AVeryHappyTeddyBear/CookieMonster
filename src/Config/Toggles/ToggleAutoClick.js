let autoClickInterval;

/** Starts or stops the Cookie Monster big-cookie auto-clicker. */
export default function ToggleAutoClick() {
  const enabled =
    Game.mods.cookieMonsterFramework.saveData.cookieMonsterMod.settings.AutoClick === 1;

  if (!enabled) {
    if (typeof autoClickInterval !== 'undefined') {
      clearInterval(autoClickInterval);
      autoClickInterval = undefined;
    }
    return;
  }

  if (typeof autoClickInterval !== 'undefined') return;

  autoClickInterval = setInterval(() => {
    try {
      const bigCookie = document.getElementById('bigCookie');
      if (!bigCookie) return;

      Game.lastClick -= 1000;
      bigCookie.click();
    } catch (err) {
      clearInterval(autoClickInterval);
      autoClickInterval = undefined;
      console.error('Cookie Monster auto-clicker stopped', err);
    }
  }, 1);
}
