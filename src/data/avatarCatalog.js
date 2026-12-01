// Client-side Burka Avenger outfit catalog & visual color resolver (matches /server/gameRules.js)

export const AVATAR_CATALOG = {
  outfits: [
    {
      id: "teal_traveler",
      name: "Traditional Navy & Gold",
      color: "#1E3046",
      capeColor: "#7D2E3A",
      accentColor: "#E8B45B",
      cost: 0,
      description: "Classic Pakistani navy outfit with a deep red cape.",
    },
    {
      id: "saffron_scholar",
      name: "Blue & Gold Heroine",
      color: "#204B7A",
      capeColor: "#2C6B75",
      accentColor: "#E8B45B",
      cost: 0,
      description: "Bright royal blue outfit with gold trim and teal cape.",
    },
    {
      id: "terracotta_scout",
      name: "Maroon Embroidered Outfit",
      color: "#7D2532",
      capeColor: "#1E3046",
      accentColor: "#E8B45B",
      cost: 45,
      description: "Rich maroon tunic and shalwar with a dark navy cape.",
    },
    {
      id: "olive_ranger",
      name: "Green Garden Shalwar",
      color: "#26614A",
      capeColor: "#486E42",
      accentColor: "#E8B45B",
      cost: 70,
      description: "Fresh green Pakistani tunic made for hills and trees.",
    },
    {
      id: "indigo_night",
      name: "Winter Mountain Cloak",
      color: "#365173",
      capeColor: "#5B7A9E",
      accentColor: "#F4EBDD",
      cost: 95,
      description: "Warm snow-blue coat and cape made for cold peaks.",
    },
    {
      id: "emerald_artisan",
      name: "Festival Starlight Gold",
      color: "#172742",
      capeColor: "#6E2438",
      accentColor: "#F5C763",
      cost: 135,
      description: "Special festival silk outfit with bright gold borders.",
    },
  ],
  trims: [
    { id: "ivory_trim", name: "Cream White Border", color: "#F4EBDD", cost: 0, description: "Soft clean cream border." },
    { id: "gold_trim", name: "Gold Border", color: "#E8B45B", cost: 20, description: "Bright golden border." },
    { id: "copper_trim", name: "Warm Copper Border", color: "#C8794B", cost: 30, description: "Warm copper stitch border." },
  ],
  accessories: [
    { id: "none", name: "Classic Open Hood", cost: 0, description: "Signature open hood showing hair." },
    { id: "karakul_cap", name: "Embroidered Cap", cost: 15, description: "Traditional cap worn over the hood." },
    { id: "travel_scarf", name: "Shoulder Dupatta Scarf", cost: 25, description: "Light scarf draped over the shoulders." },
    { id: "brass_compass", name: "Gold Star Pin", cost: 35, description: "Shining gold star pin on the chest." },
  ],
};

export function resolveAvatarAppearance(avatar = {}) {
  const outfit =
    AVATAR_CATALOG.outfits.find((o) => o.id === avatar?.outfitId) || AVATAR_CATALOG.outfits[0];
  const trim =
    AVATAR_CATALOG.trims.find((t) => t.id === avatar?.trimId) || AVATAR_CATALOG.trims[0];
  const accessory =
    AVATAR_CATALOG.accessories.find((a) => a.id === avatar?.accessoryId) ||
    AVATAR_CATALOG.accessories[0];

  // For starter classic navy + cream border, keep Burka Avenger's signature gold trim accent unless custom trim bought
  const effectiveTrimColor =
    outfit.id === "teal_traveler" && trim.id === "ivory_trim" ? "#E8B45B" : trim.color;

  return {
    outfitId: outfit.id,
    outfitName: outfit.name,
    outfitColor: outfit.color,
    capeColor: outfit.capeColor || "#7D2E3A",
    accentColor: outfit.accentColor || "#E8B45B",
    trimId: trim.id,
    trimColor: effectiveTrimColor,
    rawTrimColor: trim.color,
    accessoryId: accessory.id,
    accessoryName: accessory.name,
    key: `exp_${outfit.id}_${trim.id}_${accessory.id}`,
  };
}
