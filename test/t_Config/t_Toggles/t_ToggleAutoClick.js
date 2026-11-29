import { afterEach, beforeEach, describe, it } from 'mocha';
import { assert } from 'chai';
import { Game } from '../../GlobalsForTesting.js';

import {
  AutoPopWrinklers,
  AutoBuyBestPP,
  ClickGoldenCookies,
} from '../../../src/Config/Toggles/ToggleAutoClick.js';
import { CacheUpgrades } from '../../../src/Cache/VariablesAndData.js';

describe('ToggleAutoClick automation', () => {
  global.Game = Game;
  const originalWindow = global.window;

  beforeEach(() => {
    Game.mods.cookieMonsterFramework.saveData.cookieMonsterMod.settings.AutoClickGolden = 1;
    Game.mods.cookieMonsterFramework.saveData.cookieMonsterMod.settings.AutoBuyPP = 1;
    Game.mods.cookieMonsterFramework.saveData.cookieMonsterMod.settings.AutoPopWrinklers = 0;
    Game.shimmers = {};
    Game.wrinklers = [];
    Game.cookies = 100;
    Game.UpgradesInStore = [];
    Game.Upgrades = {};
    global.window = { confirm: () => false };
    Object.keys(CacheUpgrades).forEach((name) => delete CacheUpgrades[name]);
  });

  afterEach(() => {
    Game.UpgradesInStore = {};
    Game.Upgrades = {};
    Object.keys(CacheUpgrades).forEach((name) => delete CacheUpgrades[name]);
    if (typeof originalWindow === 'undefined') delete global.window;
    else global.window = originalWindow;
  });

  it('clicks all poppable shimmers and skips shimmers without a pop method', () => {
    let goldenClicks = 0;
    let wrathClicks = 0;
    let reindeerClicks = 0;
    let seasonalClicks = 0;
    Game.shimmers = {
      golden: {
        type: 'golden',
        pop: () => {
          goldenClicks += 1;
        },
      },
      wrath: {
        type: 'golden',
        wrath: true,
        pop: () => {
          wrathClicks += 1;
        },
      },
      reindeer: {
        type: 'reindeer',
        pop: () => {
          reindeerClicks += 1;
        },
      },
      seasonal: {
        type: 'seasonal',
        pop: () => {
          seasonalClicks += 1;
        },
      },
      nonPoppable: {
        type: 'nonPoppable',
      },
    };

    ClickGoldenCookies();

    assert.equal(goldenClicks, 1);
    assert.equal(wrathClicks, 0);
    assert.equal(reindeerClicks, 1);
    assert.equal(seasonalClicks, 1);
  });

  it('pops all spawned wrinklers, including shiny ones, when enabled', () => {
    const activeNormalWrinkler = { phase: 2, type: 0, hp: 10 };
    const activeShinyWrinkler = { phase: 2, type: 1, hp: 10 };
    const spawningWrinkler = { phase: 1, type: 0, hp: 10 };
    Game.wrinklers = [activeNormalWrinkler, activeShinyWrinkler, spawningWrinkler];
    Game.mods.cookieMonsterFramework.saveData.cookieMonsterMod.settings.AutoPopWrinklers = 1;

    AutoPopWrinklers();

    assert.equal(activeNormalWrinkler.hp, 0);
    assert.equal(activeShinyWrinkler.hp, 0);
    assert.equal(spawningWrinkler.hp, 10);
  });

  it('does not pop wrinklers when the setting is disabled', () => {
    const wrinkler = { phase: 2, hp: 10 };
    Game.wrinklers = [wrinkler];

    AutoPopWrinklers();

    assert.equal(wrinkler.hp, 10);
  });

  it('does not automatically buy either state of the Golden switch', () => {
    let goldenSwitchBuys = 0;
    let otherUpgradeBuys = 0;
    Game.UpgradesInStore = [
      {
        name: 'Golden switch [on]',
        bought: 0,
        getPrice: () => 1,
      },
      {
        name: 'Golden switch [off]',
        bought: 0,
        getPrice: () => 1,
      },
      {
        name: 'Other upgrade',
        bought: 0,
        getPrice: () => 1,
      },
    ];
    CacheUpgrades['Golden switch [on]'] = { pp: 0 };
    CacheUpgrades['Golden switch [off]'] = { pp: 0 };
    CacheUpgrades['Other upgrade'] = { pp: 1 };
    Game.Upgrades = {
      'Golden switch [on]': {
        buy: () => {
          goldenSwitchBuys += 1;
        },
      },
      'Golden switch [off]': {
        buy: () => {
          goldenSwitchBuys += 1;
        },
      },
      'Other upgrade': {
        buy: () => {
          otherUpgradeBuys += 1;
        },
      },
    };

    AutoBuyBestPP();

    assert.equal(goldenSwitchBuys, 0);
    assert.equal(otherUpgradeBuys, 1);
  });

  it('does not activate free selector upgrades during auto-buy', () => {
    let selectorActivations = 0;
    let otherUpgradeBuys = 0;
    Game.UpgradesInStore = [
      {
        name: 'Milk selector',
        bought: 0,
        getPrice: () => 0,
      },
      {
        name: 'Other upgrade',
        bought: 0,
        getPrice: () => 1,
      },
    ];
    CacheUpgrades['Milk selector'] = { pp: 0 };
    CacheUpgrades['Other upgrade'] = { pp: 1 };
    Game.Upgrades = {
      'Milk selector': {
        buy: () => {
          selectorActivations += 1;
        },
      },
      'Other upgrade': {
        buy: () => {
          otherUpgradeBuys += 1;
        },
      },
    };

    AutoBuyBestPP();

    assert.equal(selectorActivations, 0);
    assert.equal(otherUpgradeBuys, 1);
  });

  it('accepts and then restores confirmation when auto-buying One mind', () => {
    let confirmationAccepted;
    const originalConfirm = window.confirm;
    Game.UpgradesInStore = [
      {
        name: 'One mind',
        bought: 0,
        getPrice: () => 1,
      },
    ];
    CacheUpgrades['One mind'] = { pp: 1 };
    Game.Upgrades = {
      'One mind': {
        buy: () => {
          const confirmAction = window.confirm;
          confirmationAccepted = confirmAction('Start the Grandmapocalypse?');
        },
      },
    };

    AutoBuyBestPP();

    assert.equal(confirmationAccepted, true);
    assert.equal(window.confirm, originalConfirm);
  });
});
