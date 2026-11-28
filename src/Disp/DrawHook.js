import ToggleWrinklerButtons from '../Config/Toggles/ToggleWrinklerButtons.js';
import UpdateBuildings from './BuildingsUpgrades/Buildings.js';
import UpdateUpgradeSectionsHeight from './BuildingsUpgrades/UpdateUpgradeSectionsHeight.js';
import UpdateUpgrades from './BuildingsUpgrades/Upgrades.js';
import { UpdateBotBar } from './InfoBars/BottomBar.js';
import { UpdateTimerBar } from './InfoBars/TimerBar.js';
import RefreshMenu from './MenuSections/Refreshmenu.js';
import UpdateTooltips from './Tooltips/UpdateTooltips.js';
import { CheckWrinklerTooltip, UpdateWrinklerTooltip } from './Tooltips/WrinklerTooltips.js';
import { GetAutoClickIncome, GetMeasuredAutoClickRate } from '../Config/Toggles/ToggleAutoClick.js';
import Beautify from './BeautifyAndFormatting/Beautify.js';

/**
 * This function handles all custom drawing for the Game.Draw() function.
 * It is hooked on 'draw' by CM.RegisterHooks()
 */
export default function CMDrawHook() {
  // Draw autosave timer in stats menu, this must be done here to make it count down correctly
  if (
    Game.prefs.autosave &&
    Game.drawT % 10 === 0 && // with autosave ON and every 10 ticks
    Game.onMenu === 'stats' &&
    Game.mods.cookieMonsterFramework.saveData.cookieMonsterMod.settings.Stats // while being on the stats menu only
  ) {
    const timer = document.getElementById('CMStatsAutosaveTimer');
    if (timer) {
      timer.innerText = Game.sayTime(Game.fps * 60 - (Game.T % (Game.fps * 60)), 4);
    }
  }

  // Update colours
  UpdateBuildings();
  UpdateUpgrades();
  UpdateUpgradeSectionsHeight();

  // Redraw timers
  UpdateTimerBar();

  // Update Bottom Bar
  UpdateBotBar();

  // Update Tooltip
  UpdateTooltips();

  // Update Wrinkler Tooltip
  CheckWrinklerTooltip();
  UpdateWrinklerTooltip();

  // Change menu refresh interval
  RefreshMenu();

  // Update display of wrinkler buttons, this checks if Elder Pledge has been bought and if they should be disabled
  ToggleWrinklerButtons();

  UpdateCPSBreakdown();
}

function UpdateCPSBreakdown() {
  const enabled =
    Game.mods.cookieMonsterFramework.saveData.cookieMonsterMod.settings.AutoClick === 1;
  if (!enabled) {
    const existing = document.getElementById('CMCPSBreakdown');
    if (existing) existing.remove();
    return;
  }

  let display = document.getElementById('CMCPSBreakdown');
  if (!display) {
    display = document.createElement('div');
    display.id = 'CMCPSBreakdown';
    display.style.cssText =
      'position:absolute;z-index:1000;pointer-events:none;text-align:center;left:0;right:0;top:82px;font-size:12px;line-height:15px;color:white;text-shadow:0 1px 2px black;';
    const wrapper = document.getElementById('sectionMiddle') || document.getElementById('wrapper');
    if (wrapper) wrapper.appendChild(display);
  }

  const baseCps = Game.cookiesPs;
  const clickCps = GetAutoClickIncome();
  const totalCps = baseCps + clickCps;
  const clickRate = GetMeasuredAutoClickRate();
  display.innerHTML =
    `Total CPS: ${Beautify(totalCps, 3)}<br>` +
    `Base CPS: ${Beautify(baseCps, 3)}<br>` +
    `Click CPS: ${Beautify(clickCps, 3)} (${Beautify(clickRate, 1)} clicks/s)`;
}
