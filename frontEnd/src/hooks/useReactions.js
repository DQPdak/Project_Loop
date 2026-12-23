// Đường dẫn: src/hooks/useReactions.js
import { useCallback, useMemo } from "react";
import { useCustomEmojis } from "./useCustomEmojis";

const REACTION_TYPES = ["like", "love", "haha", "wow", "sad", "angry"];

export const useReactions = () => {
  const { emojiMap } = useCustomEmojis();

  const reactions = useMemo(
    () =>
      REACTION_TYPES.map((type) => ({
        type,
        icon: emojiMap?.[`emoji-${type}`],
      })),
    [emojiMap]
  );

  const getReactionByType = useCallback(
    (type) => reactions.find((r) => r.type === type) || null,
    [reactions]
  );

  return { reactions, getReactionByType };
};