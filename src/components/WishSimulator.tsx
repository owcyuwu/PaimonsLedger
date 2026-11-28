import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Dices,
  Swords,
  UserCheck,
  RotateCcw,
  Coins,
  CheckCircle2,
  AlertCircle,
  Layers,
  Award,
  Zap,
  Target,
  Play,
  Sliders,
} from 'lucide-react';
import {
  ELEMENT_COLORS,
  STANDARD_5_STAR_CHARACTERS,
  STANDARD_5_STAR_WEAPONS,
} from '../data/genshinData.ts';
import {
  getActiveBannersForDate,
  getCharacterIconUrl,
  getCharacterSplashUrl,
  getWeaponIconUrl,
} from '../data/bannerData.ts';
import { BannerPitySummary } from '../utils/pityCalculator.ts';
import { UserWallet } from '../services/storageService.ts';

interface WishSimulatorProps {
  summaries: {
    character: BannerPitySummary;
    weapon: BannerPitySummary;
    standard: BannerPitySummary;
    chronicled: BannerPitySummary;
  };
  wallet: UserWallet;
}

export interface CharacterPreset {
  name: string;
  weaponName: string;
  element: string;
  weaponType: string;
  isCurrentBanner?: boolean;
}

const CHARACTER_WEAPON_PRESETS: CharacterPreset[] = [
  {
    name: 'Mitya',
    weaponName: 'Starsealed Edict',
    element: 'electro',
    weaponType: 'Catalyst',
  },
  {
    name: 'Furina',
    weaponName: 'Splendor of Tranquil Waters',
    element: 'hydro',
    weaponType: 'Sword',
  },
  {
    name: 'Zibai',
    weaponName: 'Lightbearing Moonshard',
    element: 'geo',
    weaponType: 'Sword',
  },
  {
    name: 'Linnea',
    weaponName: 'Golden Frostbound Oath',
    element: 'geo',
    weaponType: 'Bow',
  },
  {
    name: 'Skirk',
    weaponName: 'Azurelight',
    element: 'cryo',
    weaponType: 'Sword',
  },
  {
    name: 'Escoffier',
    weaponName: 'Symphonist of Scents',
    element: 'cryo',
    weaponType: 'Polearm',
  },
  {
    name: 'Mavuika',
    weaponName: 'A Thousand Blazing Suns',
    element: 'pyro',
    weaponType: 'Claymore',
  },
  {
    name: 'Neuvillette',
    weaponName: 'Tome of the Eternal Flow',
    element: 'hydro',
    weaponType: 'Catalyst',
  },
  {
    name: 'Arlecchino',
    weaponName: "Crimson Moon's Semblance",
    element: 'pyro',
    weaponType: 'Polearm',
  },
  {
    name: 'Xilonen',
    weaponName: 'Peak Patrol Song',
    element: 'geo',
    weaponType: 'Sword',
  },
  {
    name: 'Raiden Shogun',
    weaponName: 'Engulfing Lightning',
    element: 'electro',
    weaponType: 'Polearm',
  },
  {
    name: 'Nahida',
    weaponName: 'A Thousand Floating Dreams',
    element: 'dendro',
    weaponType: 'Catalyst',
  },
];

/**
 * Exact Genshin Impact Character Event Banner single-pull 5★ probability
 * Base rate: 0.6% (pulls 1–73)
 * Soft pity: +6% per pull starting at pull 74 (pull 74 = 6.6%, pull 89 = 96.6%, pull 90 = 100%)
 */
function getCharacter5StarRate(pityNextPull: number): number {
  if (pityNextPull >= 90) return 1.0;
  if (pityNextPull < 74) return 0.006;
  return Math.min(1.0, 0.006 + (pityNextPull - 73) * 0.06);
}

/**
 * Exact Genshin Impact Weapon Event Banner (Epitome Invocation) single-pull 5★ probability
 * Base rate: 0.7% (pulls 1–62)
 * Soft pity: +7% per pull starting at pull 63 (pull 63 = 7.7%, ..., pull 77+ approaches 100%, hard pity = 80)
 */
function getWeapon5StarRate(pityNextPull: number): number {
  if (pityNextPull >= 80) return 1.0;
  if (pityNextPull < 63) return 0.007;
  if (pityNextPull <= 73) return Math.min(1.0, 0.007 + (pityNextPull - 62) * 0.07);
  return Math.min(1.0, 0.777 + (pityNextPull - 73) * 0.035);
}

export interface MilestoneStats {
  id: string;
  label: string;
  shortLabel: string;
  copies: number;
  type: 'character' | 'weapon' | 'combined';
  probabilityWithBudget: number; // 0 to 100%
  avgWishes: number;
  medianWishes: number; // 50th percentile
  luckyWishes: number; // 20th percentile
  safeWishes: number; // 90th percentile
  worstCaseWishes: number;
}

export interface SimulatedPullEvent {
  pullNumber: number;
  banner: 'character' | 'weapon';
  pityUsed: number;
  itemName: string;
  isFeatured: boolean;
  milestoneReached?: string; // e.g. "C0", "C1", "R1"
  outcomeLabel: string; // e.g. "Won 50/50", "Guaranteed", "Capturing Radiance", "Lost 50/50", "Fate Point Guaranteed"
}

export interface SampleSimulationLog {
  wishesBudget: number;
  wishesSpentTotal: number;
  wishesSpentCharacter: number;
  wishesSpentWeapon: number;
  wishesRemaining: number;
  extraWishesNeededToFinishGoal: number;
  achievedConstellation: number; // -1 = none, 0 = C0 ... 6 = C6
  achievedRefinement: number; // 0 = none, 1 = R1 ... 5 = R5
  goalCompletedWithinBudget: boolean;
  events: SimulatedPullEvent[];
}

/**
 * Simulates how many wishes are required to obtain 1..7 copies of a Featured 5★ Character
 * given starting pity, guarantee state, and Capturing Radiance (55% consolidated win rate).
 */
function simulateCharacterCopiesWishes(
  maxCopies: number,
  startPity: number,
  startGuaranteed: boolean,
  useCapturingRadiance: boolean
): number[] {
  const wishesAtCopy: number[] = new Array(maxCopies).fill(0);
  let pity = startPity;
  let guaranteed = startGuaranteed;
  let consecutiveLosses = startGuaranteed ? 1 : 0;
  let totalWishes = 0;
  let copiesObtained = 0;

  while (copiesObtained < maxCopies) {
    totalWishes++;
    pity++;
    const rate = getCharacter5StarRate(pity);
    if (Math.random() < rate) {
      // 5-Star triggered!
      pity = 0;
      let wonFeatured = false;
      if (guaranteed) {
        wonFeatured = true;
        guaranteed = false;
      } else if (useCapturingRadiance && consecutiveLosses >= 2) {
        // Capturing Radiance guarantees featured after consecutive losses
        wonFeatured = true;
        guaranteed = false;
        consecutiveLosses = 0;
      } else {
        const winChance = useCapturingRadiance ? 0.55 : 0.5;
        if (Math.random() < winChance) {
          wonFeatured = true;
          consecutiveLosses = 0;
        } else {
          wonFeatured = false;
          guaranteed = true;
          consecutiveLosses++;
        }
      }

      if (wonFeatured) {
        wishesAtCopy[copiesObtained] = totalWishes;
        copiesObtained++;
      }
    }
  }

  return wishesAtCopy;
}

/**
 * Simulates how many wishes are required to obtain 1..5 copies of a Featured 5★ Signature Weapon
 * using Genshin 5.0+ Epitomized Path (1 Max Fate Point!).
 * On initial pull: 37.5% Target Featured Weapon, 37.5% Other Featured Weapon, 25% Standard Weapon.
 * If 1 Fate Point is active: 100% Target Featured Weapon.
 */
function simulateWeaponCopiesWishes(
  maxRefinements: number,
  startPity: number,
  startFatePoints: number
): number[] {
  const wishesAtRefinement: number[] = new Array(maxRefinements).fill(0);
  let pity = startPity;
  let fatePoints = startFatePoints;
  let everLostToStandardGuaranteedFeatured = false;
  let totalWishes = 0;
  let copiesObtained = 0;

  while (copiesObtained < maxRefinements) {
    totalWishes++;
    pity++;
    const rate = getWeapon5StarRate(pity);
    if (Math.random() < rate) {
      pity = 0;
      let gotTargetWeapon = false;

      if (fatePoints >= 1) {
        // Guaranteed target weapon via 1/1 Fate Point!
        gotTargetWeapon = true;
        fatePoints = 0;
        everLostToStandardGuaranteedFeatured = false;
      } else if (everLostToStandardGuaranteedFeatured) {
        // Guaranteed one of the two featured weapons (50% target, 50% second featured)
        if (Math.random() < 0.5) {
          gotTargetWeapon = true;
          fatePoints = 0;
        } else {
          gotTargetWeapon = false;
          fatePoints = 1;
        }
        everLostToStandardGuaranteedFeatured = false;
      } else {
        // Standard 75% featured (37.5% target / 37.5% other) / 25% standard
        const roll = Math.random();
        if (roll < 0.375) {
          gotTargetWeapon = true;
          fatePoints = 0;
        } else if (roll < 0.75) {
          gotTargetWeapon = false;
          fatePoints = 1;
        } else {
          gotTargetWeapon = false;
          fatePoints = 1;
          everLostToStandardGuaranteedFeatured = true;
        }
      }

      if (gotTargetWeapon) {
        wishesAtRefinement[copiesObtained] = totalWishes;
        copiesObtained++;
      }
    }
  }

  return wishesAtRefinement;
}

export const WishSimulator: React.FC<WishSimulatorProps> = ({ summaries, wallet }) => {
  const walletTotalWishes = Math.floor(wallet.primogems / 160) + wallet.intertwinedFates;

  // Mark whoever is featured on the banners running right now as LIVE, listed first
  const presets = useMemo(() => {
    const live = new Set(getActiveBannersForDate().characterBanners.map((c) => c.name));
    return CHARACTER_WEAPON_PRESETS.map((p) => ({ ...p, isCurrentBanner: live.has(p.name) })).sort(
      (a, b) => Number(b.isCurrentBanner) - Number(a.isCurrentBanner)
    );
  }, []);

  // Simulator Configuration State
  const [selectedPresetName, setSelectedPresetName] = useState<string>(() => presets[0].name);
  const [wishBudget, setWishBudget] = useState<number>(() =>
    walletTotalWishes > 0 ? walletTotalWishes : 180
  );
  const [wishInputText, setWishInputText] = useState<string>(() =>
    String(walletTotalWishes > 0 ? walletTotalWishes : 180)
  );

  // Target Goal Selection
  // targetConstellation: -1 = Skip Character, 0 = C0 (1 copy), 1 = C1 (2 copies) ... 6 = C6 (7 copies)
  const [targetConstellation, setTargetConstellation] = useState<number>(0);
  // targetRefinement: 0 = Skip Weapon, 1 = R1 (1 copy) ... 5 = R5 (5 copies)
  const [targetRefinement, setTargetRefinement] = useState<number>(1);

  // Starting Pity & Banner State (defaults to user's actual tracked pity!)
  const [charStartPity, setCharStartPity] = useState<number>(summaries.character.currentPity);
  const [charGuaranteed, setCharGuaranteed] = useState<boolean>(summaries.character.isGuaranteed);
  const [useCapturingRadiance, setUseCapturingRadiance] = useState<boolean>(true);
  const [weaponStartPity, setWeaponStartPity] = useState<number>(summaries.weapon.currentPity);
  const [weaponFatePoints, setWeaponFatePoints] = useState<number>(0);

  // Re-roll seed for live sample simulation
  const [sampleRunSeed, setSampleRunSeed] = useState<number>(1);

  const selectedPreset = useMemo(() => {
    return (
      presets.find((p) => p.name === selectedPresetName) ||
      presets[0]
    );
  }, [selectedPresetName]);

  const handleWishInputChange = (val: string) => {
    setWishInputText(val);
    const parsed = parseInt(val, 10);
    if (!isNaN(parsed) && parsed >= 0) {
      setWishBudget(Math.min(5000, parsed));
    } else if (val === '') {
      setWishBudget(0);
    }
  };

  const applyPresetWishes = (amount: number) => {
    const clamped = Math.max(0, Math.min(5000, amount));
    setWishBudget(clamped);
    setWishInputText(String(clamped));
  };

  const syncWithMyAccountPity = () => {
    setCharStartPity(summaries.character.currentPity);
    setCharGuaranteed(summaries.character.isGuaranteed);
    setWeaponStartPity(summaries.weapon.currentPity);
    setWeaponFatePoints(0);
    if (walletTotalWishes > 0) {
      applyPresetWishes(walletTotalWishes);
    }
  };

  // --- MONTE CARLO PROBABILITY ENGINE (Runs 6,000 full C6 + R5 trajectories instantaneously) ---
  const simulationResults = useMemo(() => {
    const TRIALS = 5000;
    const charDistributions: number[][] = Array.from({ length: 7 }, () => []);
    const weaponDistributions: number[][] = Array.from({ length: 5 }, () => []);

    for (let t = 0; t < TRIALS; t++) {
      const charWishes = simulateCharacterCopiesWishes(
        7,
        charStartPity,
        charGuaranteed,
        useCapturingRadiance
      );
      for (let c = 0; c < 7; c++) {
        charDistributions[c].push(charWishes[c]);
      }

      const wepWishes = simulateWeaponCopiesWishes(5, weaponStartPity, weaponFatePoints);
      for (let r = 0; r < 5; r++) {
        weaponDistributions[r].push(wepWishes[r]);
      }
    }

    const computeMilestoneStats = (
      samples: number[],
      id: string,
      label: string,
      shortLabel: string,
      copies: number,
      type: 'character' | 'weapon' | 'combined',
      worstCase: number
    ): MilestoneStats => {
      const sorted = [...samples].sort((a, b) => a - b);
      const n = sorted.length;
      let successCount = 0;
      let sum = 0;
      for (let i = 0; i < n; i++) {
        sum += sorted[i];
        if (sorted[i] <= wishBudget) {
          successCount++;
        }
      }
      const prob = Math.round((successCount / n) * 1000) / 10;
      const avg = Math.round(sum / n);
      const lucky = sorted[Math.floor(n * 0.2)] || avg;
      const median = sorted[Math.floor(n * 0.5)] || avg;
      const safe = sorted[Math.floor(n * 0.9)] || avg;

      return {
        id,
        label,
        shortLabel,
        copies,
        type,
        probabilityWithBudget: prob,
        avgWishes: avg,
        medianWishes: median,
        luckyWishes: lucky,
        safeWishes: safe,
        worstCaseWishes: worstCase,
      };
    };

    // 1. Character Milestones (C0 to C6) - Each represented separately!
    const characterMilestones: MilestoneStats[] = [];
    for (let c = 0; c < 7; c++) {
      const copiesNeeded = c + 1;
      const firstCopyWorst = Math.max(
        1,
        (charGuaranteed ? 90 : 180) - charStartPity
      );
      const worstCase = firstCopyWorst + c * 180;
      characterMilestones.push(
        computeMilestoneStats(
          charDistributions[c],
          `C${c}`,
          c === 0
            ? `C0 ${selectedPreset.name} (Base Character)`
            : `C${c} ${selectedPreset.name} (${copiesNeeded} Copies Total)`,
          `C${c}`,
          copiesNeeded,
          'character',
          worstCase
        )
      );
    }

    // 2. Weapon Milestones (R1 to R5) - Each represented separately!
    const weaponMilestones: MilestoneStats[] = [];
    for (let r = 0; r < 5; r++) {
      const copiesNeeded = r + 1;
      const firstWepWorst = Math.max(
        1,
        (weaponFatePoints >= 1 ? 80 : 160) - weaponStartPity
      );
      const worstCase = firstWepWorst + r * 160;
      weaponMilestones.push(
        computeMilestoneStats(
          weaponDistributions[r],
          `R${r + 1}`,
          r === 0
            ? `R1 ${selectedPreset.weaponName} (Signature Weapon)`
            : `R${r + 1} ${selectedPreset.weaponName} (${copiesNeeded} Copies Total)`,
          `R${r + 1}`,
          copiesNeeded,
          'weapon',
          worstCase
        )
      );
    }

    // 3. Popular Combined Milestones (C0+R1, C1+R1, C2+R1, C6+R1, C6+R5)
    const comboConfigs = [
      { c: 0, r: 0, label: `C0 ${selectedPreset.name} + R1 Weapon`, short: 'C0 + R1' },
      { c: 1, r: 0, label: `C1 ${selectedPreset.name} + R1 Weapon`, short: 'C1 + R1' },
      { c: 2, r: 0, label: `C2 ${selectedPreset.name} + R1 Weapon`, short: 'C2 + R1' },
      { c: 6, r: 0, label: `C6 ${selectedPreset.name} + R1 Weapon`, short: 'C6 + R1' },
      { c: 6, r: 4, label: `C6 ${selectedPreset.name} + R5 Weapon`, short: 'C6 + R5' },
    ];

    const combinedMilestones: MilestoneStats[] = comboConfigs.map((cfg) => {
      const combinedSamples: number[] = new Array(TRIALS);
      for (let i = 0; i < TRIALS; i++) {
        combinedSamples[i] = charDistributions[cfg.c][i] + weaponDistributions[cfg.r][i];
      }
      const worstCase =
        characterMilestones[cfg.c].worstCaseWishes + weaponMilestones[cfg.r].worstCaseWishes;
      return computeMilestoneStats(
        combinedSamples,
        cfg.short,
        cfg.label,
        cfg.short,
        cfg.c + 1 + (cfg.r + 1),
        'combined',
        worstCase
      );
    });

    // 4. Custom Selected Goal Stats (exact breakdown for user's chosen Target Constellation + Target Refinement)
    let customCombinedStats: MilestoneStats | null = null;
    let probWeaponAfterCharacter = 0;

    if (targetConstellation >= 0 && targetRefinement >= 1) {
      const customSamples: number[] = new Array(TRIALS);
      let weaponAfterCharSuccess = 0;
      for (let i = 0; i < TRIALS; i++) {
        const cWishes = charDistributions[targetConstellation][i];
        const wWishes = weaponDistributions[targetRefinement - 1][i];
        customSamples[i] = cWishes + wWishes;
        if (cWishes + wWishes <= wishBudget) {
          weaponAfterCharSuccess++;
        }
      }
      probWeaponAfterCharacter = Math.round((weaponAfterCharSuccess / TRIALS) * 1000) / 10;
      const worstCase =
        characterMilestones[targetConstellation].worstCaseWishes +
        weaponMilestones[targetRefinement - 1].worstCaseWishes;
      customCombinedStats = computeMilestoneStats(
        customSamples,
        `C${targetConstellation}+R${targetRefinement}`,
        `C${targetConstellation} ${selectedPreset.name} + R${targetRefinement} ${selectedPreset.weaponName}`,
        `C${targetConstellation} + R${targetRefinement}`,
        targetConstellation + 1 + targetRefinement,
        'combined',
        worstCase
      );
    }

    return {
      characterMilestones,
      weaponMilestones,
      combinedMilestones,
      customCombinedStats,
      probWeaponAfterCharacter,
    };
  }, [
    selectedPreset,
    wishBudget,
    charStartPity,
    charGuaranteed,
    useCapturingRadiance,
    weaponStartPity,
    weaponFatePoints,
    targetConstellation,
    targetRefinement,
  ]);

  // --- INTERACTIVE LIVE PULL SESSION SIMULATOR ---
  const sampleSimulation: SampleSimulationLog = useMemo(() => {
    // Reference sampleRunSeed so clicking "Simulate Pulls Again" generates a fresh session
    void sampleRunSeed;

    const events: SimulatedPullEvent[] = [];
    let cPity = charStartPity;
    let cGuaranteed = charGuaranteed;
    let cConsecutiveLosses = charGuaranteed ? 1 : 0;
    let wPity = weaponStartPity;
    let wFate = weaponFatePoints;
    let wLostToStd = false;

    const charCopiesGoal = targetConstellation >= 0 ? targetConstellation + 1 : 0;
    const wepCopiesGoal = targetRefinement >= 1 ? targetRefinement : 0;

    let charCopiesGot = 0;
    let wepCopiesGot = 0;
    let wishesSpentChar = 0;
    let wishesSpentWep = 0;
    let pullNumber = 0;

    let achievedCharWithBudget = -1;
    let achievedWepWithBudget = 0;

    // Pull until both goals are reached (so we can show both what happened within wishBudget AND how many extra wishes it would take if budget ran out)
    const maxSafetyPulls = 3000;
    while (
      (charCopiesGot < charCopiesGoal || wepCopiesGot < wepCopiesGoal) &&
      pullNumber < maxSafetyPulls
    ) {
      pullNumber++;
      const withinBudget = pullNumber <= wishBudget;

      if (charCopiesGot < charCopiesGoal) {
        wishesSpentChar++;
        cPity++;
        const rate = getCharacter5StarRate(cPity);
        if (Math.random() < rate) {
          const usedPity = cPity;
          cPity = 0;
          let won = false;
          let outcomeLabel = 'Won 50/50';

          if (cGuaranteed) {
            won = true;
            cGuaranteed = false;
            outcomeLabel = 'Guaranteed';
          } else if (useCapturingRadiance && cConsecutiveLosses >= 2) {
            won = true;
            cGuaranteed = false;
            cConsecutiveLosses = 0;
            outcomeLabel = 'Capturing Radiance ✦';
          } else {
            const winChance = useCapturingRadiance ? 0.55 : 0.5;
            if (Math.random() < winChance) {
              won = true;
              cConsecutiveLosses = 0;
              outcomeLabel = 'Won 50/50';
            } else {
              won = false;
              cGuaranteed = true;
              cConsecutiveLosses++;
              outcomeLabel = 'Lost 50/50';
            }
          }

          if (won) {
            charCopiesGot++;
            const cTier = charCopiesGot - 1;
            if (withinBudget) achievedCharWithBudget = cTier;
            events.push({
              pullNumber,
              banner: 'character',
              pityUsed: usedPity,
              itemName: selectedPreset.name,
              isFeatured: true,
              milestoneReached: `C${cTier}`,
              outcomeLabel,
            });
          } else {
            const stdName =
              STANDARD_5_STAR_CHARACTERS[
                Math.floor(Math.random() * STANDARD_5_STAR_CHARACTERS.length)
              ];
            events.push({
              pullNumber,
              banner: 'character',
              pityUsed: usedPity,
              itemName: stdName,
              isFeatured: false,
              outcomeLabel,
            });
          }
        }
      } else if (wepCopiesGot < wepCopiesGoal) {
        wishesSpentWep++;
        wPity++;
        const rate = getWeapon5StarRate(wPity);
        if (Math.random() < rate) {
          const usedPity = wPity;
          wPity = 0;
          let gotTarget = false;
          let outcomeLabel = 'Won Featured (37.5%)';

          if (wFate >= 1) {
            gotTarget = true;
            wFate = 0;
            wLostToStd = false;
            outcomeLabel = 'Fate Point Guaranteed (1/1)';
          } else if (wLostToStd) {
            if (Math.random() < 0.5) {
              gotTarget = true;
              wFate = 0;
              outcomeLabel = 'Won Featured (50/50)';
            } else {
              gotTarget = false;
              wFate = 1;
              outcomeLabel = 'Other Rate-Up (+1 Fate Point)';
            }
            wLostToStd = false;
          } else {
            const roll = Math.random();
            if (roll < 0.375) {
              gotTarget = true;
              wFate = 0;
              outcomeLabel = 'Won Target Weapon';
            } else if (roll < 0.75) {
              gotTarget = false;
              wFate = 1;
              outcomeLabel = '2nd Featured Weapon (+1 FP)';
            } else {
              gotTarget = false;
              wFate = 1;
              wLostToStd = true;
              outcomeLabel = 'Standard 5★ Weapon (+1 FP)';
            }
          }

          if (gotTarget) {
            wepCopiesGot++;
            if (withinBudget) achievedWepWithBudget = wepCopiesGot;
            events.push({
              pullNumber,
              banner: 'weapon',
              pityUsed: usedPity,
              itemName: selectedPreset.weaponName,
              isFeatured: true,
              milestoneReached: `R${wepCopiesGot}`,
              outcomeLabel,
            });
          } else {
            const offWeapon =
              outcomeLabel.includes('Standard')
                ? STANDARD_5_STAR_WEAPONS[
                    Math.floor(Math.random() * STANDARD_5_STAR_WEAPONS.length)
                  ]
                : '2nd Rate-Up 5★ Weapon';
            events.push({
              pullNumber,
              banner: 'weapon',
              pityUsed: usedPity,
              itemName: offWeapon,
              isFeatured: false,
              outcomeLabel,
            });
          }
        }
      }
    }

    const totalNeeded = wishesSpentChar + wishesSpentWep;
    const goalCompletedWithinBudget = totalNeeded <= wishBudget;

    return {
      wishesBudget: wishBudget,
      wishesSpentTotal: totalNeeded,
      wishesSpentCharacter: wishesSpentChar,
      wishesSpentWeapon: wishesSpentWep,
      wishesRemaining: Math.max(0, wishBudget - totalNeeded),
      extraWishesNeededToFinishGoal: Math.max(0, totalNeeded - wishBudget),
      achievedConstellation: achievedCharWithBudget,
      achievedRefinement: achievedWepWithBudget,
      goalCompletedWithinBudget,
      events,
    };
  }, [
    sampleRunSeed,
    selectedPreset,
    wishBudget,
    charStartPity,
    charGuaranteed,
    useCapturingRadiance,
    weaponStartPity,
    weaponFatePoints,
    targetConstellation,
    targetRefinement,
  ]);

  const getOddsColorBadge = (prob: number) => {
    if (prob >= 99.5) {
      return {
        text: 'Guaranteed',
        color: 'text-emerald-300 bg-emerald-500/20 border-emerald-500/40',
        bar: 'from-emerald-500 via-teal-400 to-emerald-300',
      };
    }
    if (prob >= 80) {
      return {
        text: 'Very High Odds',
        color: 'text-teal-300 bg-teal-500/15 border-teal-500/30',
        bar: 'from-teal-500 via-emerald-400 to-cyan-300',
      };
    }
    if (prob >= 50) {
      return {
        text: 'Likely',
        color: 'text-amber-300 bg-amber-500/15 border-amber-500/30',
        bar: 'from-amber-500 via-yellow-400 to-amber-300',
      };
    }
    if (prob >= 20) {
      return {
        text: 'Possible / Risky',
        color: 'text-orange-300 bg-orange-500/15 border-orange-500/30',
        bar: 'from-orange-500 via-amber-500 to-yellow-400',
      };
    }
    return {
      text: 'Low Odds',
      color: 'text-rose-300 bg-rose-500/15 border-rose-500/30',
      bar: 'from-rose-600 via-pink-500 to-orange-400',
    };
  };

  const selectedCharMilestone =
    targetConstellation >= 0
      ? simulationResults.characterMilestones[targetConstellation]
      : null;
  const selectedWeaponMilestone =
    targetRefinement >= 1
      ? simulationResults.weaponMilestones[targetRefinement - 1]
      : null;
  const elemStyle =
    ELEMENT_COLORS[(selectedPreset.element as keyof typeof ELEMENT_COLORS) || 'none'];

  return (
    <div className="space-y-6 pb-8">
      {/* Top Hero & Simulator Controls Card */}
      <div className="acrylic-card rounded-3xl p-5 sm:p-7 border border-white/10 shadow-2xl relative overflow-hidden">
        {/* Background character splash watermark */}
        {getCharacterSplashUrl(selectedPreset.name) && (
          <img
            src={getCharacterSplashUrl(selectedPreset.name)}
            alt=""
            className="absolute right-0 bottom-0 h-full max-h-[360px] object-contain object-right-bottom opacity-15 pointer-events-none select-none"
          />
        )}

        <div className="relative z-10 space-y-6">
          {/* Header Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div className="flex items-start gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/25 via-amber-500/10 to-purple-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 shrink-0 shadow-lg shadow-amber-500/10">
                <Dices className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-lg sm:text-xl font-black text-white tracking-tight font-['Plus_Jakarta_Sans']">
                    Wish Probability & Constellation Simulator
                  </h1>
                  <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    5,000-Trial Monte Carlo Engine
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Enter any number of wishes to simulate how many pulls it takes for characters, constellations (C0–C6), and signature weapons (R1–R5) with each odds represented separately.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={syncWithMyAccountPity}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-amber-300 border border-amber-500/30 text-xs font-bold transition cursor-pointer"
                title="Load your current Character & Weapon Pity and Wallet Wishes"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Sync My Pity & Stash ({walletTotalWishes} Wishes)</span>
              </button>
            </div>
          </div>

          {/* Character & Signature Weapon Selector Strip */}
          <div className="space-y-2">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>1. Select Target Character & Signature Weapon</span>
            </label>
            <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-none">
              {presets.map((preset) => {
                const isSelected = preset.name === selectedPreset.name;
                const iconUrl = getCharacterIconUrl(preset.name);
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => setSelectedPresetName(preset.name)}
                    className={`flex items-center gap-2.5 px-3 py-2 rounded-2xl border transition-all cursor-pointer shrink-0 ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-400/60 text-white shadow-lg shadow-amber-500/10'
                        : 'bg-[#0b1020]/90 border-white/10 text-slate-300 hover:border-white/25 hover:bg-[#111830]'
                    }`}
                  >
                    {iconUrl ? (
                      <img
                        src={iconUrl}
                        alt={preset.name}
                        className="w-7 h-7 rounded-full object-cover border border-amber-400/40 bg-slate-900 shrink-0"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-xs font-black text-amber-300 shrink-0">
                        {preset.name[0]}
                      </div>
                    )}
                    <div className="text-left">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold leading-none">{preset.name}</span>
                        {preset.isCurrentBanner && (
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            LIVE
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {preset.weaponName}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Input Grid: Wish Budget + Target Goal + Starting Pity */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column (5 cols): Wish Budget Input */}
            <div className="lg:col-span-5 bg-[#090d1b]/95 p-4 sm:p-5 rounded-2xl border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-white flex items-center gap-2">
                  <Coins className="w-4 h-4 text-amber-400" />
                  <span>2. Wishes to Simulate</span>
                </label>
                <span className="text-[11px] font-mono text-sky-300 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/25">
                  = {(wishBudget * 160).toLocaleString()} Primogems
                </span>
              </div>

              <div className="flex items-center gap-2.5">
                <div className="relative flex-1">
                  <input
                    type="number"
                    min={0}
                    max={5000}
                    value={wishInputText}
                    onChange={(e) => handleWishInputChange(e.target.value)}
                    placeholder="Enter wishes..."
                    className="w-full bg-[#050811] border border-amber-500/40 focus:border-amber-400 rounded-xl px-4 py-3 text-xl font-black font-mono text-amber-300 outline-none transition tabular-nums"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 pointer-events-none">
                    Wishes
                  </span>
                </div>

                {walletTotalWishes > 0 && (
                  <button
                    type="button"
                    onClick={() => applyPresetWishes(walletTotalWishes)}
                    className="px-3 py-3 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 text-sky-300 border border-sky-500/30 text-xs font-bold transition cursor-pointer shrink-0"
                    title="Use your current Primogem + Fate balance"
                  >
                    My Stash ({walletTotalWishes})
                  </button>
                )}
              </div>

              {/* Slider */}
              <input
                type="range"
                min={0}
                max={1200}
                step={10}
                value={Math.min(1200, wishBudget)}
                onChange={(e) => applyPresetWishes(parseInt(e.target.value, 10))}
                className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
              />

              {/* Quick Wish Amount Chips */}
              <div className="flex flex-wrap gap-1.5">
                {[80, 90, 160, 180, 240, 300, 450, 600, 750, 1000].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => applyPresetWishes(amt)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition cursor-pointer ${
                      wishBudget === amt
                        ? 'bg-amber-500/25 border-amber-400 text-amber-200'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {amt}w
                  </button>
                ))}
              </div>
            </div>

            {/* Middle Column (4 cols): Target Constellation & Weapon Selector */}
            <div className="lg:col-span-4 bg-[#090d1b]/95 p-4 sm:p-5 rounded-2xl border border-white/10 space-y-4">
              <label className="text-xs font-bold text-white flex items-center gap-2">
                <Target className="w-4 h-4 text-purple-400" />
                <span>3. Target Constellation & Weapon</span>
              </label>

              {/* Character Constellation Picker */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 font-semibold">
                    Character Target ({selectedPreset.name}):
                  </span>
                  <span className="font-mono font-bold text-amber-300">
                    {targetConstellation === -1
                      ? 'Skip Character'
                      : `C${targetConstellation} (${targetConstellation + 1} ${
                          targetConstellation === 0 ? 'Copy' : 'Copies'
                        })`}
                  </span>
                </div>
                <div className="grid grid-cols-8 gap-1">
                  <button
                    type="button"
                    onClick={() => setTargetConstellation(-1)}
                    className={`py-1.5 rounded-lg text-[10px] font-mono font-bold border transition cursor-pointer ${
                      targetConstellation === -1
                        ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    Off
                  </button>
                  {[0, 1, 2, 3, 4, 5, 6].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setTargetConstellation(c)}
                      className={`py-1.5 rounded-lg text-[11px] font-mono font-bold border transition cursor-pointer ${
                        targetConstellation === c
                          ? 'bg-amber-500/25 border-amber-400 text-amber-200 shadow-sm'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      C{c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Signature Weapon Refinement Picker */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-slate-400 font-semibold truncate max-w-[170px]">
                    Weapon ({selectedPreset.weaponName}):
                  </span>
                  <span className="font-mono font-bold text-purple-300">
                    {targetRefinement === 0
                      ? 'Skip Weapon'
                      : `R${targetRefinement} (${targetRefinement} ${
                          targetRefinement === 1 ? 'Copy' : 'Copies'
                        })`}
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setTargetRefinement(0)}
                    className={`py-1.5 rounded-lg text-[10px] font-mono font-bold border transition cursor-pointer ${
                      targetRefinement === 0
                        ? 'bg-rose-500/25 border-rose-400 text-rose-200'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                    }`}
                  >
                    Off
                  </button>
                  {[1, 2, 3, 4, 5].map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setTargetRefinement(r)}
                      className={`py-1.5 rounded-lg text-[11px] font-mono font-bold border transition cursor-pointer ${
                        targetRefinement === r
                          ? 'bg-purple-500/25 border-purple-400 text-purple-200 shadow-sm'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      R{r}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column (3 cols): Starting Pity & Banner State */}
            <div className="lg:col-span-3 bg-[#090d1b]/95 p-4 sm:p-5 rounded-2xl border border-white/10 space-y-3">
              <label className="text-xs font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-emerald-400" />
                <span>4. Starting Pity & State</span>
              </label>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1">Char Pity (0–89)</span>
                  <input
                    type="number"
                    min={0}
                    max={89}
                    value={charStartPity}
                    onChange={(e) =>
                      setCharStartPity(Math.max(0, Math.min(89, parseInt(e.target.value, 10) || 0)))
                    }
                    className="w-full bg-[#050811] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-white outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-1">Weapon Pity (0–79)</span>
                  <input
                    type="number"
                    min={0}
                    max={79}
                    value={weaponStartPity}
                    onChange={(e) =>
                      setWeaponStartPity(
                        Math.max(0, Math.min(79, parseInt(e.target.value, 10) || 0))
                      )
                    }
                    className="w-full bg-[#050811] border border-white/15 rounded-lg px-2.5 py-1.5 text-xs font-mono font-bold text-white outline-none focus:border-purple-400"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5 pt-1">
                <button
                  type="button"
                  onClick={() => setCharGuaranteed((prev) => !prev)}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                    charGuaranteed
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  <span>Next 5★ Character:</span>
                  <span className="font-mono font-bold">
                    {charGuaranteed ? 'Guaranteed' : 'On 50/50'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setWeaponFatePoints((prev) => (prev === 0 ? 1 : 0))}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                    weaponFatePoints === 1
                      ? 'bg-purple-500/15 border-purple-500/40 text-purple-300'
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  <span>Weapon Fate Points:</span>
                  <span className="font-mono font-bold">{weaponFatePoints}/1 FP</span>
                </button>

                <button
                  type="button"
                  onClick={() => setUseCapturingRadiance((prev) => !prev)}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold transition cursor-pointer ${
                    useCapturingRadiance
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                      : 'bg-white/5 border-white/10 text-slate-400'
                  }`}
                >
                  <span>Capturing Radiance:</span>
                  <span className="font-mono font-bold">
                    {useCapturingRadiance ? 'ON (55/45)' : 'OFF (50/50)'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION A: SEPARATE ODDS SUMMARY CARDS FOR USER'S SELECTED TARGETS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Selected Character Constellation Odds (Standalone) */}
        <div className="acrylic-card rounded-2xl p-5 border border-amber-500/25 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              {getCharacterIconUrl(selectedPreset.name) ? (
                <img
                  src={getCharacterIconUrl(selectedPreset.name)}
                  alt={selectedPreset.name}
                  className="w-10 h-10 rounded-xl object-cover border border-amber-400/50 bg-slate-900 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center font-black text-amber-300">
                  {selectedPreset.name[0]}
                </div>
              )}
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold block">
                  Character Odds (Separate)
                </span>
                <h3 className="text-sm font-black text-white leading-snug">
                  {selectedCharMilestone
                    ? `C${targetConstellation} ${selectedPreset.name}`
                    : 'Character Skipped'}
                </h3>
              </div>
            </div>
            {selectedCharMilestone && (
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border ${
                  getOddsColorBadge(selectedCharMilestone.probabilityWithBudget).color
                }`}
              >
                {getOddsColorBadge(selectedCharMilestone.probabilityWithBudget).text}
              </span>
            )}
          </div>

          {selectedCharMilestone ? (
            <>
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400">
                    Success Rate with <strong className="text-white">{wishBudget}</strong> wishes:
                  </span>
                  <span className="text-2xl font-black font-mono text-amber-300 tabular-nums">
                    {selectedCharMilestone.probabilityWithBudget.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                  <div
                    className={`h-full bg-gradient-to-r ${
                      getOddsColorBadge(selectedCharMilestone.probabilityWithBudget).bar
                    } transition-all duration-300`}
                    style={{
                      width: `${Math.min(100, selectedCharMilestone.probabilityWithBudget)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
                <div className="bg-[#080c18] p-2 rounded-xl border border-white/5">
                  <span className="text-[10px] text-slate-400 block">Average</span>
                  <span className="text-xs font-mono font-black text-white">
                    {selectedCharMilestone.avgWishes}w
                  </span>
                </div>
                <div className="bg-[#080c18] p-2 rounded-xl border border-white/5">
                  <span className="text-[10px] text-slate-400 block">Median (50%)</span>
                  <span className="text-xs font-mono font-black text-amber-300">
                    {selectedCharMilestone.medianWishes}w
                  </span>
                </div>
                <div className="bg-[#080c18] p-2 rounded-xl border border-white/5">
                  <span className="text-[10px] text-slate-400 block">Safe (90%)</span>
                  <span className="text-xs font-mono font-black text-emerald-300">
                    {selectedCharMilestone.safeWishes}w
                  </span>
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-500 py-4">
              Select C0–C6 above to simulate character constellation odds.
            </p>
          )}
        </div>

        {/* Card 2: Selected Signature Weapon Odds (Standalone) */}
        <div className="acrylic-card rounded-2xl p-5 border border-purple-500/25 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              {getWeaponIconUrl(selectedPreset.weaponName) ? (
                <img
                  src={getWeaponIconUrl(selectedPreset.weaponName)}
                  alt={selectedPreset.weaponName}
                  className="w-10 h-10 rounded-xl object-contain p-1 border border-purple-400/50 bg-slate-900 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center font-black text-purple-300 shrink-0">
                  <Swords className="w-5 h-5" />
                </div>
              )}
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-purple-400 font-bold block">
                  Weapon Odds (Separate)
                </span>
                <h3 className="text-sm font-black text-white leading-snug break-words">
                  {selectedWeaponMilestone
                    ? `R${targetRefinement} ${selectedPreset.weaponName}`
                    : 'Weapon Skipped'}
                </h3>
              </div>
            </div>
            {selectedWeaponMilestone && (
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border shrink-0 ${
                  getOddsColorBadge(selectedWeaponMilestone.probabilityWithBudget).color
                }`}
              >
                {getOddsColorBadge(selectedWeaponMilestone.probabilityWithBudget).text}
              </span>
            )}
          </div>

          {selectedWeaponMilestone ? (
            <>
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400">
                    Standalone Odds with <strong className="text-white">{wishBudget}</strong> wishes:
                  </span>
                  <span className="text-2xl font-black font-mono text-purple-300 tabular-nums">
                    {selectedWeaponMilestone.probabilityWithBudget.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                  <div
                    className={`h-full bg-gradient-to-r ${
                      getOddsColorBadge(selectedWeaponMilestone.probabilityWithBudget).bar
                    } transition-all duration-300`}
                    style={{
                      width: `${Math.min(100, selectedWeaponMilestone.probabilityWithBudget)}%`,
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
                <div className="bg-[#080c18] p-2 rounded-xl border border-white/5">
                  <span className="text-[10px] text-slate-400 block">Average</span>
                  <span className="text-xs font-mono font-black text-white">
                    {selectedWeaponMilestone.avgWishes}w
                  </span>
                </div>
                <div className="bg-[#080c18] p-2 rounded-xl border border-white/5">
                  <span className="text-[10px] text-slate-400 block">Median (50%)</span>
                  <span className="text-xs font-mono font-black text-purple-300">
                    {selectedWeaponMilestone.medianWishes}w
                  </span>
                </div>
                <div className="bg-[#080c18] p-2 rounded-xl border border-white/5">
                  <span className="text-[10px] text-slate-400 block">Safe (90%)</span>
                  <span className="text-xs font-mono font-black text-emerald-300">
                    {selectedWeaponMilestone.safeWishes}w
                  </span>
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-500 py-4">
              Select R1–R5 above to simulate signature weapon odds.
            </p>
          )}
        </div>

        {/* Card 3: Combined Package Odds (Character + Weapon Together) */}
        <div className="acrylic-card rounded-2xl p-5 border border-sky-500/25 flex flex-col justify-between space-y-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center font-black text-sky-300 shrink-0">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-sky-400 font-bold block">
                  Combined Goal Odds (Both)
                </span>
                <h3 className="text-sm font-black text-white leading-snug">
                  {simulationResults.customCombinedStats
                    ? simulationResults.customCombinedStats.shortLabel
                    : selectedCharMilestone
                    ? `Only C${targetConstellation}`
                    : selectedWeaponMilestone
                    ? `Only R${targetRefinement}`
                    : 'No Goal Selected'}
                </h3>
              </div>
            </div>
            {simulationResults.customCombinedStats && (
              <span
                className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border shrink-0 ${
                  getOddsColorBadge(simulationResults.customCombinedStats.probabilityWithBudget)
                    .color
                }`}
              >
                {
                  getOddsColorBadge(simulationResults.customCombinedStats.probabilityWithBudget)
                    .text
                }
              </span>
            )}
          </div>

          {simulationResults.customCombinedStats ? (
            <>
              <div className="space-y-1.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs text-slate-400">
                    Odds of getting <strong>BOTH</strong> in {wishBudget}w:
                  </span>
                  <span className="text-2xl font-black font-mono text-sky-300 tabular-nums">
                    {simulationResults.customCombinedStats.probabilityWithBudget.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                  <div
                    className={`h-full bg-gradient-to-r ${
                      getOddsColorBadge(simulationResults.customCombinedStats.probabilityWithBudget)
                        .bar
                    } transition-all duration-300`}
                    style={{
                      width: `${Math.min(
                        100,
                        simulationResults.customCombinedStats.probabilityWithBudget
                      )}%`,
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 text-center">
                <div className="bg-[#080c18] p-2 rounded-xl border border-white/5">
                  <span className="text-[10px] text-slate-400 block">Avg Total</span>
                  <span className="text-xs font-mono font-black text-white">
                    {simulationResults.customCombinedStats.avgWishes}w
                  </span>
                </div>
                <div className="bg-[#080c18] p-2 rounded-xl border border-white/5">
                  <span className="text-[10px] text-slate-400 block">Median (50%)</span>
                  <span className="text-xs font-mono font-black text-sky-300">
                    {simulationResults.customCombinedStats.medianWishes}w
                  </span>
                </div>
                <div className="bg-[#080c18] p-2 rounded-xl border border-white/5">
                  <span className="text-[10px] text-slate-400 block">Safe (90%)</span>
                  <span className="text-xs font-mono font-black text-emerald-300">
                    {simulationResults.customCombinedStats.safeWishes}w
                  </span>
                </div>
              </div>
            </>
          ) : (
            <p className="text-xs text-slate-400 py-4">
              Select both a Character Constellation (C0–C6) and Weapon Refinement (R1–R5) to see combined package odds.
            </p>
          )}
        </div>
      </div>

      {/* SECTION B: SEPARATE ODDS TABLES FOR CHARACTER CONSTELLATIONS (C0-C6) & WEAPON REFINEMENTS (R1-R5) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 7 Columns: Character Constellations Breakdown (C0 to C6 Separately) */}
        <div className="lg:col-span-7 acrylic-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
            <div className="flex items-center gap-2.5">
              <div className={`p-2 rounded-xl ${elemStyle.bg} ${elemStyle.border} border`}>
                <UserCheck className={`w-4 h-4 ${elemStyle.text}`} />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-extrabold text-white">
                  {selectedPreset.name} Constellation Odds (C0 – C6 Separately)
                </h2>
                <p className="text-[11px] text-slate-400">
                  Individual probability of reaching each constellation tier with{' '}
                  <span className="text-amber-300 font-mono font-bold">{wishBudget} wishes</span> &
                  how many wishes each takes
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {simulationResults.characterMilestones.map((m, idx) => {
              const isSelectedTarget = targetConstellation === idx;
              const badge = getOddsColorBadge(m.probabilityWithBudget);
              const wishesDiff = wishBudget - m.avgWishes;

              return (
                <div
                  key={m.id}
                  onClick={() => setTargetConstellation(idx)}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelectedTarget
                      ? 'bg-amber-500/10 border-amber-400/50 ring-1 ring-amber-400/25'
                      : 'bg-[#090d1b]/90 border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-9 h-7 rounded-lg font-mono font-black text-xs flex items-center justify-center border ${
                          isSelectedTarget
                            ? 'bg-amber-500 text-slate-950 border-amber-300'
                            : 'bg-slate-900 text-amber-300 border-amber-500/30'
                        }`}
                      >
                        {m.shortLabel}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white">
                            {idx === 0
                              ? `Base ${selectedPreset.name} (1 Copy)`
                              : `Constellation ${idx} (${m.copies} Copies)`}
                          </span>
                          {isSelectedTarget && (
                            <span className="text-[9px] font-mono font-bold px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              TARGET
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                          <span>
                            Avg: <strong className="text-slate-200">{m.avgWishes}w</strong> (
                            {(m.avgWishes * 160).toLocaleString()} ✦)
                          </span>
                          <span>
                            Lucky 20%: <strong className="text-emerald-300">{m.luckyWishes}w</strong>
                          </span>
                          <span>
                            Median: <strong className="text-amber-300">{m.medianWishes}w</strong>
                          </span>
                          <span>
                            90% Safe: <strong className="text-sky-300">{m.safeWishes}w</strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center sm:flex-col sm:items-end justify-between gap-1 shrink-0">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${badge.color}`}
                        >
                          {badge.text}
                        </span>
                        <span className="text-base font-black font-mono text-white tabular-nums">
                          {m.probabilityWithBudget.toFixed(1)}%
                        </span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">
                        {wishesDiff >= 0
                          ? `+${wishesDiff}w above average`
                          : `${Math.abs(wishesDiff)}w short of avg`}
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-white/5">
                    <div
                      className={`h-full bg-gradient-to-r ${badge.bar} transition-all duration-300`}
                      style={{ width: `${Math.min(100, m.probabilityWithBudget)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 5 Columns: Signature Weapon Refinements (R1-R5) + Popular Combos */}
        <div className="lg:col-span-5 space-y-6">
          {/* Signature Weapon Refinements (R1 to R5 Separately) */}
          <div className="acrylic-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-300">
                  <Swords className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm sm:text-base font-extrabold text-white leading-snug break-words">
                    {selectedPreset.weaponName} Odds (R1 – R5)
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Separate Weapon Banner odds (Max 1 Fate Point guarantee)
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              {simulationResults.weaponMilestones.map((m, idx) => {
                const rLevel = idx + 1;
                const isSelectedTarget = targetRefinement === rLevel;
                const badge = getOddsColorBadge(m.probabilityWithBudget);

                return (
                  <div
                    key={m.id}
                    onClick={() => setTargetRefinement(rLevel)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                      isSelectedTarget
                        ? 'bg-purple-500/15 border-purple-400/50 ring-1 ring-purple-400/25'
                        : 'bg-[#090d1b]/90 border-white/5 hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-8 h-6 rounded-lg font-mono font-black text-xs flex items-center justify-center border ${
                            isSelectedTarget
                              ? 'bg-purple-500 text-slate-950 border-purple-300'
                              : 'bg-slate-900 text-purple-300 border-purple-500/30'
                          }`}
                        >
                          {m.shortLabel}
                        </span>
                        <div>
                          <span className="text-xs font-bold text-white block leading-snug">
                            Refinement {rLevel} ({m.copies} {m.copies === 1 ? 'Copy' : 'Copies'})
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            Avg: <strong className="text-slate-200">{m.avgWishes}w</strong> · Median:{' '}
                            <strong className="text-purple-300">{m.medianWishes}w</strong> · 90% Safe:{' '}
                            <strong className="text-emerald-300">{m.safeWishes}w</strong>
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-sm font-black font-mono text-white tabular-nums block">
                          {m.probabilityWithBudget.toFixed(1)}%
                        </span>
                        <span className="text-[9px] font-mono text-slate-400">
                          Max: {m.worstCaseWishes}w
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-1.5 bg-slate-950 rounded-full overflow-hidden border border-white/5">
                      <div
                        className={`h-full bg-gradient-to-r ${badge.bar} transition-all duration-300`}
                        style={{ width: `${Math.min(100, m.probabilityWithBudget)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Combined Character + Weapon Milestones */}
          <div className="acrylic-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-300">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-extrabold text-white">
                    Character + Signature Weapon Combos
                  </h2>
                  <p className="text-[11px] text-slate-400">
                    Total wishes & combined odds for popular investment tiers
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              {simulationResults.combinedMilestones.map((m) => {
                const badge = getOddsColorBadge(m.probabilityWithBudget);
                return (
                  <div
                    key={m.id}
                    className="p-3 rounded-xl bg-[#090d1b]/90 border border-white/5 flex items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black font-mono text-sky-300">
                          {m.shortLabel}
                        </span>
                        <span className="text-[11px] text-slate-300 font-medium">
                          Avg <strong className="text-white font-mono">{m.avgWishes}w</strong> · 90%
                          Safe <strong className="text-emerald-300 font-mono">{m.safeWishes}w</strong>
                        </span>
                      </div>
                      <div className="w-44 sm:w-56 h-1.5 bg-slate-950 rounded-full overflow-hidden">
                        <div
                          className={`h-full bg-gradient-to-r ${badge.bar}`}
                          style={{ width: `${Math.min(100, m.probabilityWithBudget)}%` }}
                        />
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-sm font-black font-mono text-white tabular-nums">
                        {m.probabilityWithBudget.toFixed(1)}%
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 block">
                        {(m.avgWishes * 160).toLocaleString()} ✦ avg
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION C: INTERACTIVE SAMPLE PULL ROLL LOG ("What happens in a real session?") */}
      <div className="acrylic-card rounded-3xl p-5 sm:p-6 border border-white/10 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-white">
                Interactive Simulated Pull Session (Step-by-Step 5★ Roll Log)
              </h2>
              <p className="text-xs text-slate-400">
                A live simulated pull trajectory showing every 5★ drop and how many wishes your{' '}
                <strong className="text-amber-300">
                  {targetConstellation >= 0 ? `C${targetConstellation}` : ''}
                  {targetConstellation >= 0 && targetRefinement >= 1 ? ' + ' : ''}
                  {targetRefinement >= 1 ? `R${targetRefinement}` : ''}
                </strong>{' '}
                target took in this sample run
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSampleRunSeed((s) => s + 1)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition cursor-pointer shrink-0"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Re-Roll Sample Pull Session</span>
          </button>
        </div>

        {/* Sample Run Summary Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-[#090d1b] p-3.5 rounded-2xl border border-white/10">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Total Wishes Taken
            </span>
            <span className="text-lg font-black font-mono text-white mt-0.5 block">
              {sampleSimulation.wishesSpentTotal} Wishes
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Char: {sampleSimulation.wishesSpentCharacter}w · Weapon:{' '}
              {sampleSimulation.wishesSpentWeapon}w
            </span>
          </div>

          <div className="bg-[#090d1b] p-3.5 rounded-2xl border border-white/10">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              primogem Equivalent
            </span>
            <span className="text-lg font-black font-mono text-sky-300 mt-0.5 block">
              {(sampleSimulation.wishesSpentTotal * 160).toLocaleString()} ✦
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Budget: {(wishBudget * 160).toLocaleString()} ✦
            </span>
          </div>

          <div className="bg-[#090d1b] p-3.5 rounded-2xl border border-white/10">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
              Reached Within {wishBudget}w
            </span>
            <span className="text-lg font-black font-mono text-amber-300 mt-0.5 block">
              {sampleSimulation.achievedConstellation >= 0
                ? `C${sampleSimulation.achievedConstellation}`
                : 'No Char'}{' '}
              {sampleSimulation.achievedRefinement >= 1
                ? `+ R${sampleSimulation.achievedRefinement}`
                : ''}
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              In this simulated run
            </span>
          </div>

          <div
            className={`p-3.5 rounded-2xl border ${
              sampleSimulation.goalCompletedWithinBudget
                ? 'bg-emerald-500/10 border-emerald-500/30'
                : 'bg-rose-500/10 border-rose-500/30'
            }`}
          >
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300 block">
              Session Outcome
            </span>
            {sampleSimulation.goalCompletedWithinBudget ? (
              <>
                <span className="text-base font-black text-emerald-300 mt-0.5 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Goal Reached!</span>
                </span>
                <span className="text-[10px] font-mono text-emerald-200/80 block">
                  {sampleSimulation.wishesRemaining} wishes left over
                </span>
              </>
            ) : (
              <>
                <span className="text-base font-black text-rose-300 mt-0.5 flex items-center gap-1">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Short by {sampleSimulation.extraWishesNeededToFinishGoal}w</span>
                </span>
                <span className="text-[10px] font-mono text-rose-200/80 block">
                  Needed {sampleSimulation.wishesSpentTotal}w total in this run
                </span>
              </>
            )}
          </div>
        </div>

        {/* Timeline of 5-Star Drops in Sample Run */}
        {sampleSimulation.events.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {sampleSimulation.events.map((ev, i) => {
              const withinBudget = ev.pullNumber <= wishBudget;
              return (
                <div
                  key={i}
                  className={`p-3 rounded-xl border flex items-center justify-between gap-2.5 ${
                    ev.isFeatured
                      ? withinBudget
                        ? 'bg-[#0c1326] border-amber-500/35'
                        : 'bg-[#090d18]/60 border-amber-500/15 opacity-70'
                      : 'bg-[#090d18] border-rose-500/25'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`px-2 py-1 rounded-lg font-mono text-xs font-black shrink-0 ${
                        ev.milestoneReached
                          ? ev.banner === 'character'
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                          : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                      }`}
                    >
                      {ev.milestoneReached || '50/50 Loss'}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-white leading-snug break-words">
                        {ev.itemName}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {ev.outcomeLabel}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-black text-amber-300 block">
                      Pull #{ev.pullNumber}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      Pity {ev.pityUsed} {!withinBudget && '· Over Budget'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-xs text-slate-400 text-center py-4">
            Select at least one Character Constellation (C0–C6) or Weapon Refinement (R1–R5) above to simulate pulls.
          </p>
        )}
      </div>
    </div>
  );
};
