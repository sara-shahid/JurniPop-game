// Step-by-step mission guidance, obstacle skip definitions, and Rescue Key reward rules
// Uses simple everyday English and keeps Burka Avenger's story clear across all 18 missions.

export const RESCUE_KEY_ACHIEVEMENTS = Object.freeze({
  first_clue: {
    keys: 1,
    title: "Sharp Eyes",
    label: "+1 Rescue Key (First Clue Saved)",
  },
  first_lantern: {
    keys: 1,
    title: "Lamp Light",
    label: "+1 Rescue Key (First Valley Lamp Lit)",
  },
  rescue_line_leap: {
    keys: 1,
    title: "Rope Swinger",
    label: "+1 Rescue Key (First Rope Swing)",
  },
  secret_finder: {
    keys: 1,
    title: "Hidden Path Finder",
    label: "+1 Rescue Key (3 Hidden Walls Opened)",
  },
  merchant_rescued: {
    keys: 1,
    title: "Village Helper",
    label: "+1 Rescue Key (All 3 Land Missions Done)",
  },
  shadow_walker: {
    keys: 1,
    title: "Careful Hero",
    label: "+1 Rescue Key (Finish a Mission Hurt-Free)",
  },
});

export const RESCUE_KEY_MILESTONES = Object.freeze({
  3: { keys: 1, label: "Gulzar Village Cleared (+1 Rescue Key)" },
  6: { keys: 1, label: "Whispering Kite Hills Cleared (+1 Rescue Key)" },
  9: { keys: 1, label: "Lotus Canal Cleared (+1 Rescue Key)" },
  12: { keys: 1, label: "Sunset Tidepools Cleared (+1 Rescue Key)" },
  15: { keys: 1, label: "Crystal Frost Ridge Cleared (+1 Rescue Key)" },
});

export function getRescueKeyRewardForAchievement(achId) {
  return RESCUE_KEY_ACHIEVEMENTS[achId] || null;
}

export function getRescueKeyRewardForMission(missionId) {
  return RESCUE_KEY_MILESTONES[Number(missionId)] || null;
}

const MISSION_RESET_MAP = {
  1: {
    objectiveIds: ["l1_evac_terrace", "l1_channel_log", "l1_sluice_1", "push:l1_spillway_stone"],
    itemIds: [],
    secretIds: [],
    doorIds: [],
  },
  2: {
    objectiveIds: ["l1_wildlife_cage", "trap:l1_trap_1", "trap:l1_trap_2", "trap:l1_trap_3", "guard:l1_poacher_1"],
    itemIds: ["m2_fox_cage_key"],
    secretIds: [],
    doorIds: [],
  },
  3: {
    objectiveIds: ["l1_clinic_dropoff", "guard:l1_road_guard"],
    itemIds: ["m3_insulin_pack"],
    secretIds: [],
    doorIds: [],
  },
  4: {
    objectiveIds: ["l2_upper_wedge", "l2_cart_brake", "grapple:l2_ravine_bypass"],
    itemIds: [],
    secretIds: [],
    doorIds: [],
  },
  5: {
    objectiveIds: ["l2_hiker_west", "l2_hiker_east", "l2_upwind_rally"],
    itemIds: [],
    secretIds: [],
    doorIds: [],
  },
  6: {
    objectiveIds: ["l2_yard_latch", "l2_yard_birds", "l2_witness_post", "guard:l2_logger_guard_ext"],
    itemIds: ["m6_logging_ledger"],
    secretIds: ["l2_vine_wall"],
    doorIds: ["l2_greenhouse_door"],
  },
  7: {
    objectiveIds: ["l3_stranded_ferry", "guard:l3_dock_guard", "lever:l3_sluice_lever", "lever:l3_sluice_lever_east"],
    itemIds: [],
    secretIds: [],
    doorIds: [],
  },
  8: {
    objectiveIds: [
      "l3_dye_cutoff",
      "guard:l3_dumper_1",
      "lotus:l3_lotus_1",
      "lotus:l3_lotus_2",
      "lotus:l3_lotus_3",
      "trap:l3_lagoon_trap_1",
      "trap:l3_lagoon_trap_2",
    ],
    itemIds: ["m8_dye_sample"],
    secretIds: [],
    doorIds: [],
  },
  9: {
    objectiveIds: ["l3_orchard_clear", "boar:l3_boar_north", "boar:l3_boar_south"],
    itemIds: [],
    secretIds: [],
    doorIds: [],
  },
  10: {
    objectiveIds: ["l4_reef_buoy", "l4_reef_seagate"],
    itemIds: [],
    secretIds: [],
    doorIds: [],
  },
  11: {
    objectiveIds: ["l4_cut_light_1", "l4_cut_light_2", "l4_cut_light_3", "hatchlings:m11"],
    itemIds: [],
    secretIds: [],
    doorIds: [],
  },
  12: {
    objectiveIds: ["l4_breeze_shutter", "guard:l4_smuggler_2", "grapple:l4_cove_rope"],
    itemIds: ["m12_smuggler_manifest"],
    secretIds: ["l4_indigo_mural"],
    doorIds: [],
  },
  13: {
    objectiveIds: ["l5_hearth_1", "push:l5_ice_hearth_block", "guard:l5_ice_guard"],
    itemIds: [],
    secretIds: [],
    doorIds: [],
  },
  14: {
    objectiveIds: ["l5_cornice_barrier", "valve:l5_valve_1", "frost:l5_crystal_frost_door", "push:l5_cave_prism_block"],
    itemIds: [],
    secretIds: [],
    doorIds: [],
  },
  15: {
    objectiveIds: ["l5_skylift_lever"],
    itemIds: ["m15_thermal_pack"],
    secretIds: ["l5_warm_spring_tunnel"],
    doorIds: [],
  },
  16: {
    objectiveIds: ["l6_bridge_winch", "m16_escort_safe", "guard:l6_g16_b", "grapple:l6_sky_rope_1"],
    itemIds: [],
    secretIds: [],
    doorIds: [],
  },
  17: {
    objectiveIds: ["l6_breaker_box", "l6_plaza_family", "l6_storm_drain", "l6_east_awning_warn", "push:l6_south_gear_block"],
    itemIds: [],
    secretIds: [],
    doorIds: [],
  },
  18: {
    objectiveIds: ["l6_beacon_1", "l6_beacon_2", "l6_beacon_3", "l6_summit_bell", "l6_summit_hub", "guard:l6_g18_b"],
    itemIds: [],
    secretIds: [],
    doorIds: [],
  },
};

export function getMissionObjectiveIds(missionId) {
  return MISSION_RESET_MAP[Number(missionId)] || {
    objectiveIds: [],
    itemIds: [],
    secretIds: [],
    doorIds: [],
  };
}

function asSet(val) {
  if (val instanceof Set) return val;
  if (Array.isArray(val)) return new Set(val);
  return new Set();
}

function findEntity(list, id) {
  return (list || []).find((x) => x.id === id) || null;
}

function finalizeGuidance(missionId, steps, snapshot) {
  if (!steps.length) {
    return {
      missionId,
      stepIndex: 1,
      totalSteps: 1,
      currentObjective: "Mission ready — check the area around you",
      hint1: "Follow the glowing arrow on your screen.",
      hint2: "Walk toward the yellow marker and press [E].",
      hint3: "Follow the yellow arrow to the marked spot and press [E] to finish.",
      target: null,
      rescueObstacle: {
        id: "",
        kind: "none",
        label: "",
        confirmMessage: "",
        canSkip: false,
        blockedReason: "No obstacle left to skip here.",
      },
    };
  }

  const remaining = steps.filter((s) => !s.done);
  const doneCount = steps.length - remaining.length;
  const active = remaining[0] || steps[steps.length - 1];
  const isComplete = remaining.length === 0;
  const isFinalStep = Boolean(active.isFinale) || remaining.length <= 1;
  const canSkip = !isComplete && !isFinalStep && Boolean(active.obstacleId);

  const blockedReason = isComplete
    ? "This mission is already finished."
    : isFinalStep
    ? "The last step of a mission cannot be skipped with a Rescue Key. Follow Hint 3 to finish!"
    : "This step cannot be skipped.";

  return {
    missionId,
    stepIndex: Math.min(steps.length, doneCount + 1),
    totalSteps: steps.length,
    currentObjective: active.objective,
    hint1: active.hint1,
    hint2: active.hint2,
    hint3: active.hint3,
    target: active.target || null,
    rescueObstacle: {
      id: active.obstacleId || "",
      kind: active.obstacleKind || "none",
      label: active.obstacleLabel || active.objective,
      confirmMessage: canSkip
        ? `Use 1 Rescue Key to skip "${active.obstacleLabel || active.objective}" and move to the next step?`
        : blockedReason,
      canSkip,
      blockedReason: canSkip ? "" : blockedReason,
    },
  };
}

/**
 * Resolves exact step-by-step guidance for the current active mission.
 * Accepts either a live BazaarScene or a plain state snapshot (great for tests).
 */
export function resolveMissionGuidance(sceneOrSnapshot = {}) {
  const mId = Number(sceneOrSnapshot.missionId || 1);
  const player = sceneOrSnapshot.player || { x: 0, y: 0 };
  const fanoosActive = Boolean(sceneOrSnapshot.fanoosActive);
  const completedObjectives = asSet(sceneOrSnapshot.completedObjectives);
  const collectedItems = asSet(sceneOrSnapshot.collectedMissionItems);
  const collectedClues = asSet(sceneOrSnapshot.collectedClues);
  const revealedSecrets = asSet(sceneOrSnapshot.revealedSecrets);
  const openedDoors = asSet(sceneOrSnapshot.openedDoors);

  const taskDone = (id) =>
    Boolean(findEntity(sceneOrSnapshot.taskNodeEntities, id)?.done) || completedObjectives.has(id);
  const blockDone = (id) =>
    Boolean(findEntity(sceneOrSnapshot.pushBlockEntities, id)?.placed) ||
    completedObjectives.has(`push:${id}`);
  const trapDone = (id) => {
    const st = findEntity(sceneOrSnapshot.snareTrapEntities, id);
    return Boolean(st?.disarmed) || completedObjectives.has(`trap:${id}`);
  };
  const guardDone = (id) => {
    const g = findEntity(sceneOrSnapshot.guardEntities, id);
    return Boolean(g?.resolved) || completedObjectives.has(`guard:${id}`);
  };
  const leverDone = (id) => {
    const lv = findEntity(sceneOrSnapshot.leverEntities, id);
    return Boolean(lv?.pulled) || completedObjectives.has(`lever:${id}`);
  };
  const lotusDone = (id) => {
    const lt = findEntity(sceneOrSnapshot.lotusEntities, id);
    return Boolean(lt?.bloomed) || completedObjectives.has(`lotus:${id}`);
  };
  const boarDone = (id) => {
    const b = findEntity(sceneOrSnapshot.boarEntities, id);
    return Boolean(b?.distracted) || completedObjectives.has(`boar:${id}`);
  };
  const secretDone = (id) => {
    const sw = findEntity(sceneOrSnapshot.secretWallEntities, id);
    return Boolean(sw?.opened) || revealedSecrets.has(id);
  };
  const valveDone = (id) => {
    const sv = findEntity(sceneOrSnapshot.steamValveEntities, id);
    return Boolean(sv?.opened) || completedObjectives.has(`valve:${id}`);
  };
  const frostDone = (id) => {
    const fd = findEntity(sceneOrSnapshot.frostDoorEntities, id);
    return Boolean(fd?.melted) || completedObjectives.has(`frost:${id}`);
  };
  const itemDone = (id) => {
    const it = findEntity(sceneOrSnapshot.missionItemEntities, id);
    return Boolean(it?.collected) || collectedItems.has(id);
  };

  if (mId === 1) {
    return finalizeGuidance(mId, [
      {
        done: taskDone("l1_evac_terrace"),
        obstacleId: "l1_evac_terrace",
        obstacleKind: "taskNode",
        obstacleLabel: "Warn Yard Family",
        objective: "Warn the yard family on the west path [E]",
        hint1: "Flood water is rushing down the west channel toward the houses.",
        hint2: "Go west along the market road to the glowing post near West Path and press [E].",
        hint3: "1. Walk west to the glowing post beside West Flood Path. 2. Stand near it and press [E] to warn the family.",
        target: { x: 520, y: 675, label: "Warn Yard Family [E]" },
      },
      {
        done: blockDone("l1_spillway_stone"),
        obstacleId: "l1_spillway_stone",
        obstacleKind: "pushBlock",
        obstacleLabel: "Sandbag Stone",
        objective: "Push the Sandbag Stone east onto the river mark",
        hint1: "Look north-west of the flood channel for a heavy stone beside a yellow ground mark.",
        hint2: "Stand on the left side of the Sandbag Stone and walk east to push it onto the glowing circle.",
        hint3: "1. Go up the West Flood Path to the heavy stone on the left. 2. Walk right into the stone until it snaps onto the mark.",
        target: { x: 335, y: 410, label: "Push Sandbag Stone East" },
      },
      {
        done: taskDone("l1_channel_log"),
        obstacleId: "l1_channel_log",
        obstacleKind: "taskNode",
        obstacleLabel: "Stuck Channel Log",
        objective: "Clear the stuck Channel Log [E]",
        hint1: "A fallen log is blocking the narrow flood channel just south of the water gate.",
        hint2: "Walk to the drain grate in the West Flood Path and press [E] to clear the log.",
        hint3: "1. Walk down slightly from the stone to the Stuck Channel Log in the middle of the path. 2. Press [E] to pull it clear.",
        target: { x: 520, y: 495, label: "Clear Channel Log [E]" },
      },
      {
        done: taskDone("l1_sluice_1"),
        isFinale: true,
        obstacleId: "",
        obstacleKind: "taskNode",
        obstacleLabel: "Water Gate",
        objective: "Open the Water Gate north of the path [E]",
        hint1: "All that water needs a safe way out north of the channel.",
        hint2: "Go to the top of the West Flood Path and press [E] on the Water Gate.",
        hint3: "1. Walk straight north up the flood path past where you pushed the stone. 2. Press [E] at the Water Gate to finish Mission 1.",
        target: { x: 525, y: 340, label: "Open Water Gate [E]" },
      },
    ]);
  }

  if (mId === 2) {
    return finalizeGuidance(mId, [
      {
        done: trapDone("l1_trap_1"),
        obstacleId: "l1_trap_1",
        obstacleKind: "snareTrap",
        obstacleLabel: "West Grove Metal Trap",
        objective: "Stop Metal Trap #1 in the grove [E]",
        hint1: "Trappers hid three metal traps north-east of Gulzar Square.",
        hint2: "Walk north from the square toward the trees, hold [Shift] near bushes, and press [E] on the first trap.",
        hint3: "1. Go north-east from Gulzar Square toward the bushes. 2. Stand beside the first metal trap (do not step on it) and press [E].",
        target: { x: 1170, y: 615, label: "Stop Trap #1 [E]" },
      },
      {
        done: trapDone("l1_trap_2"),
        obstacleId: "l1_trap_2",
        obstacleKind: "snareTrap",
        obstacleLabel: "Middle Grove Metal Trap",
        objective: "Stop Metal Trap #2 east of the bushes [E]",
        hint1: "There is a second metal trap along the path leading toward the Olive Grove.",
        hint2: "Move east from the first trap, watch for the metal jaws on the grass, and press [E].",
        hint3: "1. Walk east past the bushes toward Woodworker's Shop. 2. Stop next to the second metal trap and press [E].",
        target: { x: 1390, y: 540, label: "Stop Trap #2 [E]" },
      },
      {
        done: trapDone("l1_trap_3"),
        obstacleId: "l1_trap_3",
        obstacleKind: "snareTrap",
        obstacleLabel: "Olive Grove Metal Trap",
        objective: "Stop Metal Trap #3 in the Olive Grove [E]",
        hint1: "A trapper patrols the Olive Grove in the east — hide in bushes or toss a pebble [Q] to turn him.",
        hint2: "Sneak into the Olive Grove south path and press [E] on the third metal trap.",
        hint3: "1. Hide in a bush [Shift] or toss a pebble [Q] so the trapper turns away. 2. Walk up to Trap #3 and press [E].",
        target: { x: 1875, y: 680, label: "Stop Trap #3 [E]" },
      },
      {
        done: itemDone("m2_fox_cage_key"),
        obstacleId: "m2_fox_cage_key",
        obstacleKind: "missionItem",
        obstacleLabel: "Brass Cage Key",
        objective: "Pick up the Brass Cage Key in the Olive Grove",
        hint1: "The foxes are locked in a cage — look around the south side of the Olive Grove for a shiny key.",
        hint2: "While the trapper looks away, walk over the Brass Cage Key on the east grass (or press [E]).",
        hint3: "1. Watch the trapper's sight cone in the Olive Grove. 2. Grab the Brass Cage Key just east of Trap #3.",
        target: { x: 1965, y: 715, label: "Get Brass Cage Key" },
      },
      {
        done: taskDone("l1_wildlife_cage"),
        isFinale: true,
        obstacleId: "",
        obstacleKind: "taskNode",
        obstacleLabel: "Locked Fox Cage",
        objective: "Unlock the Fox Cage in the north Olive Grove [E]",
        hint1: "Now that you have the Brass Cage Key, head north through the Olive Grove.",
        hint2: "Sneak behind the trapper to the Locked Fox Cage and press [E] to free the foxes.",
        hint3: "1. Wait until the trapper walks south or distract him with [Q]. 2. Walk to the Locked Fox Cage at the north end and press [E].",
        target: { x: 1920, y: 505, label: "Free Silver Foxes [E]" },
      },
    ]);
  }

  if (mId === 3) {
    const roadGuardResolved = guardDone("l1_road_guard") || player.x <= 985 || itemDone("m3_insulin_pack");
    return finalizeGuidance(mId, [
      {
        done: roadGuardResolved,
        obstacleId: "l1_road_guard",
        obstacleKind: "guard",
        obstacleLabel: "Road Guard Asim",
        objective: "Talk to Road Guard Asim on Market Road [E]",
        hint1: "Ride the Teal Bike [E] north over the bridge to reach Market Road.",
        hint2: "Road Guard Asim is watching the busy road — stop near him and press [E] to tell him about the clinic medicine.",
        hint3: "1. Cross the river bridge north to Market Road. 2. Press [E] to talk to Road Guard Asim so he lets you pass west.",
        target: { x: 1020, y: 895, label: "Talk to Guard Asim [E]" },
      },
      {
        done: itemDone("m3_insulin_pack"),
        obstacleId: "m3_insulin_pack",
        obstacleKind: "missionItem",
        obstacleLabel: "Medicine Pack",
        objective: "Get the Medicine Pack outside Amina's Post [E]",
        hint1: "Go west along Market Road while watching out for fast moving carts.",
        hint2: "Grab the Medicine Pack waiting just south of Amina's Health & Bread Post on the west side.",
        hint3: "1. Stay on the road edge or jump [Space] over gaps between moving carts as you head west. 2. Pick up the Medicine Pack outside Amina's Post.",
        target: { x: 310, y: 775, label: "Get Medicine Pack [E]" },
      },
      {
        done: taskDone("l1_clinic_dropoff"),
        isFinale: true,
        obstacleId: "",
        obstacleKind: "taskNode",
        obstacleLabel: "Riverside Relief Post",
        objective: "Bring the Medicine Pack to Riverside Relief Post",
        hint1: "Head back east and cross the river bridge south to the Riverside Relief Post.",
        hint2: "Deliver the Medicine Pack at the glowing spot outside Riverside Relief Post.",
        hint3: "1. Ride or run east on Market Road, cross the main river bridge south, and head east. 2. Touch the glowing spot at Riverside Relief Post.",
        target: { x: 1590, y: 1445, label: "Deliver Medicine to Clinic" },
      },
    ]);
  }

  if (mId === 4) {
    return finalizeGuidance(mId, [
      {
        done: taskDone("l2_upper_wedge"),
        obstacleId: "l2_upper_wedge",
        obstacleKind: "taskNode",
        obstacleLabel: "Upper Hill Wedge",
        objective: "Lock the Upper Hill Wedge above the carts [E]",
        hint1: "Fast wood carts are rushing down the trail — you can swing high over them using the Gold Rope Ring [Q]!",
        hint2: "Cross past the switchbacks (or swing [Q] at the rope ring) and press [E] on the Upper Hill Wedge north-east.",
        hint3: "1. Walk east to the Gold Rope Ring and press [Q] to swing safely over the carts. 2. Walk up-right to the Upper Hill Wedge and press [E].",
        target: { x: 900, y: 745, label: "Lock Upper Wedge [E]" },
      },
      {
        done: taskDone("l2_cart_brake"),
        isFinale: true,
        obstacleId: "",
        obstacleKind: "taskNode",
        obstacleLabel: "Hill Catch-Brake",
        objective: "Pull the Hill Catch-Brake to stop all carts [E]",
        hint1: "Now that the upper wedge is locked, the main brake lever is just south-east on the terrace edge.",
        hint2: "Walk carefully to the Hill Catch-Brake east of the cart lane and press [E].",
        hint3: "1. Step south-east from the Upper Wedge onto Chime Terrace. 2. Press [E] at the Hill Catch-Brake to stop every runaway cart.",
        target: { x: 1070, y: 895, label: "Pull Hill Brake [E]" },
      },
    ]);
  }

  if (mId === 5) {
    return finalizeGuidance(mId, [
      {
        done: taskDone("l2_hiker_west"),
        obstacleId: "l2_hiker_west",
        obstacleKind: "taskNode",
        obstacleLabel: "Warn West Hiker",
        objective: "Warn the West Hiker away from the smoke [E]",
        hint1: "Thick smoke rises from the south grass fire — keep an eye on your fresh air bar!",
        hint2: "Go to the west edge of the terrace above the smoke and press [E] to warn the hiker.",
        hint3: "1. Stay north of the glowing embers and walk to the West Hiker post. 2. Press [E] to send them uphill into clean air.",
        target: { x: 900, y: 845, label: "Warn West Hiker [E]" },
      },
      {
        done: taskDone("l2_hiker_east"),
        obstacleId: "l2_hiker_east",
        obstacleKind: "taskNode",
        obstacleLabel: "Warn East Hiker",
        objective: "Warn the East Hiker away from the smoke [E]",
        hint1: "Another hiker is still near the eastern smoke edge — step up for air if your air bar drops.",
        hint2: "Walk across the terrace to the East Hiker post and press [E].",
        hint3: "1. Catch fresh air on the upper terrace if needed. 2. Walk east to the second hiker post and press [E].",
        target: { x: 1410, y: 825, label: "Warn East Hiker [E]" },
      },
      {
        done: taskDone("l2_upwind_rally"),
        isFinale: true,
        obstacleId: "",
        obstacleKind: "taskNode",
        obstacleLabel: "Lookout Safe Post",
        objective: "Go north to Lookout Hut and raise the Safe Flag [E]",
        hint1: "Both hikers are moving uphill! Head north up the path into clean mountain air.",
        hint2: "Walk to Lookout Safe Post in front of the hut and press [E] to raise the Safe Flag.",
        hint3: "1. Follow the path straight north from Chime Terrace to Safe Upwind Chhaumri. 2. Press [E] at the Lookout Safe Post.",
        target: { x: 1120, y: 315, label: "Raise Safe Flag [E]" },
      },
    ]);
  }

  if (mId === 6) {
    const latchOpened = taskDone("l2_yard_latch") || openedDoors.has("l2_greenhouse_door");
    const needGuardClear = !guardDone("l2_logger_guard_ext") && player.y > 750;
    const clueFound = collectedClues.has("m2c_greenhouse_keynote") || guardDone("l2_logger_guard_ext");
    return finalizeGuidance(mId, [
      {
        done: latchOpened,
        obstacleId: "l2_yard_latch",
        obstacleKind: "taskNode",
        obstacleLabel: "Side Yard Latch",
        objective: "Go east around the wall to pull the Side Yard Latch [E]",
        hint1: "The front Wood Yard gate is locked from the outside.",
        hint2: "Walk around the right-hand outside wall of the Wood Yard and press [E] on the Side Yard Latch.",
        hint3: "1. Walk east past the yard gate and turn north along the outside right wall. 2. Press [E] on the Side Yard Latch to unlock the yard gate.",
        target: { x: 2175, y: 685, label: "Open Side Latch [E]" },
      },
      ...(needGuardClear
        ? [
            {
              done: clueFound,
              obstacleId: "m2c_greenhouse_keynote",
              obstacleKind: "clue",
              obstacleLabel: "Yard Gate Note",
              objective: "Check the note west of the Wood Yard gate [E]",
              hint1: "Yard Hauler Tariq won't move unless you have proof of fake wood tags.",
              hint2: "Look just west of the Wood Yard gate along the road for a paper clue and press [E].",
              hint3: "1. Walk left from the gate to the note on the Wood Yard Road. 2. Press [E] to read it.",
              target: { x: 1700, y: 830, label: "Check Gate Note [E]" },
            },
            {
              done: guardDone("l2_logger_guard_ext"),
              obstacleId: "l2_logger_guard_ext",
              obstacleKind: "guard",
              obstacleLabel: "Yard Hauler Tariq",
              objective: "Show the note to Yard Hauler Tariq at the gate [E]",
              hint1: "Bring your proof back to the worker guarding the south yard door.",
              hint2: "Stand near Yard Hauler Tariq at the Wood Yard gate and press [E].",
              hint3: "1. Walk back to the front gate of the Wood Yard. 2. Press [E] to talk to Tariq so he steps aside.",
              target: { x: 1910, y: 795, label: "Talk to Tariq [E]" },
            },
          ]
        : []),
      {
        done: taskDone("l2_yard_birds"),
        obstacleId: "l2_yard_birds",
        obstacleKind: "taskNode",
        obstacleLabel: "Trapped Songbirds",
        objective: "Sneak inside and free the Trapped Songbirds [E]",
        hint1: "Watch out for the patrolling guard inside — hide in bushes [Shift] or toss a pebble [Q].",
        hint2: "Go to the north-east corner inside the Wood Yard and press [E] to free the Songbirds.",
        hint3: "1. Wait until the inside guard walks west (or toss a pebble [Q]). 2. Go to the bird cage in the top-right corner and press [E].",
        target: { x: 2045, y: 515, label: "Free Songbirds [E]" },
      },
      {
        done: secretDone("l2_vine_wall"),
        obstacleId: "l2_vine_wall",
        obstacleKind: "secretWall",
        obstacleLabel: "Hidden Wood Wall",
        objective: "Shine your Lamp [F] on the Hidden Wood Wall inside",
        hint1: "There is a secret back room inside the Wood Yard!",
        hint2: "Walk near the middle wall inside the yard and press [F] to turn on your Lamp so the wall opens.",
        hint3: "1. Stand in front of the cracked wood partition inside the yard. 2. Press [F] to shine your Lamp and reveal the secret room.",
        target: { x: 1860, y: 580, label: "Shine Lamp on Wall [F]" },
      },
      {
        done: itemDone("m6_logging_ledger"),
        obstacleId: "m6_logging_ledger",
        obstacleKind: "missionItem",
        obstacleLabel: "Fake Wood Book",
        objective: "Grab the Fake Wood Book behind the hidden wall [E]",
        hint1: "The proof Ranger Salma needs is sitting in the newly opened back room.",
        hint2: "Walk north behind the opened wall and pick up the Fake Wood Book [E].",
        hint3: "1. Step north into the secret back room (turn Lamp [F] off if sneaking past the guard). 2. Grab the Fake Wood Book.",
        target: { x: 1910, y: 505, label: "Get Fake Wood Book [E]" },
      },
      {
        done: taskDone("l2_witness_post"),
        isFinale: true,
        obstacleId: "",
        obstacleKind: "taskNode",
        obstacleLabel: "Ranger Salma Post",
        objective: "Bring the Fake Wood Book to Ranger Salma [E]",
        hint1: "Head back out the yard gate and go west along the road.",
        hint2: "Walk to Ranger Salma's glowing post west of the Wood Yard and press [E].",
        hint3: "1. Sneak out the south gate and walk west on Wood Yard Road. 2. Press [E] at Ranger Salma Post to hand over the book.",
        target: { x: 1565, y: 920, label: "Give Book to Salma [E]" },
      },
    ]);
  }

  if (mId === 7) {
    const winch1Done = leverDone("l3_sluice_lever");
    const winch2Done = leverDone("l3_sluice_lever_east");
    const winchesRemaining = (winch1Done ? 0 : 1) + (winch2Done ? 0 : 1);
    return finalizeGuidance(mId, [
      {
        done: taskDone("l3_stranded_ferry"),
        obstacleId: "l3_stranded_ferry",
        obstacleKind: "taskNode",
        obstacleLabel: "Ferry Tow Rope",
        objective: "Cross to Lotus Island and tie the Ferry Tow Rope [E]",
        hint1: "Burka Avenger can swim now! You can swim across the canal or ride the moving wooden ferry raft.",
        hint2: "Cross the West Canal onto Lotus Island and press [E] at the glowing Ferry Tow Rope post.",
        hint3: "1. Head south on the west bank to the wooden ferry (or swim east). 2. Step onto Lotus Island and press [E] at the Ferry Tow Rope.",
        target: { x: 1040, y: 470, label: "Tie Ferry Rope [E]" },
      },
      {
        done: winch1Done,
        isFinale: winchesRemaining === 1 && !winch1Done,
        obstacleId: winchesRemaining === 1 && !winch1Done ? "" : "l3_sluice_lever",
        obstacleKind: "lever",
        obstacleLabel: "Island Mooring Winch #1",
        objective: "Pull Island Mooring Winch #1 on north Lotus Island [E]",
        hint1: "Now that the ferry rope is tied, lock both mooring winches to fix the bridge.",
        hint2: "Walk north on Lotus Island to Mooring Winch #1 and press [E].",
        hint3: "1. Walk up to the north side of Lotus Island. 2. Stand beside Island Mooring Winch #1 and press [E].",
        target: { x: 930, y: 310, label: "Pull Winch #1 [E]" },
      },
      {
        done: winch2Done,
        isFinale: winchesRemaining === 1 && !winch2Done,
        obstacleId: winchesRemaining === 1 && !winch2Done ? "" : "l3_sluice_lever_east",
        obstacleKind: "lever",
        obstacleLabel: "Orchard Mooring Winch #2",
        objective: "Swim or ferry east and pull Orchard Mooring Winch #2 [E]",
        hint1: "The second winch is across the East Canal on the Giant Mango Orchard bank.",
        hint2: "Swim east or ride the Orchard Ferry across the water, then press [E] on Mooring Winch #2.",
        hint3: "1. Head south-east to the Orchard Ferry or swim straight across the East Canal. 2. Press [E] on Orchard Mooring Winch #2.",
        target: { x: 1760, y: 520, label: "Pull Winch #2 [E]" },
      },
    ]);
  }

  if (mId === 8) {
    const lotusList = [
      { id: "l3_lotus_1", x: 585, y: 920, label: "Night-Lotus Bud #1" },
      { id: "l3_lotus_2", x: 680, y: 920, label: "Night-Lotus Bud #2" },
      { id: "l3_lotus_3", x: 775, y: 920, label: "Night-Lotus Bud #3" },
    ];
    const lotusSteps = lotusList.map((lt) => ({
      done: lotusDone(lt.id),
      obstacleId: lt.id,
      obstacleKind: "lotus",
      obstacleLabel: lt.label,
      objective: `Shine your Lamp [F] near ${lt.label} to open it`,
      hint1: "Closed Night-Lotus buds open into safe stepping pads when your Lamp is on!",
      hint2: "Press [F] to turn on your Lamp and walk or swim close to the closed lotus bud in the canal.",
      hint3: "1. Press [F] so your golden Lamp glows. 2. Move close to each closed lotus bud across the West Canal until all 3 bloom.",
      target: { x: lt.x, y: lt.y, label: `Open ${lt.label} [F]` },
    }));

    return finalizeGuidance(mId, [
      ...lotusSteps,
      {
        done: itemDone("m8_dye_sample"),
        obstacleId: "m8_dye_sample",
        obstacleKind: "missionItem",
        obstacleLabel: "Dirty Water Sample",
        objective: "Get the Dirty Water Sample on south Lotus Island [E]",
        hint1: "Turn your Lamp [F] off so the patrolling dye guard doesn't spot you easily, and watch for traps!",
        hint2: "Sneak across the south part of Lotus Island and pick up the Dirty Water Sample [E].",
        hint3: "1. Turn Lamp [F] off and sneak past the patrol guard and traps on Lotus Island. 2. Grab the Dirty Water Sample at the south pond edge.",
        target: { x: 1175, y: 1030, label: "Get Water Sample [E]" },
      },
      {
        done: guardDone("l3_dumper_1"),
        obstacleId: "l3_dumper_1",
        obstacleKind: "guard",
        obstacleLabel: "Factory Worker Kamran",
        objective: "Show the Water Sample to Factory Worker Kamran [E]",
        hint1: "Kamran won't let you near the shutoff tap until he sees proof.",
        hint2: "Walk north to Factory Worker Kamran and press [E] to show him the Dirty Water Sample.",
        hint3: "1. Head north on Lotus Island toward the pipe tap. 2. Press [E] beside Factory Worker Kamran so he steps out of the way.",
        target: { x: 1095, y: 745, label: "Show Sample to Kamran [E]" },
      },
      {
        done: taskDone("l3_dye_cutoff"),
        isFinale: true,
        obstacleId: "",
        obstacleKind: "taskNode",
        obstacleLabel: "Pipe Cutoff Valve",
        objective: "Shut the Pipe Cutoff Valve behind Kamran [E]",
        hint1: "The purple dye tap is right behind where Kamran was standing.",
        hint2: "Walk up to the Pipe Cutoff Valve and press [E] to shut off the dye spill.",
        hint3: "1. Step just north of Kamran's post to the valve handle. 2. Press [E] to turn off the Pipe Cutoff Valve.",
        target: { x: 1100, y: 695, label: "Shut Cutoff Valve [E]" },
      },
    ]);
  }

  if (mId === 9) {
    return finalizeGuidance(mId, [
      {
        done: boarDone("l3_boar_north"),
        obstacleId: "l3_boar_north",
        obstacleKind: "boar",
        obstacleLabel: "North Grove Wild Boar",
        objective: "Lure the North Boar onto the east clover with a Pebble [Q]",
        hint1: "Do not fight the wild boars — watch their orange warning line and toss a chime pebble [Q] instead!",
        hint2: "Face the green clover east of the North Boar and press [Q] to toss a pebble onto the clover.",
        hint3: "1. Step clear if the boar paws the ground. 2. Walk near the green clover east of the North Boar and press [Q] so it walks there safely.",
        target: { x: 2210, y: 640, label: "Toss Pebble on Clover [Q]" },
      },
      {
        done: boarDone("l3_boar_south"),
        obstacleId: "l3_boar_south",
        obstacleKind: "boar",
        obstacleLabel: "Orchard Slope Wild Boar",
        objective: "Lure the South Boar onto the east clover with a Pebble [Q]",
        hint1: "One more startled boar is blocking the lower orchard trail.",
        hint2: "Stand near the green clover east of the lower boar and press [Q] to guide it off the trail.",
        hint3: "1. Move south-east toward the second green clover circle. 2. Press [Q] to toss a pebble onto the clover and guide the boar away.",
        target: { x: 2260, y: 940, label: "Toss Pebble on Clover [Q]" },
      },
      {
        done: taskDone("l3_orchard_clear"),
        isFinale: true,
        obstacleId: "",
        obstacleKind: "taskNode",
        obstacleLabel: "Orchard All-Clear Post",
        objective: "Ring the Orchard All-Clear Post [E]",
        hint1: "Both wild boars are eating safely off the trail!",
        hint2: "Walk south to the Orchard All-Clear Post above Auntie Bano's stand and press [E].",
        hint3: "1. Follow the orchard path south past the boars. 2. Press [E] at the glowing Orchard All-Clear Post.",
        target: { x: 2150, y: 1105, label: "Ring All-Clear [E]" },
      },
    ]);
  }

  if (mId === 10) {
    return finalizeGuidance(mId, [
      {
        done: taskDone("l4_reef_buoy"),
        obstacleId: "l4_reef_buoy",
        obstacleKind: "taskNode",
        obstacleLabel: "Middle Sand Reef Buoy",
        objective: "Cross at Low Tide and check the Reef Buoy [E]",
        hint1: "Watch the water in Coral Cove — wait on dry sand until it says Low Tide (Safe), then run across!",
        hint2: "During Low Tide, cross the first sandbar east to the Middle Sand Reef Buoy and press [E].",
        hint3: "1. Walk south to the beach above Coral Cove and wait for Low Tide. 2. Sprint east to the Middle Sand Path and press [E] on the Reef Buoy.",
        target: { x: 785, y: 1390, label: "Check Reef Buoy [E]" },
      },
      {
        done: taskDone("l4_reef_seagate"),
        isFinale: true,
        obstacleId: "",
        obstacleKind: "taskNode",
        obstacleLabel: "Storm Warning Light",
        objective: "Cross at Low Tide and light the Storm Warning Light [E]",
        hint1: "Wait on the dry Middle Sand Path until the next Low Tide before crossing the Outer Reef.",
        hint2: "When the water drops, go east onto the Outer Sandbar and press [E] on the Storm Warning Light.",
        hint3: "1. Wait safely beside the Reef Buoy until High Tide ends. 2. Run east across the Outer Reef at Low Tide and press [E] on the Storm Light.",
        target: { x: 1040, y: 1440, label: "Light Storm Light [E]" },
      },
    ]);
  }

  if (mId === 11) {
    const lights = [
      { id: "l4_cut_light_1", x: 910, y: 860, label: "West Pier Light" },
      { id: "l4_cut_light_2", x: 1180, y: 740, label: "Center Boardwalk Light" },
      { id: "l4_cut_light_3", x: 1445, y: 905, label: "East Dune Light" },
    ];
    const allLightsOff = lights.every((l) => taskDone(l.id));
    const turtlesDone =
      (sceneOrSnapshot.hatchlingEntities?.length
        ? sceneOrSnapshot.hatchlingEntities.every((h) => h.reachedSea)
        : false) || completedObjectives.has("hatchlings:m11");

    const lightSteps = lights.map((lt) => ({
      done: taskDone(lt.id),
      obstacleId: lt.id,
      obstacleKind: "taskNode",
      obstacleLabel: lt.label,
      objective: `Turn off the ${lt.label} [E]`,
      hint1: "Bright lights confuse the baby sea turtles so they can't find the dark ocean.",
      hint2: `Walk up to the ${lt.label} breaker box on Turtle Watch Terrace and press [E] to switch it off.`,
      hint3: `1. Go to the ${lt.label} box on the beach terrace. 2. Press [E] to turn it off.`,
      target: { x: lt.x, y: lt.y, label: `Turn Off ${lt.label} [E]` },
    }));

    return finalizeGuidance(mId, [
      ...lightSteps,
      {
        done: allLightsOff && turtlesDone,
        isFinale: true,
        obstacleId: "",
        obstacleKind: "hatchlings",
        obstacleLabel: "Guide Baby Sea Turtles",
        objective: fanoosActive
          ? "Press [F] to turn OFF your Lamp near the baby turtles!"
          : "Let the baby sea turtles walk safely to the sea",
        hint1: fanoosActive
          ? "Your own glowing Lamp is keeping the baby turtles confused!"
          : "Keep your Lamp off so the moonlight guides the baby turtles into the waves.",
        hint2: fanoosActive
          ? "Press [F] to turn your Lamp OFF, then stand back while the turtles walk south to the water."
          : "Wait near the south beach edge (with Lamp OFF) until all 3 baby sea turtles reach the sea.",
        hint3: fanoosActive
          ? "1. Press [F] to turn OFF your Lamp. 2. Watch all 3 baby turtles crawl south into the ocean!"
          : "1. Make sure all 3 beach lights and your Lamp [F] stay OFF. 2. Wait a few seconds as the baby turtles crawl into the sea.",
        target: { x: 1180, y: 1100, label: fanoosActive ? "Turn Lamp OFF [F]" : "Watch Baby Turtles Reach Sea" },
      },
    ]);
  }

  if (mId === 12) {
    return finalizeGuidance(mId, [
      {
        done: secretDone("l4_indigo_mural"),
        obstacleId: "l4_indigo_mural",
        obstacleKind: "secretWall",
        obstacleLabel: "Hidden Cove Brick Partition",
        objective: "Enter the Storehouse and shine your Lamp [F] on the Hidden Wall",
        hint1: "You can sneak through the west door OR swing down from Sunset Boardwalk on the Gold Rope Ring [Q]!",
        hint2: "Inside the Storehouse, stand by the cracked brick wall and turn ON your Lamp [F] to open it.",
        hint3: "1. Go north onto Sunset Boardwalk and press [Q] at the rope ring to drop straight into the Storehouse (or sneak in the west door). 2. Press [F] near the cracked wall inside.",
        target: { x: 2040, y: 740, label: "Open Hidden Wall [F]" },
      },
      {
        done: itemDone("m12_smuggler_manifest"),
        obstacleId: "m12_smuggler_manifest",
        obstacleKind: "missionItem",
        obstacleLabel: "Stolen Boat List",
        objective: "Pick up the Stolen Boat List behind the hidden wall [E]",
        hint1: "The list of stolen boats is hidden inside the east side of the Storehouse.",
        hint2: "Step through the opened brick wall and grab the Stolen Boat List [E].",
        hint3: "1. Walk east past the opened brick wall inside the Storehouse. 2. Pick up the Stolen Boat List.",
        target: { x: 2150, y: 865, label: "Get Stolen Boat List [E]" },
      },
      {
        done: taskDone("l4_breeze_shutter"),
        isFinale: true,
        obstacleId: "",
        obstacleKind: "taskNode",
        obstacleLabel: "Harbor Alert Shutter",
        objective: "Pull the Harbor Alert Shutter inside the east room [E]",
        hint1: "Once you have the Stolen Boat List, signal the Coast Helpers right from the Storehouse!",
        hint2: "Walk north-east inside the secret room to the Harbor Alert Shutter and press [E].",
        hint3: "1. Move up-right inside the east Storehouse room. 2. Press [E] on the Harbor Alert Shutter to finish Mission 12.",
        target: { x: 2215, y: 740, label: "Raise Harbor Alert [E]" },
      },
    ]);
  }

  if (mId === 13) {
    return finalizeGuidance(mId, [
      {
        done: blockDone("l5_ice_hearth_block"),
        obstacleId: "l5_ice_hearth_block",
        obstacleKind: "pushBlock",
        obstacleLabel: "Supply Sled",
        objective: "Push the Supply Sled east along the firm snow rim",
        hint1: "Stay off the cracking middle pond ice! Keep warm by the fire pots as you go.",
        hint2: "Walk behind the Supply Sled on the south snow path and push it straight east onto the yellow circle.",
        hint3: "1. Go north from the snowy start trail to the Supply Sled on the firm south edge of the pond. 2. Push it straight east (avoiding thin ice above) onto the mark.",
        target: { x: 430, y: 1155, label: "Push Supply Sled East" },
      },
      {
        done: taskDone("l5_hearth_1"),
        isFinale: true,
        obstacleId: "",
        obstacleKind: "taskNode",
        obstacleLabel: "Lodge Lamp",
        objective: "Go north into Warmth Lodge with Lamp [F] ON to light the Lodge Lamp",
        hint1: "Walk around the safe outer edge of the frozen pond to reach the dome-roofed Warmth Lodge north.",
        hint2: "Walk inside Warmth Lodge with your Lamp [F] turned ON to light the Lodge Lamp.",
        hint3: "1. Walk around the safe east or west rim of the pond (skip the cracking middle ice) and warm up at fire pots. 2. Go inside Warmth Lodge and press [F] near the Lodge Lamp.",
        target: { x: 670, y: 560, label: "Light Lodge Lamp [F]" },
      },
    ]);
  }

  if (mId === 14) {
    return finalizeGuidance(mId, [
      {
        done: taskDone("l5_cornice_barrier"),
        obstacleId: "l5_cornice_barrier",
        obstacleKind: "taskNode",
        obstacleLabel: "Snow Cliff Gate",
        objective: "Close the Snow Cliff Gate north of Warm Camp [E]",
        hint1: "Falling snow makes the cliff overhang unsafe — close the gate so nobody walks under it.",
        hint2: "Walk north from Warm Camp to the Snow Cliff Gate (before the orange snow circles) and press [E].",
        hint3: "1. Step north from Warm Camp to the Snow Cliff Gate. 2. Press [E] to lock it shut, then turn back south toward the camp.",
        target: { x: 1180, y: 840, label: "Close Snow Cliff Gate [E]" },
      },
      {
        done: valveDone("l5_valve_1"),
        obstacleId: "l5_valve_1",
        obstacleKind: "steamValve",
        obstacleLabel: "Hot-Water Tap",
        objective: "Open the Hot-Water Tap at Warm Camp [E]",
        hint1: "You need warm steam to help melt the frozen door into Crystal Cave.",
        hint2: "Go just south of Warm Camp fire to the Hot-Water Tap and press [E].",
        hint3: "1. Walk south in Warm Camp to the Hot-Water Tap. 2. Press [E] to send warm steam toward the cave door.",
        target: { x: 1140, y: 1180, label: "Open Hot-Water Tap [E]" },
      },
      {
        done: frostDone("l5_crystal_frost_door"),
        obstacleId: "l5_crystal_frost_door",
        obstacleKind: "frostDoor",
        obstacleLabel: "Frozen Cave Door",
        objective: "Melt the Frozen Cave Door with your Lamp [F]",
        hint1: "Now that warm steam is flowing, your Lamp's heat will melt the icy cave entrance!",
        hint2: "Go east and north to the icy door of Crystal Cave and press [F] (or [E]) with your Lamp ON.",
        hint3: "1. Walk north-east from Warm Camp to the Frozen Cave Door. 2. Turn your Lamp [F] ON near the ice door to melt it open.",
        target: { x: 1510, y: 770, label: "Melt Frozen Door [F]" },
      },
      {
        done: blockDone("l5_cave_prism_block"),
        isFinale: true,
        obstacleId: "",
        obstacleKind: "pushBlock",
        obstacleLabel: "Glow Stone",
        objective: "Push the Glow Stone east onto the mark inside Crystal Cave",
        hint1: "Inside Crystal Cave it's nice and warm — look west for the glowing block.",
        hint2: "Walk inside the cave to the left side of the Glow Stone and push it east onto its circle.",
        hint3: "1. Step north into Crystal Cave and go left to the Glow Stone. 2. Push it straight east onto the glowing mark.",
        target: { x: 1420, y: 460, label: "Push Glow Stone East" },
      },
    ]);
  }

  if (mId === 15) {
    return finalizeGuidance(mId, [
      {
        done: secretDone("l5_warm_spring_tunnel"),
        obstacleId: "l5_warm_spring_tunnel",
        obstacleKind: "secretWall",
        obstacleLabel: "Warm-Spring Cache Wall",
        objective: "Open the Warm-Spring Wall inside east Crystal Cave [F]",
        hint1: "Someone hid the Warmth Pack behind a secret wall inside the eastern side of Crystal Cave.",
        hint2: "Walk east inside Crystal Cave to the cracked wall and turn your Lamp [F] ON.",
        hint3: "1. Go inside Crystal Cave and walk east to the Warm-Spring Cache Wall. 2. Press [F] to shine your Lamp and open it.",
        target: { x: 2140, y: 500, label: "Open Cache Wall [F]" },
      },
      {
        done: itemDone("m15_thermal_pack"),
        obstacleId: "m15_thermal_pack",
        obstacleKind: "missionItem",
        obstacleLabel: "Warmth Pack",
        objective: "Pick up the Warmth Pack behind the wall",
        hint1: "The Warmth Pack is waiting right inside the hidden room.",
        hint2: "Walk east past the opened wall to pick up the Warmth Pack.",
        hint3: "1. Step through the opened cave wall. 2. Touch or press [E] on the Warmth Pack crate.",
        target: { x: 2240, y: 500, label: "Get Warmth Pack" },
      },
      {
        done: taskDone("l5_skylift_lever"),
        isFinale: true,
        obstacleId: "",
        obstacleKind: "taskNode",
        obstacleLabel: "Lift Station",
        objective: "Hide behind rocks during wind gusts and bring the Pack to the Lift Station [E]",
        hint1: "When the wind turns yellow and starts howling, stand behind a big snow boulder until it calms down!",
        hint2: "Head south out the east cave exit toward the Lift Station campfire and press [E].",
        hint3: "1. Exit south from the east cave doorway. 2. Stop behind big snow boulders whenever wind gusts blow, then reach the Lift Station south and press [E].",
        target: { x: 2120, y: 1100, label: "Bring Pack to Lift [E]" },
      },
    ]);
  }

  if (mId === 16) {
    const es = sceneOrSnapshot.escortEntity;
    const bridgeDone = taskDone("l6_bridge_winch");
    const escortDone = Boolean(es?.reachedGoal) || completedObjectives.has("m16_escort_safe");
    const distEscort = es ? Math.hypot((player.x || 0) - es.x, (player.y || 0) - es.y) : 0;
    const needPickup = bridgeDone && !escortDone && es && (!es.following || distEscort > 240);

    return finalizeGuidance(mId, [
      {
        done: bridgeDone,
        obstacleId: "l6_bridge_winch",
        obstacleKind: "taskNode",
        obstacleLabel: "Sky-Bridge Switch",
        objective: "Swing across the water [Q] and drop the Sky-Bridge Switch [E]",
        hint1: "Elder Tariq cannot swing across the water — go ahead, dodge the thief and falling debris, and lower the bridge!",
        hint2: "Use the Gold Rope Ring [Q] (or swim north), sneak past the thief, and press [E] on the Sky-Bridge Switch.",
        hint3: "1. Walk east to the Gold Rope Ring and press [Q] to cross the water. 2. Hide behind pillars [Shift] or toss a pebble [Q] past the thief, step out of orange rock circles, and press [E] on the Sky-Bridge Switch.",
        target: { x: 1160, y: 960, label: "Drop Sky Bridge [E]" },
      },
      {
        done: escortDone,
        isFinale: true,
        obstacleId: "",
        obstacleKind: "escort",
        obstacleLabel: "Guide Elder Tariq to Clinic",
        objective: needPickup
          ? "Go back across the Sky Bridge to Elder Tariq [E]"
          : "Walk Elder Tariq across the Sky Bridge to the Clinic",
        hint1: needPickup
          ? "The Sky Bridge is down! Cross south over the new bridge to bring Elder Tariq."
          : "Walk steadily north over the Sky Bridge — if Tariq stops, press [E] beside him.",
        hint2: needPickup
          ? "Walk south over the Sky Bridge to Elder Tariq and press [E] so he follows you."
          : "Guide Elder Tariq north over the Sky Bridge into the safe Clinic in Main Plaza.",
        hint3: needPickup
          ? "1. Walk straight south over the newly dropped Sky Bridge. 2. Go to Elder Tariq on the south landing and press [E] so he follows you."
          : "1. With Elder Tariq following close behind, walk north across the Sky Bridge (watch out for any thief or debris!). 2. Walk to the Clinic in Main Plaza.",
        target: needPickup
          ? { x: es.x, y: es.y, label: "Go to Elder Tariq [E]" }
          : { x: 1195, y: 755, label: "Walk Elder Tariq to Clinic" },
      },
    ]);
  }

  if (mId === 17) {
    const remainingIds = [
      !taskDone("l6_breaker_box") && "l6_breaker_box",
      !taskDone("l6_plaza_family") && "l6_plaza_family",
      !taskDone("l6_storm_drain") && "l6_storm_drain",
      !blockDone("l6_south_gear_block") && "l6_south_gear_block",
      !taskDone("l6_east_awning_warn") && "l6_east_awning_warn",
    ].filter(Boolean);
    const lastId = remainingIds.length === 1 ? remainingIds[0] : "";

    return finalizeGuidance(mId, [
      {
        done: taskDone("l6_breaker_box"),
        isFinale: lastId === "l6_breaker_box",
        obstacleId: lastId === "l6_breaker_box" ? "" : "l6_breaker_box",
        obstacleKind: "taskNode",
        obstacleLabel: "Power Breaker",
        objective: "Turn off the Power Breaker north of West Bridge [E]",
        hint1: "Live wire sparks make the west puddle deadly — NEVER touch it while the power is on!",
        hint2: "Go west toward the bridge and turn north to the Power Breaker box, then press [E].",
        hint3: "1. Walk north-west in Main Plaza above the West Bridge. 2. Press [E] at the Power Breaker to make the puddle safe.",
        target: { x: 650, y: 610, label: "Turn Off Breaker [E]" },
      },
      {
        done: taskDone("l6_plaza_family"),
        isFinale: lastId === "l6_plaza_family",
        obstacleId: lastId === "l6_plaza_family" ? "" : "l6_plaza_family",
        obstacleKind: "taskNode",
        obstacleLabel: "West Shelter Family",
        objective: "Cross West Bridge and warn the West Shelter Family [E]",
        hint1: "Now that the power is off, the wet wire puddle is safe to cross.",
        hint2: "Walk west across West Bridge past the puddle and press [E] to warn the West Shelter Family.",
        hint3: "1. Walk west across West Bridge onto the West Shelter Terrace. 2. Press [E] at the shelter post.",
        target: { x: 340, y: 740, label: "Warn West Family [E]" },
      },
      {
        done: taskDone("l6_storm_drain"),
        isFinale: lastId === "l6_storm_drain",
        obstacleId: lastId === "l6_storm_drain" ? "" : "l6_storm_drain",
        obstacleKind: "taskNode",
        obstacleLabel: "Blocked Storm Drain",
        objective: "Clear the Blocked Storm Drain on South Wind Terrace [E]",
        hint1: "Storm water is rushing across the lower southern terrace.",
        hint2: "Cross south over the Sky Bridge, head east to the Blocked Storm Drain, and press [E].",
        hint3: "1. Walk south over the Sky Bridge and move east onto South Wind Terrace. 2. Press [E] on the Blocked Storm Drain.",
        target: { x: 1580, y: 1320, label: "Clear Storm Drain [E]" },
      },
      {
        done: blockDone("l6_south_gear_block"),
        isFinale: lastId === "l6_south_gear_block",
        obstacleId: lastId === "l6_south_gear_block" ? "" : "l6_south_gear_block",
        obstacleKind: "pushBlock",
        obstacleLabel: "Awning Block",
        objective: "Push the Awning Block east onto the mark on South Terrace",
        hint1: "A heavy brass gear block needs to lock down the loose awning nearby.",
        hint2: "Stand to the left of the Awning Block just south of the drain and push it east onto the mark.",
        hint3: "1. Walk slightly south-west from the Storm Drain to the Awning Block. 2. Push it straight east until it locks on the mark.",
        target: { x: 1500, y: 1380, label: "Push Awning Block East" },
      },
      {
        done: taskDone("l6_east_awning_warn"),
        isFinale: lastId === "l6_east_awning_warn" || remainingIds.length <= 1,
        obstacleId: "",
        obstacleKind: "taskNode",
        obstacleLabel: "East Terrace Alert",
        objective: "Go to East Kite Terrace and ring the East Terrace Alert [E]",
        hint1: "Head back north into Main Plaza and cross the east bridge.",
        hint2: "Walk east across the East Bridge onto East Kite Terrace and press [E] (or toss a pebble [Q]) on the alert bell.",
        hint3: "1. Return to Main Plaza and cross the East Bridge. 2. Press [E] on the East Terrace Alert bell to finish Mission 17.",
        target: { x: 2040, y: 740, label: "Ring East Alert [E]" },
      },
    ]);
  }

  if (mId === 18) {
    const hubDone = Boolean(sceneOrSnapshot.festivalHubEntity?.triggered);
    return finalizeGuidance(mId, [
      {
        done: taskDone("l6_beacon_1"),
        obstacleId: "l6_beacon_1",
        obstacleKind: "taskNode",
        obstacleLabel: "West Sky Lamp",
        objective: "Light the West Sky Lamp on the Summit [E]",
        hint1: "Watch out for the trouble-maker, lightning circles, and strong wind gusts on the Summit!",
        hint2: "Go north-west on Summit Hub (hide behind stone pillars in wind) and press [E] at the West Sky Lamp.",
        hint3: "1. Hide behind stone pillars when the wind turns yellow and step out of blue lightning rings. 2. Sneak to the top-left Sky Lamp and press [E].",
        target: { x: 990, y: 225, label: "Light West Lamp [E]" },
      },
      {
        done: taskDone("l6_beacon_2"),
        obstacleId: "l6_beacon_2",
        obstacleKind: "taskNode",
        obstacleLabel: "East Sky Lamp",
        objective: "Light the East Sky Lamp on the Summit [E]",
        hint1: "Two more Sky Lamps need light on the Summit Hub.",
        hint2: "Cross east behind the stone pillars between gusts and press [E] on the East Sky Lamp.",
        hint3: "1. Wait behind a pillar if a wind gust starts, then run east. 2. Press [E] on the top-right East Sky Lamp.",
        target: { x: 1570, y: 225, label: "Light East Lamp [E]" },
      },
      {
        done: taskDone("l6_beacon_3"),
        obstacleId: "l6_beacon_3",
        obstacleKind: "taskNode",
        obstacleLabel: "North Sky Lamp",
        objective: "Light the North Sky Lamp at the top [E]",
        hint1: "The third Sky Lamp sits at the very top center of Summit Hub.",
        hint2: "Walk to the top center edge of the Summit and press [E] on the North Sky Lamp.",
        hint3: "1. Move to the top center of Summit Festival Hub while dodging blue lightning rings. 2. Press [E] on the North Sky Lamp.",
        target: { x: 1280, y: 155, label: "Light North Lamp [E]" },
      },
      {
        done: taskDone("l6_summit_bell"),
        obstacleId: "l6_summit_bell",
        obstacleKind: "taskNode",
        obstacleLabel: "Summit Bell",
        objective: "Ring the Summit Bell in the center [E]",
        hint1: "All three Sky Lamps are glowing — ring the bell to gather everyone!",
        hint2: "Stand near the Summit Bell below the middle hub and press [E] (or toss a pebble [Q]).",
        hint3: "1. Walk down slightly to the Summit Bell in the center of the terrace. 2. Press [E] to ring it.",
        target: { x: 1280, y: 410, label: "Ring Summit Bell [E]" },
      },
      {
        done: hubDone,
        isFinale: true,
        obstacleId: "",
        obstacleKind: "festivalHub",
        obstacleLabel: "Grand Summit Festival Hub",
        objective: fanoosActive
          ? "Press [E] at the Grand Summit Hub to light the sky!"
          : "Turn on your Lamp [F] and press [E] at the Grand Summit Hub!",
        hint1: "Everything is ready for the Valley Festival finale!",
        hint2: "Stand at the center Grand Summit Hub, turn ON your Lamp [F], and press [E].",
        hint3: "1. Walk to the big windmill hub in the center of Summit Terrace. 2. Press [F] to turn ON your Lamp, then press [E] to win the game!",
        target: { x: 1280, y: 280, label: "Start Grand Lights [F] + [E]" },
      },
    ]);
  }

  return finalizeGuidance(mId, [], sceneOrSnapshot);
}
