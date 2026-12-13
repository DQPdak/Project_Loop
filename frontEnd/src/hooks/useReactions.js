// Đường dẫn: src/hooks/useReactions.js
import { useCallback, useMemo } from "react";
import { useCustomEmojis } from "./useCustomEmojis";

const REACTION_TYPES = ["like", "love", "haha", "wow", "sad", "angry"];

const FALLBACK_ICONS = {
  like: require("../asset/images/emojis/emoji-like.png"),
  love: require("../asset/images/emojis/emoji-love.png"),
  haha: require("../asset/images/emojis/emoji-haha.png"),
  wow: require("../asset/images/emojis/emoji-wow.png"),
  sad: require("../asset/images/emojis/emoji-sad.png"),
  angry: require("../asset/images/emojis/emoji-angry.png"),
};

export const useReactions = () => {
  const { emojiMap } = useCustomEmojis();

  const reactions = useMemo(
    () =>
      REACTION_TYPES.map((type) => ({
        type,
        icon: emojiMap?.[`emoji-${type}`] || FALLBACK_ICONS[type],
      })),
    [emojiMap]
  );

  const getReactionByType = useCallback(
    (type) => reactions.find((r) => r.type === type) || null,
    [reactions]
  );

  return { reactions, getReactionByType };
};