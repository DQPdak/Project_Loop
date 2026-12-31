const passport = require("passport");
const createGoogleStrategy = require("./googleStrategy");
const createFacebookStrategy = require("./facebookStrategy");

// Đăng ký 2 "driver" vào chung 1 instance passport, gắn với tên "google" và "facebook".
// Gom tại 1 file duy nhất để BackEnd/index.js chỉ cần import 1 dòng require("./config/passport"),
// và sau này muốn thêm GitHub/Apple chỉ cần thêm 1 file strategy rồi đăng ký thêm ở đây.
passport.use("google", createGoogleStrategy());
passport.use("facebook", createFacebookStrategy());

module.exports = passport;