const CLOUDINARY_URL_REGEX = /^https:\/\/res\.cloudinary\.com\/.+/i;
const MAX_PRICE = 100000;
const MAX_PACK_STICKERS = 50;

const validateStickerItems = (
    stickers,
    countError = `Mỗi lần thêm phải có từ 1 đến ${MAX_PACK_STICKERS} tấm sticker`
) => {
    if (!Array.isArray(stickers) || stickers.length < 1 || stickers.length > MAX_PACK_STICKERS) {
        return { error: countError };
    }

    const validStickers = [];
    for (let i = 0; i < stickers.length; i++) {
        const sName = typeof stickers[i]?.name === "string" ? stickers[i].name.trim() : "";
        const sUrl = typeof stickers[i]?.imageUrl === "string" ? stickers[i].imageUrl.trim() : "";

        if (sName.length < 2 || sName.length > 50) {
            return { error: `Tên sticker thứ ${i + 1} phải từ 2 đến 50 ký tự` };
        }
        if (!CLOUDINARY_URL_REGEX.test(sUrl)) {
            return { error: `Ảnh sticker thứ ${i + 1} không hợp lệ` };
        }
        validStickers.push({ name: sName, imageUrl: sUrl });
    }

    return { data: validStickers };
};
exports.MAX_PACK_STICKERS = MAX_PACK_STICKERS;
exports.validateStickerItems = validateStickerItems;

const validateFreeStickerPackInput = (data) => {
    const { name, coverImage, description, stickers } = data || {};

    const cleanPackName = typeof name === "string" ? name.trim() : "";
    if (cleanPackName.length < 2 || cleanPackName.length > 50) {
        return { error: "Tên bộ Sticker phải từ 2 đến 50 ký tự" };
    }

    const cleanDes = typeof description === "string" ? description.trim() : "";
    if (cleanDes.length > 200) {
        return { error: "Mô tả sticker tối đa 200 ký tự" };
    }

    const { error, data: validStickers } = validateStickerItems(
        stickers,
        `Một bộ sticker phải có từ 1 đến ${MAX_PACK_STICKERS} tấm`
    );
    if (error) {
        return { error };
    }

    const cleanCover =
        typeof coverImage === "string" && CLOUDINARY_URL_REGEX.test(coverImage.trim())
            ? coverImage.trim()
            : validStickers[0].imageUrl;

    return {
        data: {
            name: cleanPackName,
            description: cleanDes,
            coverImage: cleanCover,
            stickers: validStickers,
        },
    };
}

exports.validateFreeStickerPackInput = validateFreeStickerPackInput;

exports.validateStickerPackInput = (body) => {
    const { name, coverImage, price, description, stickers } = body || {};

    const { error, data } = validateFreeStickerPackInput({
        name,
        coverImage,
        description,
        stickers,
    });
    if (error) {
        return { error };
    }

    if (
        price === undefined ||
        price === null ||
        price === "" ||
        typeof price === "boolean"
    ) {
        return { error: "Vui lòng nhập giá bộ Sticker hợp lệ" };
    }

    const parsedPrice = Number(price);
    if (
        !Number.isFinite(parsedPrice) ||
        !Number.isInteger(parsedPrice) ||
        parsedPrice < 0 ||
        parsedPrice > MAX_PRICE
    ) {
        return { error: `Giá sticker phải là số nguyên từ 0 đến ${MAX_PRICE.toLocaleString()}` };
    }

    return {
        data: {
            ...data,
            price: parsedPrice,
        },
    };
};