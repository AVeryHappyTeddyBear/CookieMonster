import GetWrinkConfigBank from '../../Disp/HelperFunctions/GetWrinkConfigBank.js';
import { CacheUpgrades } from '../VariablesAndData.js';
import ColourOfPP from './ColourOfPP.js';
import GetCPS from '../../Disp/HelperFunctions/GetCPS.js';

/**
 * This functions caches the PP of each building it saves all date in CM.Cache.Upgrades
 * It is called by CM.Cache.CachePP()
 */
export default function CacheUpgradePP() {
  Object.keys(CacheUpgrades).forEach((i) => {
    const effectiveCps = GetCPS();
    if (effectiveCps) {
      CacheUpgrades[i].pp =
        Math.max(Game.Upgrades[i].getPrice() - (Game.cookies + GetWrinkConfigBank()), 0) /
          effectiveCps +
        Game.Upgrades[i].getPrice() / CacheUpgrades[i].bonus;
    } else CacheUpgrades[i].pp = Game.Upgrades[i].getPrice() / CacheUpgrades[i].bonus;
    if (Number.isNaN(CacheUpgrades[i].pp)) CacheUpgrades[i].pp = Infinity;

    CacheUpgrades[i].colour = ColourOfPP(CacheUpgrades[i], Game.Upgrades[i].getPrice());
  });
}
