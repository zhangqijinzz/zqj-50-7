import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Download, Copy, Check, Share2, Clock, AlertCircle } from 'lucide-react';
import html2canvas from 'html2canvas';
import { getIngredientById } from '@/store/useStore';
import type { MatchedRecipe } from '@/types';

interface RecipeShareProps {
  recipe: MatchedRecipe;
  open: boolean;
  onClose: () => void;
}

export function RecipeShare({ recipe, open, onClose }: RecipeShareProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);

  const missingIngredientDetails = recipe.missingIngredients
    .map((id) => getIngredientById(id))
    .filter(Boolean);

  const matchedCount = recipe.matchedIngredients.length;
  const totalCount = recipe.requiredIngredients.length;

  const handleSaveImage = useCallback(async () => {
    if (!cardRef.current || saving) return;
    setSaving(true);

    try {
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: null,
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const link = document.createElement('a');
      link.download = `${recipe.name}-分享.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('保存图片失败:', err);
    } finally {
      setSaving(false);
    }
  }, [recipe.name, saving]);

  const handleCopyText = useCallback(() => {
    const missingText = missingIngredientDetails.length > 0
      ? missingIngredientDetails.map((ing) => `${ing?.emoji} ${ing?.name}`).join('、')
      : '无需额外食材';

    const text = `🍳 ${recipe.name}
━━━━━━━━━━━━━
📊 匹配度：${recipe.matchPercentage}%
⏱️ 烹饪时间：${recipe.cookTimeMinutes}分钟
🥘 需用食材：${matchedCount}/${totalCount} 种已拥有
${missingIngredientDetails.length > 0 ? `❌ 还缺：${missingText}` : '✅ 食材齐全，开整！'}
━━━━━━━━━━━━━
来自「料理残局拯救站」`;

    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }, [recipe, matchedCount, totalCount, missingIngredientDetails]);

  const matchColor =
    recipe.matchPercentage >= 80
      ? 'from-fresh to-fresh-dark'
      : recipe.matchPercentage >= 50
      ? 'from-warn to-warn-dark'
      : 'from-brand-400 to-brand-600';

  const matchBg =
    recipe.matchPercentage >= 80
      ? 'bg-fresh/10 text-fresh-dark'
      : recipe.matchPercentage >= 50
      ? 'bg-warn/10 text-warn-dark'
      : 'bg-brand-50 text-brand-700';

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.95 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed inset-x-4 bottom-4 top-auto z-50 flex flex-col"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-xl text-white">分享菜谱</h2>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-white hover:bg-white/30 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto scrollbar-thin flex items-start justify-center pt-2 pb-4">
              <div ref={cardRef} className="w-full max-w-sm">
                <div className="bg-gradient-to-br from-cream-50 via-white to-cream-100 rounded-3xl p-6 shadow-2xl border border-cream-200 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-brand-200/40 to-transparent rounded-full -translate-y-1/2 translate-x-1/2" />
                  <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-brand-100/60 to-transparent rounded-full translate-y-1/2 -translate-x-1/2" />

                  <div className="relative z-10">
                    <div className="flex items-center gap-4 mb-5">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cream-100 to-cream-200 flex items-center justify-center text-4xl shadow-inner">
                        {recipe.coverEmoji}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-display text-2xl text-gray-800 mb-1">{recipe.name}</h3>
                        <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full ${matchBg} text-sm font-medium`}>
                          <span className={`bg-gradient-to-r ${matchColor} bg-clip-text text-transparent`}>
                            {recipe.matchPercentage}% 匹配
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-5">
                      <div className="bg-white/80 backdrop-blur rounded-2xl p-3 shadow-sm border border-cream-100">
                        <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                          <Clock size={12} />
                          烹饪时间
                        </div>
                        <div className="font-display text-xl text-gray-800">
                          {recipe.cookTimeMinutes}<span className="text-sm text-gray-500 ml-0.5">分钟</span>
                        </div>
                      </div>
                      <div className="bg-white/80 backdrop-blur rounded-2xl p-3 shadow-sm border border-cream-100">
                        <div className="flex items-center gap-2 text-gray-400 text-xs mb-1">
                          <span className="text-sm">🥘</span>
                          食材齐度
                        </div>
                        <div className="font-display text-xl text-gray-800">
                          {matchedCount}<span className="text-sm text-gray-400">/{totalCount}</span>
                          <span className="text-sm text-gray-500 ml-0.5">种</span>
                        </div>
                      </div>
                    </div>

                    {missingIngredientDetails.length > 0 ? (
                      <div className="bg-warn/5 border border-warn/20 rounded-2xl p-4">
                        <div className="flex items-center gap-2 text-warn-dark text-sm font-medium mb-3">
                          <AlertCircle size={16} />
                          还需要这些食材
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {missingIngredientDetails.map((ing) => (
                            <span
                              key={ing?.id}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-warn/30 text-sm text-gray-700 shadow-sm"
                            >
                              <span className="text-base">{ing?.emoji}</span>
                              {ing?.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="bg-fresh/10 border border-fresh/20 rounded-2xl p-4">
                        <div className="flex items-center gap-2 text-fresh-dark text-sm font-medium">
                          <span className="text-lg">🎉</span>
                          食材齐全，马上开整！
                        </div>
                      </div>
                    )}

                    <div className="mt-5 pt-4 border-t border-cream-200 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">🍳</span>
                        <span className="font-display text-gray-600">料理残局拯救站</span>
                      </div>
                      <div className="text-xs text-gray-400">
                        你的冰箱救星
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-2">
              <button
                onClick={handleSaveImage}
                disabled={saving}
                className="flex-1 btn-primary !py-3.5"
              >
                {saving ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    保存中...
                  </>
                ) : (
                  <>
                    <Download size={18} />
                    保存图片
                  </>
                )}
              </button>
              <button
                onClick={handleCopyText}
                className="flex-1 btn-secondary !py-3.5"
              >
                {copied ? (
                  <>
                    <Check size={18} className="text-fresh-dark" />
                    <span className="text-fresh-dark">已复制</span>
                  </>
                ) : (
                  <>
                    <Copy size={18} />
                    复制文案
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function ShareButton({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-brand-500 to-brand-400 text-white text-xs font-medium shadow-soft hover:shadow-md transition-all"
    >
      <Share2 size={14} />
      分享
    </motion.button>
  );
}
