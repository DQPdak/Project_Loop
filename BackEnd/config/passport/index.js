const passport = require("passport");
const createGoogleStrategy = require("./googleStrategy");
const createFacebookStrategy = require("./facebookStrategy");

passport.use("google", createGoogleStrategy());
passport.use("facebook", createFacebookStrategy());

module.exports = passport;