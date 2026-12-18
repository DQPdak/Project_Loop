const CLOUDINARY_URL_REGEX = /^https:\/\/res\.cloudinary\.com\/.+/i;
const EMOJI_CODE_REGEX = /^emoji-[a-zA-Z0-9_-]+$/;
const MAX_EMOJIS_PER_BATCH = 100;

const validateEmojiItems = (emojis, actionLabel = "thêm") => {
    if (!Array.isArray(emojis) || emojis.length < 1 || emojis.length > MAX_EMOJIS_PER_BATCH) {
        return { error: `Mỗi lần ${actionLabel} phải có từ 1 đến ${MAX_EMOJIS_PER_BATCH} emoji` };
    }

    const seenCodes = new Set();
    const validEmojis = [];

    for (let i = 0; i < emojis.length; i++) {
        const eName = typeof emojis[i]?.name === "string" ? emojis[i].name.trim() : "";
        const eCode = typeof emojis[i]?.code === "string" ? emojis[i].code.trim() : "";
        const eUrl = typeof emojis[i]?.imageUrl === "string" ? emojis[i].imageUrl.trim() : "";

        if (eName.length < 1 || eName.length > 50) {
            return { error: `Tên emoji thứ ${i + 1} phải từ 1 đến 50 ký tự` };
        }
        if (!EMOJI_CODE_REGEX.test(eCode)) {
            return { error: `Mã emoji thứ ${i + 1} phải có dạng emoji-ten (không dấu, không khoảng trắng)` };
        }
        if (seenCodes.has(eCode)) {
            return { error: `Mã emoji "${eCode}" bị trùng trong danh sách` };
        }
        if (!CLOUDINARY_URL_REGEX.test(eUrl)) {
            return { error: `Ảnh emoji thứ ${i + 1} không hợp lệ` };
        }

        seenCodes.add(eCode);
        validEmojis.push({ name: eName, code: eCode, imageUrl: eUrl });
    }

    return { data: validEmojis };
};

exports.MAX_EMOJIS_PER_PACK = MAX_EMOJIS_PER_BATCH;
exports.validateEmojiItems = validateEmojiItems;

exports.validateEmojiPackInput = (body) => {
    const { name, description, coverImage, emojis } = body || {};

    const cleanPackName = typeof name === "string" ? name.trim() : "";
    if (cleanPackName.length < 2 || cleanPackName.length > 50) {
        return { error: "Tên gói Emoji phải từ 2 đến 50 ký tự" };
    }

    const cleanDesc = typeof description === "string" ? description.trim() : "";
    if (cleanDesc.length > 200) {
        return { error: "Mô tả gói Emoji tối đa 200 ký tự" };
    }

    const { error, data: validEmojis } = validateEmojiItems(emojis, "tạo gói");
    if (error) {
        return { error };
    }

    const cleanCover =
        typeof coverImage === "string" && CLOUDINARY_URL_REGEX.test(coverImage.trim())
            ? coverImage.trim()
            : validEmojis[0].imageUrl;

    return {
        data: {
            name: cleanPackName,
            description: cleanDesc,
            coverImage: cleanCover,
            emojis: validEmojis,
        },
    };
};