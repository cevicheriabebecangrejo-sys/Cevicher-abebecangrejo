// Default single-order tiered coupons (seeded into Neon `coupons` with 100 cupos each; non-cumulative)
export const ORDER_DISCOUNT_TIERS = [
  { min: 50, discount: 4, code: 'AUTO-S50', label: 'Pedido S/ 50+', maxUses: 100, usedCount: 0, remaining: 100, active: true },
  { min: 100, discount: 10, code: 'AUTO-S100', label: 'Pedido S/ 100+', maxUses: 100, usedCount: 0, remaining: 100, active: true },
  { min: 200, discount: 20, code: 'AUTO-S200', label: 'Pedido S/ 200+', maxUses: 100, usedCount: 0, remaining: 100, active: true },
  { min: 500, discount: 50, code: 'AUTO-S500', label: 'Pedido S/ 500+', maxUses: 100, usedCount: 0, remaining: 100, active: true },
];

export function getAutoTierDiscount(subtotal, tiersList = ORDER_DISCOUNT_TIERS) {
  const amount = Math.max(0, Number(subtotal || 0));
  const list = (Array.isArray(tiersList) && tiersList.length ? tiersList : ORDER_DISCOUNT_TIERS)
    .slice()
    .sort((a, b) => Number(a.min || 0) - Number(b.min || 0));

  const available = list.filter((t) => t.active !== false && Number(t.remaining ?? (Number(t.maxUses || 0) - Number(t.usedCount || 0))) > 0);

  let activeTier = null;
  let nextTier = available[0] || null;

  for (let i = 0; i < available.length; i++) {
    const tier = available[i];
    if (amount >= Number(tier.min || 0)) {
      activeTier = tier;
      nextTier = available[i + 1] || null;
    } else {
      if (!activeTier) nextTier = tier;
      break;
    }
  }

  return {
    tiers: list,
    activeTier,
    nextTier,
    discount: activeTier ? Math.min(amount, Number(activeTier.discount || 0)) : 0,
    remaining: nextTier ? Math.max(0, Math.round((Number(nextTier.min || 0) - amount) * 100) / 100) : 0,
  };
}
