const cron = require("node-cron");
const mongoose = require("mongoose");
const UserStreak = require("../model/UserStreak.Model");
const User = require("../model/User.Model");
const Counter = require("../model/Counter.model");

const getCurrentMonthNumber = () => {
    const now = new Date();
    return now.getFullYear() * 100 + (now.getMonth() + 1); // vd: 202612
};

const runMonthlyReward = async () => {
    const currentMonth = getCurrentMonthNumber();

    try {
        // 1. Kiểm tra tháng hiện tại đã phát thưởng chưa
        const state = await Counter.findOne({ name: "monthly_reward" });
        if (state?.seq === currentMonth) {
            return;
        }

        // 2. Lấy user có điểm tháng > 0, sắp xếp giảm dần
        const streaks = await UserStreak.find({ monthlyPoints: { $gt: 0 } }).sort({
            monthlyPoints: -1,
        });

        // 3. Trao thưởng Ngân khố
        for (let i = 0; i < streaks.length; i++) {
            const streak = streaks[i];
            let rewardCoins = 0;

            if (i === 0) rewardCoins = 5000;       // Top 1
            else if (i === 1) rewardCoins = 3000;  // Top 2
            else if (i === 2) rewardCoins = 2000;  // Top 3
            else if (i < 10) rewardCoins = 1000;   // Top 4 - 10
            else rewardCoins = 100;                // Có tham gia

            if (rewardCoins > 0) {
                await User.findByIdAndUpdate(streak.userId, {
                    $inc: { coins: rewardCoins },
                });
            }
        }

        // 4. Reset điểm tháng của tất cả user về 0
        await UserStreak.updateMany({}, { $set: { monthlyPoints: 0 } });

        // 5. Lưu dấu mốc tháng đã phát thưởng xong
        await Counter.findOneAndUpdate(
            { name: "monthly_reward" },
            { $set: { seq: currentMonth } },
            { upsert: true }
        );

        console.log(
            `✅ Đã phát thưởng Ngân khố tháng ${currentMonth} cho ${streaks.length} người dùng.`
        );
    } catch (error) {
        console.error("Lỗi khi chạy monthly reward:", error);
    }
};

const startMonthlyCron = () => {
    // Chạy bù ngay khi MongoDB kết nối xong (nếu tháng này chưa phát)
    if (mongoose.connection.readyState === 1) {
        runMonthlyReward();
    } else {
        mongoose.connection.once("open", runMonthlyReward);
    }

    // Lên lịch tự chạy vào 00:00 ngày 1 hàng tháng (giờ Việt Nam)
    cron.schedule("0 0 1 * *", runMonthlyReward, {
        timezone: "Asia/Ho_Chi_Minh",
    });
};

module.exports = startMonthlyCron;