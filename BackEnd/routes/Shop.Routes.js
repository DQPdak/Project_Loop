const express = require("express");
const router = express.Router();
const { getShopItems } = require("../controller/shop/getShopItems");
const { getStickerByPackId } = require("../controller/shop/getStickerbyPackId");
const { buySticker } = require("../controller/shop/buySticker");
const { createStickerPack } = require("../controller/shop/createSticker");
const { getStickerOwned } = require("../controller/shop/getStickerOwned");
const { getAdminShopItems } = require("../controller/shop/getAdminShopItems");
const { updateStickerPack } = require("../controller/shop/updateStickerPack");
const { updateSticker } = require("../controller/shop/updateSticker");
const { setStickerDeleted } = require("../controller/shop/setStickerDeleted");
const { setStickerPackDeleted } = require("../controller/shop/setStickerPackDeleted");
const authorize = require("../middleware/authorize");
const Authorization = require("../middleware/Authorization");
const { addStickersToPack } = require("../controller/shop/addStickersToPack");
const { createFreeStickerPack } = require("../controller/shop/createFreeStickerPack");

router.get("/packs", Authorization, authorize("user", "admin"), getShopItems);
router.get("/packs/:packId/stickers", Authorization, authorize("user", "admin"), getStickerByPackId);
router.post("/create-pack", Authorization, authorize("admin"), createStickerPack);
router.post("/buy", Authorization, authorize("user", "admin"), buySticker);
router.get("/my-Sticker", Authorization, authorize("user"), getStickerOwned)
router.get("/admin/packs", Authorization, authorize("admin"), getAdminShopItems);
router.patch("/packs/:packId", Authorization, authorize("admin"), updateStickerPack);
router.patch("/packs/:packId/delete", Authorization, authorize("admin"), setStickerPackDeleted(true));
router.patch("/packs/:packId/restore", Authorization, authorize("admin"), setStickerPackDeleted(false));
router.post("/create-free-pack", Authorization, authorize("admin"), createFreeStickerPack);
router.patch("/stickers/:id", Authorization, authorize("admin"), updateSticker);
router.patch("/stickers/:id/delete", Authorization, authorize("admin"), setStickerDeleted(true));
router.patch("/stickers/:id/restore", Authorization, authorize("admin"), setStickerDeleted(false));
router.post("/packs/:packId/stickers", Authorization, authorize("admin"), addStickersToPack);

module.exports = router;