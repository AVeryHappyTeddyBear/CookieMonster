import {
  CacheAverageCPS,
  CacheCurrWrinklerCount,
  CacheCurrWrinklerCPSMult,
  CacheWrinklersFattest,
} from '../../Cache/VariablesAndData.js';
import { GetAutoClickIncome } from '../../Config/Toggles/ToggleAutoClick.js';

/**
 * This function returns the cps as either current or average CPS depending on CM.Options.CPSMode
 * @returns	{number}	The average or current cps
 */
export default function GetCPS() {
  let cps;

  if (Game.mods.cookieMonsterFramework.saveData.cookieMonsterMod.settings.CPSMode) {
    cps = CacheAverageCPS;
  } else if (Game.mods.cookieMonsterFramework.saveData.cookieMonsterMod.settings.CalcWrink === 0) {
    cps = Game.cookiesPs * (1 - Game.cpsSucked);
  } else if (Game.mods.cookieMonsterFramework.saveData.cookieMonsterMod.settings.CalcWrink === 1) {
    cps = Game.cookiesPs * (CacheCurrWrinklerCPSMult + (1 - CacheCurrWrinklerCount * 0.05));
  } else if (
    CacheWrinklersFattest[1] !== null &&
    Game.mods.cookieMonsterFramework.saveData.cookieMonsterMod.settings.CalcWrink === 2 &&
    Game.wrinklers[CacheWrinklersFattest[1]].type === 1
  ) {
    cps =
      Game.cookiesPs *
      ((CacheCurrWrinklerCPSMult * 3) / CacheCurrWrinklerCount +
        (1 - CacheCurrWrinklerCount * 0.05));
  } else {
    cps =
      Game.cookiesPs *
      (CacheCurrWrinklerCPSMult / CacheCurrWrinklerCount +
        (1 - CacheCurrWrinklerCount * 0.05));
  }

  if (!Game.mods.cookieMonsterFramework.saveData.cookieMonsterMod.settings.CPSMode)
    cps += GetAutoClickIncome();
  return cps;
}
