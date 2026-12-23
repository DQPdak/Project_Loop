import React, { useCallback } from "react";
import { useCustomEmojis } from "./useCustomEmojis";

export const useEmojiParser = () => {
  const { emojiMap } = useCustomEmojis();

  const parseEmojis = useCallback(
    (text, conversation) => {
      if (!text) return null;

      const textWithoutSpaces = text.replace(/\s+/g, "");
      const isOnlyEmojis =
        textWithoutSpaces.length > 0 &&
        /^(\[emoji-[a-zA-Z0-9_-]+\])+$/.test(textWithoutSpaces);

      let emojiSize = "26px";
      let emojimagin = "0 2px";
      if (!conversation && isOnlyEmojis) {
        emojiSize = "48px";
        emojimagin = "0 4px";
      }

      const regex = /(\[emoji-[a-zA-Z0-9_-]+\])/g;
      const parts = text.split(regex);

      return parts.map((part, index) => {
        if (part.startsWith("[") && part.endsWith("]")) {
          const emojiCode = part.slice(1, -1);

          // 1. Ưu tiên lấy URL từ API (Database)
          let imageSrc = emojiMap?.[emojiCode];

          // 2. Fallback về asset tĩnh nếu là tin nhắn cũ chưa đưa lên DB
          if (!imageSrc) {
            try {
              imageSrc = require(`../asset/images/emojis/${emojiCode}.png`);
            } catch (err) {
              return <span key={index}>{part}</span>;
            }
          }

          return (
            <img
              key={index}
              src={imageSrc}
              alt={emojiCode}
              style={{
                width: emojiSize,
                height: emojiSize,
                verticalAlign: "middle",
                margin: emojimagin,
              }}
            />
          );
        }

        if (part === "\n") {
          return <br key={index} />;
        }

        return <span key={index}>{part}</span>;
      });
    },
    [emojiMap]
  );

  return { parseEmojis };
};