import { PlayerProgression, QuestDefinition } from '../types/game';
import { PLACE_INDEX, placeExit, placePoint } from './places';
import { JULES_RUSH } from './phone';

/**
 * Scene 0: you are still a regular courier. Learn to move, run and fight,
 * then the Genesis accident at the lab gives you your powers.
 */
const APT_WINDOW = placePoint('apartment', 5.8, 0.4);
const APT_EXIT = placeExit(PLACE_INDEX.apartment);
const LAB_DOOR = { x: PLACE_INDEX.genesis_lab.door.x, z: PLACE_INDEX.genesis_lab.door.z };
export const THORNE_LAB_SPOT = placePoint('genesis_lab', 2, 0.4);

export const PROLOGUE_QUEST: QuestDefinition = {
  id: 'prologue',
  category: 'main',
  title: 'Prologue · Last Delivery',
  district: 'brick_quarter',
  giverNpcId: 'npc_marcus',
  unlockAfterMainChapter: 0,
  summary: 'A rush job: Bell’s Market to the Genesis Lab.',
  npcDialogue: [],
  npcCompleteDialogue: '',
  isRepeatable: false,
  recommendedLevel: 1,
  rewardMoney: 0,
  rewardXp: 0,
  rewardSkillPoints: 0,
  steps: [
    {
      id: 'pro_wake',
      title: 'Morning',
      instruction: 'Drag the left side of the screen to walk. Go to the window.',
      district: 'brick_quarter',
      waypoint: APT_WINDOW,
      objectives: [{ id: 'pro_walk', label: 'Walk to the window', targetKind: 'reach', required: 1 }],
    },
    {
      id: 'pro_jump',
      title: 'Stretch',
      instruction: 'Tap Jump. Try hopping onto the sofa or the bed.',
      district: 'brick_quarter',
      waypoint: APT_WINDOW,
      objectives: [{ id: 'pro_jumps', label: 'Jump twice', targetKind: 'jump', required: 2 }],
    },
    {
      id: 'pro_phone',
      title: 'Your phone is buzzing',
      instruction: 'Tap the Phone button at the top. Open Jules’ message and reply.',
      district: 'brick_quarter',
      waypoint: APT_WINDOW,
      phoneOnStart: { contactId: 'jules', texts: JULES_RUSH, reply: 'jules_rush' },
      objectives: [
        { id: 'pro_open', label: 'Open your phone', targetKind: 'open_phone', required: 1 },
        { id: 'pro_reply', label: 'Reply to Jules', targetKind: 'phone_reply', required: 1, contactId: 'jules' },
      ],
    },
    {
      id: 'pro_leave',
      title: 'Head out',
      instruction: 'Walk to the front door (gold ring) and tap Leave.',
      district: 'brick_quarter',
      waypoint: APT_EXIT,
      objectives: [{ id: 'pro_out', label: 'Leave the apartment', targetKind: 'leave_place', targetPlaceId: 'apartment', required: 1 }],
    },
    {
      id: 'pro_pickup',
      title: 'Pick up the parcel',
      instruction: 'Marcus is outside Bell’s Market. Tap him, then Talk.',
      district: 'brick_quarter',
      waypoint: { x: -16, z: 22 },
      objectives: [
        {
          id: 'pro_marcus',
          label: 'Talk to Marcus',
          targetKind: 'talk_npc',
          targetNpcId: 'npc_marcus',
          required: 1,
          grantItem: { id: 'genesis_parcel', name: 'Genesis parcel' },
          talkLines: [
            'There you are! Jules said you’d swing by.',
            'Here’s the parcel for the Genesis Lab. It’s… humming? Careful with it, kid.',
          ],
        },
      ],
    },
    {
      id: 'pro_run',
      title: 'You’re late — run!',
      instruction: 'Push the stick all the way to run. Tap Dash for a burst.',
      district: 'brick_quarter',
      waypoint: { x: -22, z: 8 },
      commsOnStart: {
        speaker: 'Jules',
        role: 'Swift Couriers',
        text: 'Lab closes soon! Run, and tap Dash for a burst.',
        accent: '#f59e0b',
      },
      objectives: [{ id: 'pro_reach2', label: 'Reach the plaza', targetKind: 'reach', required: 1 }],
    },
    {
      id: 'pro_mug',
      title: 'Mugging!',
      instruction: 'Two thugs are robbing a commuter. Tap Strike to punch, Dash to dodge.',
      district: 'midtown',
      waypoint: { x: -18, z: 0 },
      commsOnStart: {
        speaker: 'Commuter',
        role: 'Bystander',
        text: 'Help! They took my bag!',
        accent: '#ef4444',
      },
      objectives: [{ id: 'pro_thugs', label: 'Stop the muggers', targetKind: 'brawler', required: 2 }],
      spawnPlan: { brawlers: 2 },
    },
    {
      id: 'pro_lab',
      title: 'Genesis Lab',
      instruction: 'Walk to the lab’s front door and tap Enter.',
      district: 'midtown',
      waypoint: LAB_DOOR,
      commsOnStart: {
        speaker: 'Dr. Aris Thorne',
        role: 'Genesis Lab',
        text: 'You have my canister? Come in, slowly. It’s unstable.',
        accent: '#10b981',
      },
      objectives: [{ id: 'pro_enter', label: 'Enter the Genesis Lab', targetKind: 'enter_place', targetPlaceId: 'genesis_lab', required: 1 }],
    },
    {
      id: 'pro_give',
      title: 'Deliver the parcel',
      instruction: 'Tap Dr. Thorne, then Give the parcel.',
      district: 'midtown',
      waypoint: THORNE_LAB_SPOT,
      objectives: [
        { id: 'pro_hand', label: 'Give the parcel to Dr. Thorne', targetKind: 'give_npc', targetNpcId: 'npc_thorne', item: 'genesis_parcel', required: 1 },
      ],
    },
  ],
};

export const QUESTS: QuestDefinition[] = [
  // =========================================================================
  // MAIN STORY CAMPAIGN (6 SEQUENTIAL CHAPTERS · ~35-45 MIN CORE ARC)
  // =========================================================================
  {
    id: 'main_ch1',
    category: 'main',
    chapterNumber: 1,
    title: 'Ch. 1 · Neighborhood Watch',
    district: 'brick_quarter',
    giverNpcId: 'npc_marcus',
    unlockAfterMainChapter: 0,
    summary:
      'Vektor Syndicate thugs are shaking down Marcus Bell’s corner market in Old Brick Quarter.',
    npcDialogue: [
      'Hey! Thank goodness—are you the meta-human everyone saw at the lab blast last night?',
      'Vektor Syndicate collectors just rolled up outside Bell’s Market with shock-batons! They smashed my awning and threatened my customers.',
      'Please—drive those street thugs off the block and smash their contraband crates before they burn my store down!',
    ],
    heroChoices: [
      {
        label: '“Stay inside, Marcus. Nobody touches this neighborhood on my watch.”',
        tone: 'Protector',
        npcReply:
          'That’s what Old Brick Quarter needs—a real hero! Their shock-baton brawlers are right down the street.',
      },
      {
        label: '“Vektor Syndicate? Give me their location—I’ll shut their crew down fast.”',
        tone: 'Tactical',
        npcReply:
          'Straight to business—I like it. They’re staked out twenty yards south of my awning with stolen supply crates.',
      },
    ],
    npcCompleteDialogue:
      'You actually sent them packing! Wait—one of their brawlers dropped an encrypted shipping manifest stamped for Harborfront. Show it to Captain Vance across the plaza.',
    recommendedLevel: 1,
    isRepeatable: false,
    rewardMoney: 260,
    rewardXp: 80,
    rewardSkillPoints: 1,
    steps: [
      {
        id: 'ch1_step1',
        title: 'Defend Bell’s Corner Market',
        instruction: 'Repel the Vektor shock-baton brawlers shaking down the storefront.',
        district: 'brick_quarter',
        waypoint: { x: -20, z: 30 },
        commsOnStart: {
          speaker: 'Marcus Bell',
          role: 'Store Owner',
          text: 'Watch out! Their shock-baton brawlers charge straight in—chain Strike combos and Dash to dodge!',
          accent: '#f59e0b',
        },
        objectives: [
          { id: 'c1_brawlers', label: 'Defeat Vektor Brawlers', targetKind: 'brawler', required: 4 },
        ],
        spawnPlan: { brawlers: 4, crates: 3 },
      },
      {
        id: 'ch1_step2',
        title: 'Shatter Extortion Stash',
        instruction: 'Smash the Syndicate supply crates dropped in the street to recover their manifest.',
        district: 'brick_quarter',
        waypoint: { x: -12, z: 34 },
        commsOnStart: {
          speaker: 'Capt. Elena Vance',
          role: 'Metro Defense',
          text: 'I just picked up your combat signature on scanner! Clear the guards and smash their marked supply crates so we can trace who funded this raid.',
          accent: '#38bdf8',
        },
        objectives: [
          { id: 'c1_crates', label: 'Smash Syndicate Crates', targetKind: 'crate', required: 4 },
        ],
        spawnPlan: { brawlers: 2, crates: 5 },
      },
      {
        id: 'ch1_step3',
        title: 'Report to Captain Vance',
        instruction: 'Meet Capt. Elena Vance in Old Brick Quarter plaza with the manifest.',
        district: 'brick_quarter',
        waypoint: { x: -24, z: 10 },
        objectives: [
          {
            id: 'c1_talk',
            label: 'Speak with Capt. Elena Vance',
            targetKind: 'talk_npc',
            required: 1,
            targetNpcId: 'npc_vance',
          },
        ],
      },
    ],
  },

  {
    id: 'main_ch2',
    category: 'main',
    chapterNumber: 2,
    title: 'Ch. 2 · Cold Trail at the Docks',
    district: 'harborfront',
    giverNpcId: 'npc_vance',
    unlockAfterMainChapter: 1,
    summary:
      'Trace the stolen Genesis canisters to Harborfront Boardwalk and confront Enforcer Captain Sledge.',
    npcDialogue: [
      'Good work saving Bell’s Market. That manifest links straight to Vektor’s smuggling ring down on Harborfront Boardwalk.',
      'Dockmaster Rosa spotted armed Shield Enforcers stacking military barricades by the pier cranes. Their squad leader—a brute called Captain Sledge—is guarding the shipment.',
      'Head south to the Boardwalk, tear through their barricade, and take Sledge down.',
    ],
    heroChoices: [
      {
        label: '“I’ll protect the dockworkers and bring Captain Sledge in alive.”',
        tone: 'Protector',
        npcReply:
          'Appreciate the restraint. Watch his hydraulic hammer—when the red impact ring appears, dash out before it drops.',
      },
      {
        label: '“Shields or hammers, I’m breaking right through their pier blockade.”',
        tone: 'Direct',
        npcReply:
          'Confident—I like that. Flank behind the Shield Enforcers or shatter their shields with Seismic Slam.',
      },
    ],
    npcCompleteDialogue:
      'Captain Sledge is in custody! His comm-rig was pinging a rooftop relay network in Midtown. Dr. Aris Thorne wants to see you right away.',
    recommendedLevel: 4,
    isRepeatable: false,
    rewardMoney: 420,
    rewardXp: 220,
    rewardSkillPoints: 1,
    steps: [
      {
        id: 'ch2_step1',
        title: 'Breach the Boardwalk Barricade',
        instruction: 'Shatter the concrete blockades and defeat the dockside security squad.',
        district: 'harborfront',
        waypoint: { x: 10, z: 54 },
        commsOnStart: {
          speaker: 'Capt. Elena Vance',
          role: 'Metro Defense',
          text: 'Enforcers carry frontal shields—break them with Seismic Slam [Q] or flank behind them!',
          accent: '#38bdf8',
        },
        objectives: [
          { id: 'c2_barriers', label: 'Shatter Concrete Barriers', targetKind: 'barrier', required: 4 },
          { id: 'c2_enforcers', label: 'Defeat Shield Enforcers', targetKind: 'enforcer', required: 3 },
          { id: 'c2_brawlers', label: 'Defeat Dock Brawlers', targetKind: 'brawler', required: 2 },
        ],
        spawnPlan: { enforcers: 3, brawlers: 3, barriers: 5, crates: 3 },
      },
      {
        id: 'ch2_step2',
        title: 'Confront Captain Sledge',
        instruction: 'Defeat Vektor Mini-Boss Captain Sledge on Harborfront Pier! Watch his red shockwave telegraphs.',
        district: 'harborfront',
        waypoint: { x: 24, z: 58 },
        commsOnStart: {
          speaker: 'Captain Sledge',
          role: 'Vektor Lieutenant',
          text: 'So you’re the lab-rat playing hero! Let’s see how your bones hold up to a hydraulic seismic hammer!',
          accent: '#ef4444',
        },
        objectives: [
          { id: 'c2_boss', label: 'Defeat Captain Sledge', targetKind: 'boss_sledge', required: 1 },
        ],
        spawnPlan: { boss: 'boss_sledge', brawlers: 2, crates: 2 },
      },
    ],
  },

  {
    id: 'main_ch3',
    category: 'main',
    chapterNumber: 3,
    title: 'Ch. 3 · Signal in the Noise',
    district: 'midtown',
    giverNpcId: 'npc_thorne',
    unlockAfterMainChapter: 2,
    summary:
      'Dr. Aris Thorne discovered Vektor meta-dampening relays bolted across Midtown Plaza & rooftops.',
    npcDialogue: [
      'Thank you for coming. We met at the worst possible moment. The Genesis energy in your cells came from my canister, and Vektor wants it back.',
      'Vektor’s director, Victor Voss, is installing jammer relay towers across Midtown—and he just deployed high-altitude Aerial Scout Drones alongside Holo-Snipers.',
      'Grounded punches can’t reach hovering drones! Invest Skill Points in Solar Flare (ranged) or Skybound Flight in your Evolution Web before you storm the plaza.',
    ],
    heroChoices: [
      {
        label: '“So you created Genesis. Help me control it and I’ll tear down Voss’s grid.”',
        tone: 'Inquisitive',
        npcReply:
          'I built Genesis to heal, never to weaponize. Use your Evolution Web to unlock ranged Solar Flare or Flight—then bring those relays down!',
      },
      {
        label: '“Snipers and drones won’t stop me. Mark the relay towers on my radar.”',
        tone: 'Bold',
        npcReply:
          'Uploading coordinates now. Remember: aim upward with Solar Flare or fly up to engage airborne drones!',
      },
    ],
    requiresAntiAirTip: true,
    npcCompleteDialogue:
      'The Midtown jammer grid just collapsed! Better yet, I traced Voss’s main power feed straight east into the Industrial Rail Yard.',
    recommendedLevel: 8,
    isRepeatable: false,
    rewardMoney: 580,
    rewardXp: 420,
    rewardSkillPoints: 1,
    steps: [
      {
        id: 'ch3_step1',
        title: 'Eliminate Midtown Snipers & Relays',
        instruction: 'Demolish the jammer relay towers and clear out Vektor Holo-Snipers in Midtown Core.',
        district: 'midtown',
        waypoint: { x: -34, z: -26 },
        commsOnStart: {
          speaker: 'Dr. Aris Thorne',
          role: 'Genesis Bio-Lab',
          text: 'When a red sniper laser locks onto you, dash [Shift], blink [C], or break line-of-sight immediately!',
          accent: '#10b981',
        },
        objectives: [
          { id: 'c3_relays', label: 'Demolish Relay Towers', targetKind: 'relay', required: 4 },
          { id: 'c3_snipers', label: 'Neutralize Holo-Snipers', targetKind: 'sniper', required: 3 },
        ],
        spawnPlan: { relays: 4, snipers: 4, drones: 3, barriers: 3 },
      },
      {
        id: 'ch3_step2',
        title: 'Clear the Counter-Ambush',
        instruction: 'A Vektor Siege Mech dropped into Midtown Plaza—dismantle it to secure the district.',
        district: 'midtown',
        waypoint: { x: -16, z: -14 },
        commsOnStart: {
          speaker: 'Dr. Aris Thorne',
          role: 'Genesis Bio-Lab',
          text: 'Heavy thermal spike in the plaza! Voss just air-dropped an automated Siege Mech!',
          accent: '#ef4444',
        },
        objectives: [
          { id: 'c3_mech', label: 'Destroy Siege Mech', targetKind: 'mech', required: 1 },
          { id: 'c3_escort', label: 'Clear Escort Squad', targetKind: 'enforcer', required: 2 },
        ],
        spawnPlan: { mechs: 1, enforcers: 2, drones: 2 },
      },
    ],
  },

  {
    id: 'main_ch4',
    category: 'main',
    chapterNumber: 4,
    title: 'Ch. 4 · The Iron Warden',
    district: 'rail_yard',
    giverNpcId: 'npc_dev',
    unlockAfterMainChapter: 3,
    summary:
      'Infiltrate the Industrial Rail Yard and defeat Warden Krell—a 2-phase armored boss protected by destructible shield pylons.',
    npcDialogue: [
      'You’re the hero from Midtown? Good—Vektor locked down the entire Industrial Rail Yard and hooked our transit substation into an armored exo-suit.',
      'They call him Warden Krell. His kinetic armor pulls an invulnerable shield straight from portable power pylons.',
      'Smash his glowing blue shield pylons whenever his barrier comes up, then hit him with everything you’ve evolved!',
    ],
    heroChoices: [
      {
        label: '“Get the rail crew to safety—I’ll overload Krell’s pylons myself.”',
        tone: 'Protector',
        npcReply:
          'Workers are already behind the blast doors. Break all three glowing blue pylons and Krell’s Aegis shield drops cold!',
      },
      {
        label: '“Portable pylons are a weak point. I’ll shatter his armor in minutes.”',
        tone: 'Tactical',
        npcReply:
          'Exactly how an engineer thinks! Smash the pylons first, then punish him while his shield reboots.',
      },
    ],
    npcCompleteDialogue:
      'Transit power is stabilizing! Wait—Capt. Vance is screaming over emergency bands. Vektor just launched an all-out assault on Meridian Green!',
    recommendedLevel: 12,
    isRepeatable: false,
    rewardMoney: 760,
    rewardXp: 700,
    rewardSkillPoints: 1,
    steps: [
      {
        id: 'ch4_step1',
        title: 'Storm the Rail Yard Gate',
        instruction: 'Clear Vektor guards and smash the rail barricades leading to the depot.',
        district: 'rail_yard',
        waypoint: { x: 56, z: -10 },
        objectives: [
          { id: 'c4_enforcers', label: 'Defeat Rail Yard Enforcers', targetKind: 'enforcer', required: 3 },
          { id: 'c4_snipers', label: 'Eliminate Overpass Snipers', targetKind: 'sniper', required: 2 },
          { id: 'c4_barriers', label: 'Smash Gate Barricades', targetKind: 'barrier', required: 3 },
        ],
        spawnPlan: { enforcers: 3, snipers: 2, brawlers: 2, barriers: 4, crates: 3 },
      },
      {
        id: 'ch4_step2',
        title: 'Boss Fight · Warden Krell',
        instruction: 'Shatter the glowing Shield Pylons to drop Krell’s barrier, then defeat him across 2 phases!',
        district: 'rail_yard',
        waypoint: { x: 66, z: -22 },
        commsOnStart: {
          speaker: 'Warden Krell',
          role: 'Vektor Heavy Commander',
          text: 'Power pylons online! You can throw lightning and fire all day—my Aegis cage will hold!',
          accent: '#ef4444',
        },
        objectives: [
          { id: 'c4_boss', label: 'Defeat Warden Krell', targetKind: 'boss_krell', required: 1 },
        ],
        spawnPlan: { boss: 'boss_krell', pylons: 3, drones: 3 },
      },
    ],
  },

  {
    id: 'main_ch5',
    category: 'main',
    chapterNumber: 5,
    title: 'Ch. 5 · Siege on Meridian Green',
    district: 'meridian_green',
    giverNpcId: 'npc_vance',
    unlockAfterMainChapter: 4,
    summary:
      'Vektor unleashed a massive strike force in Meridian Green to seize Dr. Thorne’s mobile lab and scatter civilians.',
    npcDialogue: [
      'Code Red! While we hit the Rail Yard, Director Voss sent his entire strike battalion into Meridian Green.',
      'Civilians are trapped near the reflecting pond and fountain rotunda. If you unlocked Primal Mending [R], you can even heal folks nearby while fighting!',
      'Break their siege in the park so we can corner Voss at Midtown Spire!',
    ],
    heroChoices: [
      {
        label: '“On my way! Hold the perimeter while I evacuate the fountain plaza.”',
        tone: 'Protector',
        npcReply:
          'Metro units are clearing the south bridge. Watch the sky—assault drones and twin Siege Mechs are dropping in!',
      },
      {
        label: '“Voss wants a distraction. I’ll crush his battalion and come straight for him.”',
        tone: 'Relentless',
        npcReply:
          'Give them everything you’ve got! Once the park is secure, Dr. Thorne will lock onto Voss’s exact position.',
      },
    ],
    npcCompleteDialogue:
      'The park is safe! Dr. Thorne just pinpointed Director Voss himself—he’s suiting up in an Apex Prime exo-rig at Financial Spire Plaza. This ends tonight.',
    recommendedLevel: 16,
    isRepeatable: false,
    rewardMoney: 920,
    rewardXp: 1000,
    rewardSkillPoints: 1,
    steps: [
      {
        id: 'ch5_step1',
        title: 'Clear the Fountain Rotunda',
        instruction: 'Destroy the Vektor vanguard swarming Meridian Green.',
        district: 'meridian_green',
        waypoint: { x: 0, z: -56 },
        commsOnStart: {
          speaker: 'Capt. Elena Vance',
          role: 'Metro Defense',
          text: 'Civilians are evacuating the lawn—keep the brawlers and drones off the fountain plaza!',
          accent: '#38bdf8',
        },
        objectives: [
          { id: 'c5_drones', label: 'Destroy Assault Drones', targetKind: 'drone', required: 5 },
          { id: 'c5_brawlers', label: 'Defeat Strike Brawlers', targetKind: 'brawler', required: 4 },
          { id: 'c5_relays', label: 'Topple Park Jammers', targetKind: 'relay', required: 2 },
        ],
        spawnPlan: { drones: 5, brawlers: 4, snipers: 2, relays: 2, barriers: 3 },
      },
      {
        id: 'ch5_step2',
        title: 'Dismantle the Heavy Drop',
        instruction: 'Destroy the twin Siege Mechs securing Voss’s extraction lane.',
        district: 'meridian_green',
        waypoint: { x: 14, z: -60 },
        commsOnStart: {
          speaker: 'Dr. Aris Thorne',
          role: 'Genesis Bio-Lab',
          text: 'Twin Siege Mechs incoming! Use your evolved Archetype capstones and Synergies to tear them apart!',
          accent: '#10b981',
        },
        objectives: [
          { id: 'c5_mechs', label: 'Destroy Siege Mechs', targetKind: 'mech', required: 2 },
        ],
        spawnPlan: { mechs: 2, enforcers: 2, drones: 3 },
      },
    ],
  },

  {
    id: 'main_ch6',
    category: 'main',
    chapterNumber: 6,
    title: 'Ch. 6 · Apex Protocol (Finale)',
    district: 'midtown',
    giverNpcId: 'npc_thorne',
    unlockAfterMainChapter: 5,
    summary:
      'Confront Director Victor Voss ("Apex Prime") in a 3-phase boss battle for the future of New Meridian.',
    npcDialogue: [
      'This is it. Director Voss injected himself with a volatile Genesis overdrive core and armored himself as Apex Prime.',
      'He’s waiting in the heart of Midtown Financial Core. Expect three escalating phases—shield pylons, sweeping solar beams, and massive shockwave slams.',
      'New Meridian is counting on you. Finish Vektor Syndicate once and for all!',
    ],
    heroChoices: [
      {
        label: '“New Meridian is my home. I’m ending Voss’s regime right now.”',
        tone: 'Heroic',
        npcReply:
          'Every district from Old Brick Quarter to the Harbor is watching. Go show Voss what true Genesis power looks like!',
      },
      {
        label: '“Three phases, pylons, solar beams—I’m ready for all of it.”',
        tone: 'Focused',
        npcReply:
          'Your telemetry is peaking at Apex level. Stay agile, shatter his pylons, and bring Victor Voss down!',
      },
    ],
    npcCompleteDialogue:
      'You did it! Director Voss is defeated and the Genesis core is stabilized. New Meridian owes you everything—enjoy the city, finish any side contracts, and master every branch of your powers!',
    recommendedLevel: 20,
    isRepeatable: false,
    rewardMoney: 1600,
    rewardXp: 1500,
    rewardSkillPoints: 2,
    steps: [
      {
        id: 'ch6_step1',
        title: 'Final Boss · Director Voss (Apex Prime)',
        instruction: 'Defeat Director Voss across 3 escalating phases! Shatter his shield pylons and dodge red danger zones.',
        district: 'midtown',
        waypoint: { x: 0, z: 0 },
        commsOnStart: {
          speaker: 'Director Voss · Apex Prime',
          role: 'Vektor Founder',
          text: 'You think an accident makes you a god? I ENGINEERED Genesis! Come show New Meridian which of us is truly Apex!',
          accent: '#ef4444',
        },
        objectives: [
          { id: 'c6_boss', label: 'Defeat Director Voss (Apex Prime)', targetKind: 'boss_voss', required: 1 },
        ],
        spawnPlan: { boss: 'boss_voss', pylons: 3, drones: 4 },
      },
    ],
  },

  // =========================================================================
  // SECONDARY SIDE STORIES (6 PROGRESSIVE DISTRICT CONTRACTS)
  // =========================================================================
  {
    id: 'side_bodega_encore',
    category: 'secondary',
    title: 'Side · Midnight Delivery Hijack',
    district: 'brick_quarter',
    giverNpcId: 'npc_marcus',
    unlockAfterMainChapter: 1,
    summary:
      'Straggler Vektor raiders stole Marcus’s neighborhood supply crates down the block.',
    npcDialogue: [
      'Hate to ask again, hero, but Vektor stragglers just hijacked my morning delivery van two corners south!',
      'Clear the raiders and smash their locked lockboxes so I can restock the shelves—keep the bounty cash!',
    ],
    npcCompleteDialogue:
      'Lifesaver as always! Here is your cash reward—go grab yourself a sharp new suit at the Armory.',
    recommendedLevel: 2,
    isRepeatable: true,
    rewardMoney: 300,
    rewardXp: 90,
    rewardSkillPoints: 0,
    steps: [
      {
        id: 's1_step1',
        title: 'Recover Stolen Supplies',
        instruction: 'Defeat the hijackers and smash the contraband lockboxes in Old Brick Quarter.',
        district: 'brick_quarter',
        waypoint: { x: -34, z: 26 },
        objectives: [
          { id: 's1_brawlers', label: 'Defeat Hijackers', targetKind: 'brawler', required: 4 },
          { id: 's1_crates', label: 'Smash Lockboxes', targetKind: 'crate', required: 4 },
        ],
        spawnPlan: { brawlers: 5, crates: 5 },
      },
    ],
  },

  {
    id: 'side_harbor_smugglers',
    category: 'secondary',
    title: 'Side · Smuggler’s Pier Sweep',
    district: 'harborfront',
    giverNpcId: 'npc_rosa',
    unlockAfterMainChapter: 1,
    summary:
      'Dockmaster Rosa spotted illegal weapons caches hidden along the eastern timber pier.',
    npcDialogue: [
      'Hey, hero! You’re the one who shook up Old Brick Quarter, right? I’m Rosa, Harborfront Dockmaster.',
      'Vektor smugglers stacked weapons crates behind roadblocks on the east pier. Smash the whole stash before their barge arrives!',
    ],
    npcCompleteDialogue:
      'Clean sweep! Harbor Authority authorized a full hazard bonus for you.',
    recommendedLevel: 7,
    isRepeatable: true,
    rewardMoney: 380,
    rewardXp: 190,
    rewardSkillPoints: 0,
    steps: [
      {
        id: 's2_step1',
        title: 'Clear East Pier Smugglers',
        instruction: 'Destroy contraband crates, barriers, and pier guards on Harborfront.',
        district: 'harborfront',
        waypoint: { x: 46, z: 54 },
        objectives: [
          { id: 's2_crates', label: 'Smash Contraband Crates', targetKind: 'crate', required: 5 },
          { id: 's2_barriers', label: 'Break Pier Barricades', targetKind: 'barrier', required: 3 },
          { id: 's2_enforcers', label: 'Defeat Pier Enforcers', targetKind: 'enforcer', required: 3 },
        ],
        spawnPlan: { enforcers: 3, brawlers: 2, crates: 6, barriers: 4 },
      },
    ],
  },

  {
    id: 'side_midtown_snipers',
    category: 'secondary',
    title: 'Side · Skyline Laser Sweep',
    district: 'midtown',
    giverNpcId: 'npc_vance',
    unlockAfterMainChapter: 2,
    summary:
      'Vektor Holo-Snipers are harassing Midtown commuters from plaza overlook zones.',
    npcDialogue: [
      'We’ve got reports of red sniper lasers sweeping Midtown avenues during rush hour.',
      'Flush out those Holo-Snipers and knock out their spotter drones before anyone gets hurt.',
    ],
    npcCompleteDialogue:
      'Midtown avenues are clear. Citizens can breathe easy again.',
    recommendedLevel: 16,
    isRepeatable: true,
    rewardMoney: 440,
    rewardXp: 370,
    rewardSkillPoints: 0,
    steps: [
      {
        id: 's3_step1',
        title: 'Neutralize Midtown Sniper Cell',
        instruction: 'Hunt down the Holo-Snipers and spotter drones in Midtown Core.',
        district: 'midtown',
        waypoint: { x: -46, z: -14 },
        objectives: [
          { id: 's3_snipers', label: 'Defeat Holo-Snipers', targetKind: 'sniper', required: 4 },
          { id: 's3_drones', label: 'Destroy Spotter Drones', targetKind: 'drone', required: 4 },
        ],
        spawnPlan: { snipers: 4, drones: 5, barriers: 2 },
      },
    ],
  },

  {
    id: 'side_railyard_power',
    category: 'secondary',
    title: 'Side · Siphon Relay Shutdown',
    district: 'rail_yard',
    giverNpcId: 'npc_dev',
    unlockAfterMainChapter: 3,
    summary:
      'Rogue Vektor siphon relays are draining the elevated rail power grid.',
    npcDialogue: [
      'Hey—my rail breakers are tripping every ten minutes! Vektor set up stealth siphon relays in the south yard.',
      'Smash all three siphon relays and clear the heavy guards watching them.',
    ],
    npcCompleteDialogue:
      'Voltage is back to 100%! Transit Authority wired your reward right over.',
    recommendedLevel: 11,
    isRepeatable: true,
    rewardMoney: 520,
    rewardXp: 270,
    rewardSkillPoints: 0,
    steps: [
      {
        id: 's4_step1',
        title: 'Destroy Power Siphons',
        instruction: 'Demolish the siphon relays and their armored escort in Industrial Rail Yard.',
        district: 'rail_yard',
        waypoint: { x: 58, z: 22 },
        objectives: [
          { id: 's4_relays', label: 'Demolish Siphon Relays', targetKind: 'relay', required: 3 },
          { id: 's4_enforcers', label: 'Defeat Guard Enforcers', targetKind: 'enforcer', required: 4 },
        ],
        spawnPlan: { relays: 3, enforcers: 4, brawlers: 2, barriers: 3 },
      },
    ],
  },

  {
    id: 'side_park_biolab',
    category: 'secondary',
    title: 'Side · Rogue Walker Containment',
    district: 'meridian_green',
    giverNpcId: 'npc_thorne',
    unlockAfterMainChapter: 3,
    summary:
      'A hijacked Genesis prototype Siege Mech broke loose on the northern edge of Meridian Green.',
    npcDialogue: [
      'Urgent favor—one of our older defense walkers was hijacked remotely and stomped into Meridian Green.',
      'Take it down before it wrecks the reflecting pond bridge! Full research grant is yours.',
    ],
    npcCompleteDialogue:
      'Spectacular combat data! That grant money is all yours.',
    recommendedLevel: 4,
    isRepeatable: true,
    rewardMoney: 620,
    rewardXp: 130,
    rewardSkillPoints: 0,
    steps: [
      {
        id: 's5_step1',
        title: 'Stop the Rogue Mech',
        instruction: 'Destroy the hijacked Siege Mech and its support drones in Meridian Green.',
        district: 'meridian_green',
        waypoint: { x: -16, z: -58 },
        objectives: [
          { id: 's5_mech', label: 'Destroy Rogue Siege Mech', targetKind: 'mech', required: 1 },
          { id: 's5_drones', label: 'Clear Escort Drones', targetKind: 'drone', required: 4 },
        ],
        spawnPlan: { mechs: 1, drones: 5, crates: 2 },
      },
    ],
  },

  {
    id: 'side_harbor_rematch',
    category: 'secondary',
    title: 'Side · Syndicate Heavy Patrol',
    district: 'harborfront',
    giverNpcId: 'npc_rosa',
    unlockAfterMainChapter: 4,
    summary:
      'High-stakes repeatable city patrol against an elite mixed Vektor battalion for cash and XP.',
    npcDialogue: [
      'Vektor’s elite heavy squad keeps probing the outer docks! Ready for a serious brawl for top bounty pay?',
    ],
    npcCompleteDialogue:
      'Nobody messes with New Meridian on your watch! Come back anytime if you want another patrol.',
    recommendedLevel: 7,
    isRepeatable: true,
    rewardMoney: 740,
    rewardXp: 190,
    rewardSkillPoints: 0,
    steps: [
      {
        id: 's6_step1',
        title: 'Elite Syndicate Sweep',
        instruction: 'Eliminate the elite mixed Syndicate strike team at the Harborfront.',
        district: 'harborfront',
        waypoint: { x: -24, z: 58 },
        objectives: [
          { id: 's6_mech', label: 'Destroy Siege Mech', targetKind: 'mech', required: 1 },
          { id: 's6_snipers', label: 'Defeat Holo-Snipers', targetKind: 'sniper', required: 3 },
          { id: 's6_enforcers', label: 'Defeat Shield Enforcers', targetKind: 'enforcer', required: 3 },
        ],
        spawnPlan: { mechs: 1, snipers: 3, enforcers: 3, drones: 3, barriers: 3 },
      },
    ],
  },
];

/** Returns the single next uncompleted Main Story chapter, if any. */
export function getNextMainChapter(prog: PlayerProgression): QuestDefinition | null {
  return (
    QUESTS.find(
      (q) =>
        q.category === 'main' &&
        q.chapterNumber === prog.completedMainChapters + 1,
    ) ?? null
  );
}

/** Returns all currently unlocked secondary quests. */
export function getUnlockedSideQuests(prog: PlayerProgression): QuestDefinition[] {
  return QUESTS.filter(
    (q) =>
      q.category === 'secondary' &&
      prog.completedMainChapters >= q.unlockAfterMainChapter,
  );
}

/**
 * Returns the SINGLE contextually relevant quest an NPC should offer right now
 * (Main story chapter takes priority over side stories — never dumping all missions!).
 */
export function getContextualQuestForNpc(
  npcId: string,
  prog: PlayerProgression,
  activeQuestId: string | null,
): QuestDefinition | null {
  if (!prog.prologueDone) return null;
  const nextMain = getNextMainChapter(prog);
  if (nextMain && nextMain.giverNpcId === npcId && activeQuestId !== nextMain.id) {
    return nextMain;
  }
  const unlockedSides = getUnlockedSideQuests(prog).filter(
    (q) => q.giverNpcId === npcId && q.id !== activeQuestId,
  );
  // Prefer an uncompleted side quest first, otherwise offer their newest repeatable side quest
  const uncompleted = unlockedSides.find((q) => !prog.completedQuestIds.includes(q.id));
  return uncompleted ?? unlockedSides[unlockedSides.length - 1] ?? null;
}
