import { useState } from 'react';
import { Check, Eye, ShoppingBag, Sparkles, X } from 'lucide-react';
import type { InventoryItem, ShopCategory, ShopItem, UserProfile } from '../types/lifeOs';
import { SHOP_ITEMS } from '../data/shopItems';
import { purchaseShopItem, toggleEquipShopItem } from '../db/database';
import { playSoundEffect } from '../utils/sound';
import { Button } from './ui/Button';
import { Card } from './ui/Card';

interface RewardShopPanelProps {
  profile: UserProfile;
  inventory: InventoryItem[];
}

const SHOP_CATEGORIES: { id: 'all' | ShopCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'theme', label: 'Themes' },
  { id: 'frame', label: 'Frames' },
  { id: 'avatar', label: 'Avatars' },
  { id: 'background', label: 'Backgrounds' },
  { id: 'celebration', label: 'Celebrations' },
  { id: 'world-decoration', label: 'World Decor' },
  { id: 'icon-pack', label: 'Icons' },
];

export function RewardShopPanel({ profile, inventory }: RewardShopPanelProps) {
  const [category, setCategory] = useState<'all' | ShopCategory>('all');
  const [previewItem, setPreviewItem] = useState<ShopItem | null>(null);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; isError?: boolean } | null>(null);

  const ownedMap = new Map(inventory.map((i) => [i.itemId, i]));

  const isEquipped = (item: ShopItem): boolean => {
    switch (item.category) {
      case 'theme':
        return profile.theme === item.value;
      case 'frame':
        return profile.equippedFrame === item.value;
      case 'avatar':
        return profile.equippedAvatar === item.value;
      case 'background':
        return profile.equippedBackground === item.value;
      case 'celebration':
        return profile.equippedCelebration === item.value;
      case 'icon-pack':
        return profile.equippedIconPack === item.value;
      case 'world-decoration':
        return (profile.equippedWorldDecorations ?? []).includes(item.value);
    }
  };

  const handleConfirmPurchase = async (item: ShopItem) => {
    setIsPurchasing(true);
    try {
      await purchaseShopItem(item);
      playSoundEffect('purchase', profile.soundEnabled);
      setFeedback({ text: `Purchased ${item.name}! You can equip it anytime.` });
      setPreviewItem(null);
    } catch (err) {
      setFeedback({
        text: err instanceof Error ? err.message : 'Purchase failed.',
        isError: true,
      });
    } finally {
      setIsPurchasing(false);
    }
    setTimeout(() => setFeedback(null), 3000);
  };

  const handleEquip = async (item: ShopItem) => {
    try {
      await toggleEquipShopItem(item.id);
      setFeedback({ text: isEquipped(item) ? `Unequipped ${item.name}.` : `Equipped ${item.name}!` });
    } catch (err) {
      setFeedback({
        text: err instanceof Error ? err.message : 'Action failed.',
        isError: true,
      });
    }
    setTimeout(() => setFeedback(null), 2500);
  };

  const filtered = SHOP_ITEMS.filter((i) => category === 'all' || i.category === category);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <ShoppingBag className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            Cosmetic Reward Shop
          </h2>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
            Purely cosmetic unlocks earned through real progress. Never pay-to-win.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
          <span
            className="px-3 py-1.5 rounded-xl border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--reward)' }}
          >
            {profile.petals ?? 0} Petals
          </span>
          <span
            className="px-3 py-1.5 rounded-xl border"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)', color: 'var(--accent-primary)' }}
          >
            {profile.tokens ?? 0} Tokens
          </span>
        </div>
      </div>

      {feedback && (
        <div
          className="rounded-xl border px-4 py-2.5 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            borderColor: feedback.isError ? 'var(--danger)' : 'var(--success)',
            color: feedback.isError ? 'var(--danger)' : 'var(--success)',
          }}
        >
          {feedback.text}
        </div>
      )}

      {/* Preview & Purchase Confirmation Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${previewItem.name}`}
          onClick={() => setPreviewItem(null)}
        >
          <Card
            className="w-full max-w-md p-6 space-y-4 relative celebrate-pop"
            style={{ borderColor: 'var(--accent-primary)' }}
            onClick={(e) => e.stopPropagation()}
          >
            <Button
              size="icon"
              variant="ghost"
              aria-label="Close preview"
              onClick={() => setPreviewItem(null)}
              className="absolute top-3 right-3"
            >
              <X className="w-4 h-4" />
            </Button>

            <div className="space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--accent-primary)' }}>
                {previewItem.category} · {previewItem.rarity}
              </div>
              <h3 className="text-xl font-bold">{previewItem.name}</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                {previewItem.description}
              </p>
            </div>

            <div
              className="rounded-xl border p-4 flex items-center justify-between text-xs tabular-nums"
              style={{ backgroundColor: 'var(--bg-elevated)', borderColor: 'var(--border-subtle)' }}
            >
              <span style={{ color: 'var(--text-secondary)' }}>Price</span>
              <span className="font-bold">
                <span style={{ color: 'var(--reward)' }}>{previewItem.costPetals} Petals</span>
                {previewItem.costTokens ? (
                  <span className="ml-2" style={{ color: 'var(--accent-primary)' }}>
                    +{previewItem.costTokens} {previewItem.costTokens === 1 ? 'Token' : 'Tokens'}
                  </span>
                ) : null}
              </span>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setPreviewItem(null)}>
                Cancel
              </Button>
              <Button
                variant="primary"
                loading={isPurchasing}
                disabled={
                  (profile.petals ?? 0) < previewItem.costPetals ||
                  (profile.tokens ?? 0) < (previewItem.costTokens ?? 0)
                }
                onClick={() => handleConfirmPurchase(previewItem)}
              >
                <Sparkles className="w-4 h-4" /> Confirm Purchase
              </Button>
            </div>
          </Card>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {SHOP_CATEGORIES.map((c) => (
          <Button
            key={c.id}
            size="sm"
            variant={category === c.id ? 'primary' : 'tertiary'}
            onClick={() => setCategory(c.id)}
          >
            {c.label}
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {filtered.map((item) => {
          const owned = ownedMap.has(item.id);
          const equipped = owned && isEquipped(item);
          const canAfford =
            (profile.petals ?? 0) >= item.costPetals &&
            (profile.tokens ?? 0) >= (item.costTokens ?? 0);

          return (
            <Card
              key={item.id}
              className="p-4 flex flex-col justify-between gap-3"
              style={{
                borderColor: equipped ? 'var(--success)' : 'var(--border-subtle)',
              }}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                  <span style={{ color: 'var(--accent-primary)' }}>{item.category}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>{item.rarity}</span>
                </div>
                <div className="font-bold text-sm">{item.name}</div>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {item.description}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                {owned ? (
                  <>
                    <span className="text-xs font-semibold flex items-center gap-1" style={{ color: 'var(--success)' }}>
                      <Check className="w-3.5 h-3.5" /> Owned
                    </span>
                    <Button
                      size="sm"
                      variant={equipped ? 'success' : 'secondary'}
                      onClick={() => handleEquip(item)}
                    >
                      {equipped ? 'Equipped' : 'Equip'}
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="text-xs font-semibold space-x-2 tabular-nums">
                      <span style={{ color: 'var(--reward)' }}>{item.costPetals} Petals</span>
                      {item.costTokens ? (
                        <span style={{ color: 'var(--accent-primary)' }}>
                          +{item.costTokens} {item.costTokens === 1 ? 'Token' : 'Tokens'}
                        </span>
                      ) : null}
                    </div>
                    <Button
                      size="sm"
                      variant={canAfford ? 'primary' : 'tertiary'}
                      onClick={() => setPreviewItem(item)}
                    >
                      <Eye className="w-3.5 h-3.5" /> {canAfford ? 'Preview & Buy' : 'Preview'}
                    </Button>
                  </>
                )}
              </div>
            </Card>
          );
        })}
      </div>

      {/* Purchase History */}
      {inventory.length > 0 && (
        <Card className="p-4 space-y-2">
          <h3 className="text-sm font-bold">Purchase History ({inventory.length})</h3>
          <div className="space-y-1.5 text-xs tabular-nums">
            {inventory.map((inv) => {
              const item = SHOP_ITEMS.find((s) => s.id === inv.itemId);
              return (
                <div key={inv.itemId} className="flex justify-between gap-2" style={{ color: 'var(--text-secondary)' }}>
                  <span>{item?.name ?? inv.itemId}</span>
                  <span>
                    {inv.costPetals} Petals{inv.costTokens ? ` + ${inv.costTokens} Tok` : ''} · {inv.purchasedAt.slice(0, 10)}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
