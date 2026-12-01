import { useEffect, useMemo, useRef, useState } from "react";
import {
  X,
  Shirt,
  Coins,
  Check,
  Lock,
  RotateCw,
  Sparkles,
  ShoppingBag,
} from "lucide-react";
import { AVATAR_CATALOG, resolveAvatarAppearance } from "../data/avatarCatalog.js";
import { drawHeroinePreviewFrame } from "../game/spriteGenerator.js";

const PREVIEW_DIRS = [
  { id: "down", label: "Front" },
  { id: "side", label: "Right" },
  { id: "up", label: "Back" },
  { id: "left", label: "Left" },
];

const CATEGORIES = [
  { key: "outfitId", label: "Outfits", items: AVATAR_CATALOG.outfits },
  { key: "trimId", label: "Borders", items: AVATAR_CATALOG.trims },
  { key: "accessoryId", label: "Extras", items: AVATAR_CATALOG.accessories },
];

export default function OutfitShopModal({
  saveData,
  currentUser,
  onBuyCosmetic,
  onEquipAvatar,
  onClose,
}) {
  const savedAvatar = useMemo(
    () => ({
      outfitId: saveData?.avatar?.outfitId || "teal_traveler",
      trimId: saveData?.avatar?.trimId || "ivory_trim",
      accessoryId: saveData?.avatar?.accessoryId || "none",
    }),
    [saveData?.avatar?.outfitId, saveData?.avatar?.trimId, saveData?.avatar?.accessoryId]
  );

  const [activeTab, setActiveTab] = useState("outfitId");
  const [previewAvatar, setPreviewAvatar] = useState(savedAvatar);
  const [previewDir, setPreviewDir] = useState("down");
  const [isWalking, setIsWalking] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState(null); // { type: "ok" | "err", text: string }

  const canvasRef = useRef(null);

  useEffect(() => {
    setPreviewAvatar(savedAvatar);
  }, [savedAvatar]);

  const ownedSet = useMemo(
    () =>
      new Set(
        saveData?.ownedCosmetics || ["teal_traveler", "saffron_scholar", "ivory_trim", "none"]
      ),
    [saveData?.ownedCosmetics]
  );

  const coins = Number.isFinite(Number(saveData?.coins)) ? Number(saveData.coins) : 0;

  const isItemOwned = (item) => item.cost === 0 || ownedSet.has(item.id);

  // Live animated preview of Burka Avenger on canvas
  useEffect(() => {
    let rafId = 0;
    const startMs = performance.now();

    const renderFrame = (now) => {
      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const phase = isWalking ? ((now - startMs) / 720) % 1 : 0;
          const dir = previewDir === "left" ? "side" : previewDir;
          ctx.save();
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          if (previewDir === "left") {
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
          }
          drawHeroinePreviewFrame(
            ctx,
            canvas.width,
            canvas.height,
            previewAvatar,
            dir,
            phase,
            dir === "down" && !isWalking ? { mood: "wave" } : {}
          );
          ctx.restore();
        }
      }
      if (isWalking) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame(performance.now());
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [previewAvatar, previewDir, isWalking]);

  const resolvedPreview = resolveAvatarAppearance(previewAvatar);
  const activeCategory = CATEGORIES.find((c) => c.key === activeTab) || CATEGORIES[0];

  const lockedItemsInPreview = useMemo(() => {
    const out = [];
    for (const cat of CATEGORIES) {
      const item = cat.items.find((x) => x.id === previewAvatar[cat.key]);
      if (item && !isItemOwned(item)) {
        out.push({ categoryKey: cat.key, item });
      }
    }
    return out;
  }, [previewAvatar, ownedSet]);

  const isPreviewFullyEquipped =
    previewAvatar.outfitId === savedAvatar.outfitId &&
    previewAvatar.trimId === savedAvatar.trimId &&
    previewAvatar.accessoryId === savedAvatar.accessoryId;

  const handlePreviewClick = (categoryKey, item) => {
    setNotice(null);
    setPreviewAvatar((prev) => ({ ...prev, [categoryKey]: item.id }));

    // If the player already owns every part of the new preview, wear it right away!
    const nextAvatar = { ...previewAvatar, [categoryKey]: item.id };
    const allOwned = CATEGORIES.every((cat) => {
      const found = cat.items.find((x) => x.id === nextAvatar[cat.key]);
      return !found || isItemOwned(found);
    });
    if (allOwned) {
      handleEquipLook(nextAvatar, `Wearing ${item.name}!`);
    }
  };

  const handleEquipLook = async (avatarToWear, customMsg = "") => {
    if (busy) return;
    setBusy(true);
    setNotice(null);
    try {
      const res = await onEquipAvatar?.(avatarToWear);
      if (res?.ok === false) {
        setNotice({ type: "err", text: res.error || "Could not change outfit." });
      } else {
        setNotice({ type: "ok", text: customMsg || "Outfit updated! Your hero is wearing it now." });
      }
    } catch (err) {
      setNotice({ type: "err", text: err?.message || "Could not change outfit." });
    } finally {
      setBusy(false);
    }
  };

  const handleBuyItem = async (categoryKey, item) => {
    if (busy) return;
    if (isItemOwned(item)) {
      const next = { ...previewAvatar, [categoryKey]: item.id };
      setPreviewAvatar(next);
      await handleEquipLook(next, `Wearing ${item.name}!`);
      return;
    }
    if (coins < item.cost) {
      setNotice({
        type: "err",
        text: `You need ${item.cost - coins} more Gold Coins to buy ${item.name}.`,
      });
      return;
    }

    setBusy(true);
    setNotice(null);
    try {
      const nextAvatar = { ...previewAvatar, [categoryKey]: item.id };
      const res = await onBuyCosmetic?.(item.id, nextAvatar);
      if (res?.ok === false) {
        setNotice({ type: "err", text: res.error || "Could not buy this item." });
      } else {
        setPreviewAvatar(res?.avatar || nextAvatar);
        setNotice({
          type: "ok",
          text: `Bought ${item.name} for ${item.cost} Gold Coins! You are wearing it now.`,
        });
      }
    } catch (err) {
      setNotice({ type: "err", text: err?.message || "Could not buy this item." });
    } finally {
      setBusy(false);
    }
  };

  const cyclePreviewDir = () => {
    const idx = PREVIEW_DIRS.findIndex((d) => d.id === previewDir);
    const next = PREVIEW_DIRS[(idx + 1) % PREVIEW_DIRS.length];
    setPreviewDir(next.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#141E30]/84 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Burka Avenger Outfit Shop"
    >
      <div className="w-full max-w-4xl max-h-[92dvh] bg-[#F4EBDD] text-[#141E30] border-2 border-[#E8B45B]/80 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-jurni-enter">
        {/* Header */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 bg-[#141E30] text-[#F4EBDD] border-b border-[#E8B45B]/45">
          <div className="flex items-center gap-2.5">
            <Shirt className="w-5 h-5 text-[#E8B45B]" />
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold">Outfit Shop</h2>
              <p className="text-[11px] text-[#DFC498]">
                Try looks on Burka Avenger, buy with Gold Coins, and switch anytime!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E3046] border border-[#E8B45B]/45 px-3 py-1.5 font-mono text-sm font-bold text-[#FFE59E]"
              title="Your Gold Coins"
            >
              <Coins className="w-4 h-4 text-[#E8B45B]" />
              <span>{coins} Gold Coins</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-[#DFC498] hover:text-[#F4EBDD] hover:bg-[#1E3046] cursor-pointer"
              aria-label="Close Outfit Shop"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
          <div className="grid md:grid-cols-12 gap-5 items-start">
            {/* Left Live Preview Card */}
            <div className="md:col-span-5 rounded-2xl bg-[#141E30] text-[#F4EBDD] border border-[#E8B45B]/45 p-4 space-y-3.5 shadow-lg">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#E8B45B]">
                  Live Look Preview
                </span>
                <span className="text-[11px] text-[#DFC498]">
                  {PREVIEW_DIRS.find((d) => d.id === previewDir)?.label}
                </span>
              </div>

              <div className="relative rounded-xl bg-gradient-to-b from-[#1E3046] to-[#263C54] border border-[#E8B45B]/30 py-3 flex flex-col items-center justify-center">
                <canvas
                  ref={canvasRef}
                  width={168}
                  height={180}
                  className="w-[152px] h-[164px]"
                  aria-label="Live character outfit preview"
                />
                {lockedItemsInPreview.length > 0 && (
                  <span className="mt-1 inline-flex items-center gap-1 rounded bg-[#C56B4B] px-2.5 py-0.5 text-[11px] font-bold text-[#F4EBDD]">
                    <Lock className="w-3 h-3" />
                    <span>Preview — Not Bought Yet</span>
                  </span>
                )}
              </div>

              {/* Rotation & Walk controls */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={cyclePreviewDir}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E3046] hover:bg-[#3E7180] text-xs font-semibold text-[#F4EBDD] cursor-pointer"
                >
                  <RotateCw className="w-3.5 h-3.5 text-[#E8B45B]" />
                  <span>Turn Hero</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsWalking((w) => !w)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1E3046] hover:bg-[#3E7180] text-xs font-semibold text-[#F4EBDD] cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#E8B45B]" />
                  <span>{isWalking ? "Walking" : "Waving"}</span>
                </button>
              </div>

              <div className="rounded-xl bg-[#1E3046]/85 border border-[#F4EBDD]/12 p-3 text-xs space-y-1">
                <p className="font-bold text-[#FFE59E]">{resolvedPreview.outfitName}</p>
                <p className="text-[#DFC498]">
                  Extra: <span className="text-[#F4EBDD]">{resolvedPreview.accessoryName}</span>
                </p>
                <p className="text-[11px] text-[#DFC498]/80 pt-0.5">
                  Open hood, face, long dark hair, and flowing cape stay visible in every outfit.
                </p>
              </div>

              {/* Preview Action Button */}
              {lockedItemsInPreview.length === 1 && (
                <button
                  type="button"
                  disabled={busy || coins < lockedItemsInPreview[0].item.cost}
                  onClick={() =>
                    handleBuyItem(
                      lockedItemsInPreview[0].categoryKey,
                      lockedItemsInPreview[0].item
                    )
                  }
                  className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-colors ${
                    coins >= lockedItemsInPreview[0].item.cost
                      ? "bg-[#E8B45B] text-[#141E30] hover:bg-[#F4EBDD] cursor-pointer shadow"
                      : "bg-[#2A3A4F] text-[#DFC498]/70 cursor-not-allowed"
                  }`}
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {coins >= lockedItemsInPreview[0].item.cost
                      ? `Buy ${lockedItemsInPreview[0].item.name} (${lockedItemsInPreview[0].item.cost} Coins)`
                      : `Need ${lockedItemsInPreview[0].item.cost - coins} More Coins`}
                  </span>
                </button>
              )}

              {lockedItemsInPreview.length === 0 && !isPreviewFullyEquipped && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => handleEquipLook(previewAvatar)}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#5E7347] hover:bg-[#4e613a] text-[#F4EBDD] font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow"
                >
                  <Check className="w-4 h-4" />
                  <span>Wear This Look</span>
                </button>
              )}

              {!currentUser && (
                <p className="text-[11px] text-[#DFC498]/80 leading-snug">
                  Outfits you buy as a guest save on this browser and stay yours if you sign up later.
                </p>
              )}
            </div>

            {/* Right Catalog */}
            <div className="md:col-span-7 space-y-4">
              {/* Category Tabs */}
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    onClick={() => setActiveTab(cat.key)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      activeTab === cat.key
                        ? "bg-[#141E30] text-[#E8B45B] shadow-sm"
                        : "bg-[#EAD4B0] text-[#141E30] hover:bg-[#DFC498]"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {notice && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                    notice.type === "err"
                      ? "bg-[#C56B4B]/15 border-[#C56B4B]/55 text-[#7D2E1D]"
                      : "bg-[#5E7347]/15 border-[#5E7347]/55 text-[#2E4623]"
                  }`}
                >
                  {notice.text}
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                {activeCategory.items.map((item) => {
                  const owned = isItemOwned(item);
                  const equipped = savedAvatar[activeCategory.key] === item.id;
                  const previewed = previewAvatar[activeCategory.key] === item.id;
                  const canAfford = coins >= item.cost;

                  return (
                    <div
                      key={item.id}
                      className={`rounded-xl p-3.5 border-2 transition-all flex flex-col justify-between gap-3 ${
                        equipped
                          ? "bg-white border-[#141E30] ring-2 ring-[#E8B45B] shadow-sm"
                          : previewed
                          ? "bg-white border-[#3E7180] shadow-sm"
                          : "bg-white/80 border-[#1E3046]/20 hover:border-[#3E7180]"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handlePreviewClick(activeCategory.key, item)}
                        className="text-left space-y-1.5 cursor-pointer"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            {item.color && (
                              <span className="flex items-center gap-1 shrink-0">
                                <span
                                  className="w-5 h-5 rounded border border-[#141E30]/35"
                                  style={{ backgroundColor: item.color }}
                                />
                                {item.capeColor && (
                                  <span
                                    className="w-3.5 h-5 rounded border border-[#141E30]/35"
                                    style={{ backgroundColor: item.capeColor }}
                                    title="Cape color"
                                  />
                                )}
                              </span>
                            )}
                            <p className="text-sm font-bold text-[#141E30] leading-tight">
                              {item.name}
                            </p>
                          </div>

                          {equipped ? (
                            <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-[#5E7347]">
                              <Check className="w-3.5 h-3.5" />
                              <span>Wearing</span>
                            </span>
                          ) : owned ? (
                            <span className="shrink-0 text-[11px] font-bold text-[#3E7180]">
                              Owned
                            </span>
                          ) : (
                            <span className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold text-[#C56B4B]">
                              <Coins className="w-3 h-3" />
                              <span>{item.cost}</span>
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <p className="text-[11px] text-[#2A1E17]/75 leading-snug">
                            {item.description}
                          </p>
                        )}
                      </button>

                      <div className="flex items-center gap-2 pt-1 border-t border-[#141E30]/10">
                        <button
                          type="button"
                          onClick={() => handlePreviewClick(activeCategory.key, item)}
                          className="px-2.5 py-1.5 rounded-lg bg-[#EAD4B0]/80 hover:bg-[#DFC498] text-[11px] font-semibold text-[#141E30] cursor-pointer"
                        >
                          {previewed ? "Showing" : "Try On"}
                        </button>

                        {equipped ? (
                          <span className="ml-auto text-[11px] font-bold text-[#5E7347]">
                            On Hero
                          </span>
                        ) : owned ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => {
                              const next = { ...previewAvatar, [activeCategory.key]: item.id };
                              setPreviewAvatar(next);
                              handleEquipLook(next, `Wearing ${item.name}!`);
                            }}
                            className="ml-auto px-3 py-1.5 rounded-lg bg-[#141E30] hover:bg-[#3E7180] text-[#E8B45B] hover:text-[#F4EBDD] text-[11px] font-bold cursor-pointer"
                          >
                            Wear Free
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busy || !canAfford}
                            onClick={() => handleBuyItem(activeCategory.key, item)}
                            className={`ml-auto px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                              canAfford
                                ? "bg-[#E8B45B] hover:bg-[#141E30] text-[#141E30] hover:text-[#E8B45B] cursor-pointer"
                                : "bg-[#EAD4B0]/60 text-[#5C3D28]/70 cursor-not-allowed"
                            }`}
                          >
                            {canAfford ? `Buy (${item.cost})` : `Need ${item.cost}`}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
