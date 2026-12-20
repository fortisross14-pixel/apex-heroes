import { useCallback, useEffect, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { CosmeticShopModal } from './components/CosmeticShopModal';
import { GameHUD, StoryLeadInfo } from './components/GameHUD';
import { HeroCreatorModal } from './components/HeroCreatorModal';
import { MissionsModal } from './components/MissionsModal';
import { NpcDialogueModal } from './components/NpcDialogueModal';
import { SkillTreeModal } from './components/SkillTreeModal';
import { StoryIntroModal } from './components/StoryIntroModal';
import { TitleOverlay } from './components/TitleOverlay';
import { TouchControls } from './components/TouchControls';
import { DISTRICTS } from './data/districts';
import { getNextMainChapter } from './data/missions';
import { NPCS } from './data/npcs';
import { SKILL_TREE } from './data/skills';
import { GameEngine } from './game/GameEngine';
import {
  CommsMessage,
  CosmeticItem,
  DistrictInfo,
  FloatingEventNotice,
  HeroProfile,
  HudSnapshot,
  PlayerProgression,
  QuestDefinition,
  SkillId,
} from './types/game';

const SAVE_KEY = 'apex_genesis_save_v3';

function detectInitialTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia?.('(pointer: coarse)').matches ||
    'ontouchstart' in window ||
    navigator.maxTouchPoints > 0 ||
    window.innerWidth < 860
  );
}

const DEFAULT_HERO_PROFILE: HeroProfile = {
  name: 'Nova Vanguard',
  origin: 'street',
  build: 'athletic',
  skinTone: '#e6b89c',
  hairColor: '#1e293b',
  starterAccent: '#38bdf8',
};

function createFreshProgression(profile: HeroProfile = DEFAULT_HERO_PROFILE): PlayerProgression {
  const starterSkills: Partial<Record<SkillId, number>> = { genesis_core: 1 };
  if (profile.origin === 'street') starterSkills.jug_strength = 1;
  else if (profile.origin === 'lab') starterSkills.str_capacitor = 1;
  else if (profile.origin === 'vanguard') starterSkills.jug_resilience = 1;

  return {
    heroProfile: { ...profile },
    level: 1,
    xp: 0,
    xpToNext: 120,
    skillPoints: 2,
    money: 150,
    skillRanks: starterSkills,
    ownedCosmetics: ['suit_rookie', 'head_bare', 'back_none', 'aura_cyan'],
    equippedCosmetics: {
      suit: 'suit_rookie',
      headgear: 'head_bare',
      backgear: 'back_none',
      aura: 'aura_cyan',
    },
    completedMainChapters: 0,
    completedQuestIds: [],
    visitedDistricts: ['brick_quarter'],
    totalDestroyedProps: 0,
    totalEnemiesDefeated: 0,
  };
}

function loadSavedProgression(): { prog: PlayerProgression; hasSave: boolean } {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { prog: createFreshProgression(), hasSave: false };
    const parsed = JSON.parse(raw) as Partial<PlayerProgression>;
    const fresh = createFreshProgression(parsed.heroProfile ?? DEFAULT_HERO_PROFILE);
    const merged: PlayerProgression = {
      ...fresh,
      ...parsed,
      heroProfile: { ...DEFAULT_HERO_PROFILE, ...(parsed.heroProfile ?? {}) },
      skillRanks: { genesis_core: 1, ...(parsed.skillRanks ?? {}) },
      equippedCosmetics: { ...fresh.equippedCosmetics, ...(parsed.equippedCosmetics ?? {}) },
      ownedCosmetics: parsed.ownedCosmetics ?? fresh.ownedCosmetics,
      completedQuestIds: parsed.completedQuestIds ?? [],
      visitedDistricts: parsed.visitedDistricts ?? ['brick_quarter'],
    };
    return { prog: merged, hasSave: true };
  } catch {
    return { prog: createFreshProgression(), hasSave: false };
  }
}

const INITIAL_HUD: HudSnapshot = {
  hp: 150,
  maxHp: 150,
  energy: 100,
  maxEnergy: 100,
  speed: 0,
  isFlying: false,
  isAirborne: false,
  comboCount: 0,
  phoenixReady: false,
  currentDistrict: DISTRICTS.brick_quarter,
  playerPos: { x: -19, y: 0, z: 15 },
  playerYaw: Math.atan2(3, 7),
  cameraYaw: Math.atan2(3, 7) + Math.PI,
  activeQuest: null,
  nearbyNpc: null,
  boss: null,
  radarBlips: [],
  damageNumbers: [],
  cooldowns: {
    melee: { readyIn: 0, maxCooldown: 0.28, unlocked: true, rank: 0 },
    flare: { readyIn: 0, maxCooldown: 0.42, unlocked: false, rank: 0 },
    slam: { readyIn: 0, maxCooldown: 3.2, unlocked: false, rank: 0 },
    teleport: { readyIn: 0, maxCooldown: 3.0, unlocked: false, rank: 0 },
    mending: { readyIn: 0, maxCooldown: 6.5, unlocked: false, rank: 0 },
    dash: { readyIn: 0, maxCooldown: 1.55, unlocked: true, rank: 0 },
  },
  pointerLocked: false,
  gameOver: false,
};

type ActiveModal = 'none' | 'skills' | 'shop' | 'missions' | 'npc';

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GameEngine | null>(null);

  const initialLoad = useRef(loadSavedProgression());
  const [progression, setProgression] = useState<PlayerProgression>(initialLoad.current.prog);
  const [hasSavedHero, setHasSavedHero] = useState<boolean>(initialLoad.current.hasSave);
  const progressionRef = useRef(progression);
  progressionRef.current = progression;

  const [touchMode, setTouchMode] = useState<boolean>(detectInitialTouchDevice);
  const touchModeRef = useRef(touchMode);
  touchModeRef.current = touchMode;

  const [screen, setScreen] = useState<'title' | 'creator' | 'intro' | 'playing'>('title');
  const [activeModal, setActiveModal] = useState<ActiveModal>('none');
  const [activeNpcId, setActiveNpcId] = useState<string | null>(null);
  const [justCompletedTalkStep, setJustCompletedTalkStep] = useState(false);

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [events, setEvents] = useState<FloatingEventNotice[]>([]);
  const [commsMessage, setCommsMessage] = useState<CommsMessage | null>(null);
  const [districtBanner, setDistrictBanner] = useState<DistrictInfo | null>(null);
  const [muted, setMuted] = useState(false);

  const eventIdRef = useRef(1);
  const commsIdRef = useRef(1);
  const commsTimerRef = useRef<number | null>(null);
  const districtTimerRef = useRef<number | null>(null);

  // Persist save when playing
  useEffect(() => {
    if (screen === 'playing') {
      try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(progression));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [progression, screen]);

  const pushEvent = useCallback(
    (text: string, tone: FloatingEventNotice['tone']) => {
      const id = eventIdRef.current++;
      setEvents((prev) => [...prev.slice(-4), { id, text, tone }]);
      window.setTimeout(() => {
        setEvents((prev) => prev.filter((item) => item.id !== id));
      }, 3400);
    },
    [],
  );

  const pushComms = useCallback((msg: Omit<CommsMessage, 'id'>) => {
    const id = commsIdRef.current++;
    setCommsMessage({ ...msg, id });
    if (commsTimerRef.current) window.clearTimeout(commsTimerRef.current);
    commsTimerRef.current = window.setTimeout(() => {
      setCommsMessage((cur) => (cur?.id === id ? null : cur));
    }, 6800);
  }, []);

  const showDistrictBanner = useCallback((district: DistrictInfo) => {
    setDistrictBanner(district);
    if (districtTimerRef.current) window.clearTimeout(districtTimerRef.current);
    districtTimerRef.current = window.setTimeout(() => {
      setDistrictBanner(null);
    }, 3600);
  }, []);

  const awardProgress = useCallback(
    (moneyDelta: number, xpDelta: number, spDelta = 0, propDelta = 0, enemyDelta = 0) => {
      let leveledUp = false;
      setProgression((prev) => {
        let level = prev.level;
        let xp = prev.xp + xpDelta;
        let xpToNext = prev.xpToNext;
        let skillPoints = prev.skillPoints + spDelta;

        while (xp >= xpToNext) {
          xp -= xpToNext;
          level += 1;
          skillPoints += 1;
          xpToNext = Math.round(xpToNext * 1.32);
          leveledUp = true;
        }

        const next: PlayerProgression = {
          ...prev,
          level,
          xp,
          xpToNext,
          skillPoints,
          money: prev.money + moneyDelta,
          totalDestroyedProps: prev.totalDestroyedProps + propDelta,
          totalEnemiesDefeated: prev.totalEnemiesDefeated + enemyDelta,
        };
        engineRef.current?.syncProgression(next, false);
        return next;
      });

      if (leveledUp) {
        soundEngine.playUnlock();
        pushEvent(
          touchModeRef.current
            ? 'LEVEL UP! +1 Skill Point — Tap Skills'
            : 'LEVEL UP! +1 Skill Point — Press [K]',
          'skill',
        );
      }
    },
    [pushEvent],
  );

  // Mount Three.js GameEngine once
  useEffect(() => {
    if (!mountRef.current) return;

    const engine = new GameEngine(mountRef.current, progressionRef.current, {
      onHudUpdate: (snap) => setHud(snap),
      onGainRewards: (money, xp, propDelta = 0, enemyDelta = 0) => {
        awardProgress(money, xp, 0, propDelta, enemyDelta);
        if (money >= 40) {
          pushEvent(`+$${money}  +${xp} XP`, 'cash');
        }
      },
      onQuestComplete: (quest) => {
        setProgression((prev) => {
          const nextMain =
            quest.category === 'main' && quest.chapterNumber
              ? Math.max(prev.completedMainChapters, quest.chapterNumber)
              : prev.completedMainChapters;
          const completedQuestIds = prev.completedQuestIds.includes(quest.id)
            ? prev.completedQuestIds
            : [...prev.completedQuestIds, quest.id];

          let level = prev.level;
          let xp = prev.xp + quest.rewardXp;
          let xpToNext = prev.xpToNext;
          let skillPoints = prev.skillPoints + quest.rewardSkillPoints;
          while (xp >= xpToNext) {
            xp -= xpToNext;
            level += 1;
            skillPoints += 1;
            xpToNext = Math.round(xpToNext * 1.32);
          }

          const next: PlayerProgression = {
            ...prev,
            level,
            xp,
            xpToNext,
            skillPoints,
            money: prev.money + quest.rewardMoney,
            completedMainChapters: nextMain,
            completedQuestIds,
          };
          engineRef.current?.syncProgression(next, false);
          return next;
        });

        pushEvent(
          `${quest.title} Complete! +$${quest.rewardMoney} · +${quest.rewardSkillPoints} SP`,
          'mission',
        );

        const giver = NPCS.find((n) => n.id === quest.giverNpcId);
        if (giver) {
          soundEngine.playCommsChirp();
          pushComms({
            speaker: giver.name,
            role: giver.role,
            text: quest.npcCompleteDialogue,
            accent: giver.accentColor,
          });
        }
      },
      onInteractNpc: (npcId) => {
        const completedTalk = engineRef.current?.completeNpcTalkObjective(npcId) ?? false;
        setJustCompletedTalkStep(completedTalk);
        setActiveNpcId(npcId);
        setActiveModal('npc');
      },
      onDistrictChange: (district) => {
        showDistrictBanner(district);
        setProgression((prev) => {
          if (prev.visitedDistricts.includes(district.id)) return prev;
          return { ...prev, visitedDistricts: [...prev.visitedDistricts, district.id] };
        });
      },
      onComms: (msg) => pushComms(msg),
      onEvent: (text, tone) => pushEvent(text, tone),
      onToggleModal: (modal) => {
        setActiveModal((cur) => (cur === modal ? 'none' : modal));
      },
    });

    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, [awardProgress, pushComms, pushEvent, showDistrictBanner]);

  // Pause simulation whenever Title, Creator, Story Intro, or any RPG modal is open
  useEffect(() => {
    const shouldPause = screen !== 'playing' || activeModal !== 'none';
    engineRef.current?.setPaused(shouldPause);
  }, [screen, activeModal]);

  // Keep golden 3D story beacon & radar guided to the next Main Story NPC whenever between quests
  const nextMainChapter = getNextMainChapter(progression);
  const nextMainNpc = nextMainChapter
    ? NPCS.find((n) => n.id === nextMainChapter.giverNpcId) ?? null
    : null;

  useEffect(() => {
    engineRef.current?.setStoryGuideTarget(nextMainNpc ? nextMainNpc.position : null);
  }, [nextMainNpc, screen]);

  // Close open modals with Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && activeModal !== 'none') {
        setActiveModal('none');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeModal]);

  const lockPointerIfDesktop = () => {
    if (!touchMode) {
      engineRef.current?.requestPointerLock();
    }
  };

  // ================= UI ACTION HANDLERS =================

  const handleContinueGame = () => {
    soundEngine.unlock();
    setScreen('playing');
    engineRef.current?.syncProgression(progression, true);
    lockPointerIfDesktop();
    if (progression.completedMainChapters === 0 && !hud.activeQuest) {
      soundEngine.playCommsChirp();
      pushComms({
        speaker: 'Marcus Bell',
        role: 'Bell’s Corner Market · Old Brick Quarter',
        text: touchMode
          ? 'Hey! Vektor thugs are outside my corner market right down the street—follow the gold marker and tap Talk to Marcus!'
          : 'Hey! Vektor thugs are outside my corner market right down the street—follow the gold marker and press [T] to talk to me!',
        accent: '#f59e0b',
      });
    }
  };

  const handleOpenCreator = () => {
    soundEngine.unlock();
    setScreen('creator');
  };

  const handleCreatorPreview = (profile: HeroProfile) => {
    const previewProg = createFreshProgression(profile);
    engineRef.current?.syncProgression(previewProg, true);
  };

  const handleConfirmNewHero = (profile: HeroProfile) => {
    const fresh = createFreshProgression(profile);
    setProgression(fresh);
    setHasSavedHero(true);
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(fresh));
    } catch {
      // Ignore storage errors
    }
    engineRef.current?.syncProgression(fresh, true);
    engineRef.current?.resetHeroPositionForNewGame();
    // Play the 3-scene RPG Story Prologue before stepping into Old Brick Quarter
    setScreen('intro');
  };

  const handleFinishIntro = () => {
    soundEngine.unlock();
    setScreen('playing');
    lockPointerIfDesktop();
    soundEngine.playCommsChirp();
    pushComms({
      speaker: 'Marcus Bell',
      role: 'Owner, Bell’s Corner Market',
      text: touchMode
        ? `${progression.heroProfile.name}! Over here by Bell’s Market! Walk straight ahead to the gold marker and tap Talk!`
        : `${progression.heroProfile.name}! Over here outside Bell’s Market! Walk straight ahead to the gold marker and press [T] to talk!`,
      accent: '#f59e0b',
    });
    pushEvent(
      touchMode
        ? 'Prologue Active · Speak with Marcus Bell ahead'
        : 'Prologue Active · Walk ahead & press [T] to talk to Marcus Bell',
      'mission',
    );
  };

  const handleUpgradeSkill = (skillId: SkillId) => {
    const node = SKILL_TREE.find((n) => n.id === skillId);
    if (!node) return;
    setProgression((prev) => {
      const curRank = prev.skillRanks[skillId] ?? 0;
      if (curRank >= node.maxRank) return prev;
      if (prev.skillPoints < node.costPerRank) return prev;
      const prereqsOk = node.requires.every(
        (req) => (prev.skillRanks[req.id] ?? 0) >= req.minRank,
      );
      if (!prereqsOk) return prev;

      const next: PlayerProgression = {
        ...prev,
        skillPoints: prev.skillPoints - node.costPerRank,
        skillRanks: {
          ...prev.skillRanks,
          [skillId]: curRank + 1,
        },
      };
      soundEngine.playUnlock();
      engineRef.current?.syncProgression(next, true);
      pushEvent(`Evolved ${node.name} (Rank ${curRank + 1})!`, 'skill');
      return next;
    });
  };

  const handleBuyOrEquipCosmetic = (item: CosmeticItem) => {
    setProgression((prev) => {
      const owned = prev.ownedCosmetics.includes(item.id);
      if (!owned && prev.money < item.price) return prev;

      const next: PlayerProgression = {
        ...prev,
        money: owned ? prev.money : prev.money - item.price,
        ownedCosmetics: owned ? prev.ownedCosmetics : [...prev.ownedCosmetics, item.id],
        equippedCosmetics: {
          ...prev.equippedCosmetics,
          [item.slot]: item.id,
        },
      };
      soundEngine.playPickup();
      engineRef.current?.syncProgression(next, true);
      pushEvent(owned ? `Equipped ${item.name}` : `Purchased & Equipped ${item.name}`, 'cash');
      return next;
    });
  };

  const handleStartQuest = (quest: QuestDefinition) => {
    setActiveModal('none');
    engineRef.current?.startQuest(quest, 0);
    lockPointerIfDesktop();
    pushEvent(`Quest Active: ${quest.title}`, 'mission');
  };

  const handleToggleMute = () => {
    soundEngine.muted = !soundEngine.muted;
    setMuted(soundEngine.muted);
  };

  const activeNpcDef = activeNpcId ? NPCS.find((n) => n.id === activeNpcId) ?? null : null;
  const flightUnlocked = (progression.skillRanks.str_flight ?? 0) >= 2;
  const storyLead: StoryLeadInfo | null =
    nextMainChapter && nextMainNpc
      ? {
          eyebrow:
            nextMainChapter.chapterNumber === 1
              ? 'Prologue · Main Story'
              : `Next Story · Ch. ${nextMainChapter.chapterNumber}`,
          title: nextMainChapter.title,
          npcName: nextMainNpc.name,
          districtName: DISTRICTS[nextMainNpc.district].name,
          distance: Math.round(
            Math.hypot(
              nextMainNpc.position.x - hud.playerPos.x,
              nextMainNpc.position.z - hud.playerPos.z,
            ),
          ),
        }
      : null;

  return (
    <div className="relative h-[100dvh] w-[100dvw] overflow-hidden bg-[#6cb8eb]">
      {/* Live 3D New Meridian WebGL Canvas */}
      <div ref={mountRef} className="touch-control h-full w-full" />

      {/* Main Title Screen */}
      {screen === 'title' && (
        <TitleOverlay
          hasSavedHero={hasSavedHero}
          savedProgression={progression}
          touchMode={touchMode}
          onContinue={handleContinueGame}
          onNewGame={handleOpenCreator}
        />
      )}

      {/* Live 3D Hero Creator */}
      {screen === 'creator' && (
        <HeroCreatorModal
          initialProfile={DEFAULT_HERO_PROFILE}
          onPreviewChange={handleCreatorPreview}
          onConfirmNewHero={handleConfirmNewHero}
          onBack={() => {
            engineRef.current?.syncProgression(progression, true);
            setScreen('title');
          }}
        />
      )}

      {/* 3-Scene RPG Story Prologue */}
      {screen === 'intro' && (
        <StoryIntroModal
          profile={progression.heroProfile}
          touchMode={touchMode}
          onComplete={handleFinishIntro}
        />
      )}

      {/* Active Gameplay HUD */}
      {screen === 'playing' && (
        <GameHUD
          hud={hud}
          progression={progression}
          storyLead={storyLead}
          events={events}
          commsMessage={commsMessage}
          districtBanner={districtBanner}
          muted={muted}
          touchMode={touchMode}
          onToggleMute={handleToggleMute}
          onToggleTouchMode={() => setTouchMode((t) => !t)}
          onOpenSkills={() => setActiveModal('skills')}
          onOpenShop={() => setActiveModal('shop')}
          onOpenMissions={() => setActiveModal('missions')}
          onTalkToNearbyNpc={() => {
            if (!hud.nearbyNpc) return;
            const completedTalk =
              engineRef.current?.completeNpcTalkObjective(hud.nearbyNpc.npcId) ?? false;
            setJustCompletedTalkStep(completedTalk);
            setActiveNpcId(hud.nearbyNpc.npcId);
            setActiveModal('npc');
          }}
          onTriggerAbility={(slot) => engineRef.current?.triggerAbilityFromHud(slot)}
          onRespawn={() => {
            engineRef.current?.respawnPlayer();
            lockPointerIfDesktop();
          }}
          onRequestPointerLock={() => engineRef.current?.requestPointerLock()}
        />
      )}

      {/* Android / Mobile Multi-Touch Virtual Gamepad */}
      {screen === 'playing' && activeModal === 'none' && touchMode && !hud.gameOver && (
        <TouchControls
          hud={hud}
          flightUnlocked={flightUnlocked}
          onMove={(x, y) => engineRef.current?.setVirtualMove(x, y)}
          onJumpChange={(held) => engineRef.current?.setVirtualJump(held)}
          onDescendChange={(held) => engineRef.current?.setVirtualDescend(held)}
          onAttackHoldChange={(held) => engineRef.current?.setVirtualAttackHold(held)}
          onTriggerAbility={(slot) => engineRef.current?.triggerAbilityFromHud(slot)}
          onToggleFlight={() => engineRef.current?.toggleFlightFromHud()}
        />
      )}

      {/* Interactive SVG Skill Web Modal */}
      {screen === 'playing' && activeModal === 'skills' && (
        <SkillTreeModal
          progression={progression}
          onUpgradeSkill={handleUpgradeSkill}
          onClose={() => {
            setActiveModal('none');
            lockPointerIfDesktop();
          }}
        />
      )}

      {/* Cosmetic Armory Modal */}
      {screen === 'playing' && activeModal === 'shop' && (
        <CosmeticShopModal
          progression={progression}
          onBuyOrEquip={handleBuyOrEquipCosmetic}
          onClose={() => {
            setActiveModal('none');
            lockPointerIfDesktop();
          }}
        />
      )}

      {/* Progressive Story Journal Modal */}
      {screen === 'playing' && activeModal === 'missions' && (
        <MissionsModal
          progression={progression}
          activeQuest={hud.activeQuest}
          onStartQuest={handleStartQuest}
          onClose={() => {
            setActiveModal('none');
            lockPointerIfDesktop();
          }}
        />
      )}

      {/* Contextual Sequential NPC Dialogue Modal */}
      {screen === 'playing' && activeModal === 'npc' && activeNpcDef && (
        <NpcDialogueModal
          npc={activeNpcDef}
          progression={progression}
          activeQuest={hud.activeQuest}
          justCompletedTalkStep={justCompletedTalkStep}
          onAcceptQuest={handleStartQuest}
          onOpenSkills={() => setActiveModal('skills')}
          onClose={() => {
            setActiveModal('none');
            lockPointerIfDesktop();
          }}
        />
      )}
    </div>
  );
}
