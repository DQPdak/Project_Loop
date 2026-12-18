const express = require("express");
const router = express.Router();
const Authorization = require("../middleware/Authorization");
const authorize = require("../middleware/authorize");
const { createEmojiPack } = require("../controller/emoji/createEmojiPack");
const { getActiveEmojis } = require("../controller/emoji/getActiveEmojis");
const { getAdminEmojis } = require("../controller/emoji/getAdminEmojis");
const { setEmojiDeleted } = require("../controller/emoji/setEmojiDeleted");
const { setPackDeleted } = require("../controller/emoji/setPackDeleted");
const { updateEmojiPack } = require("../controller/emoji/updateEmojiPack");
const { updateEmoji } = require("../controller/emoji/updateEmoji");
const { addEmojisToPack } = require("../controller/emoji/addEmojisToPack");
// User & Admin lấy danh sách emoji đang hoạt động
router.get("/", Authorization, authorize("user", "admin"), getActiveEmojis);

// Admin quản lý
router.get("/admin", Authorization, authorize("admin"), getAdminEmojis);
router.post("/create-pack", Authorization, authorize("admin"), createEmojiPack);

router.patch("/:id/delete", Authorization, authorize("admin"), setEmojiDeleted(true));
router.patch("/:id/restore", Authorization, authorize("admin"), setEmojiDeleted(false));

router.patch("/pack/:id/delete", Authorization, authorize("admin"), setPackDeleted(true));
router.patch("/pack/:id/restore", Authorization, authorize("admin"), setPackDeleted(false));
router.patch("/pack/:id", Authorization, authorize("admin"), updateEmojiPack);
router.patch("/:id", Authorization, authorize("admin"), updateEmoji);
router.post("/pack/:id/emojis", Authorization, authorize("admin"), addEmojisToPack);

module.exports = router;