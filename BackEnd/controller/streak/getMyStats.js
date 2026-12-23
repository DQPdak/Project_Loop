const UserStreak = require("../../model/UserStreak.Model");
const User = require("../../model/User.Model");
const { getOrCreateStreak } = require("../../utils/streakHelper");
const { DAILY_TASKS, WEEKLY_TASKS } = require("../../utils/taskDefinitions");

/**
 * GET /api/streak/my-stats
 * Trả về: điểm hôm nay, tổng điểm, điểm tháng, ngân khố, xếp hạng, danh sách nhiệm vụ
 */
exports.getMyStats = async (req, res) => {
  try {
    const userId = req.user.id;
    const [streak, user] = await Promise.all([
      getOrCreateStreak(userId),
      User.findById(userId).select("coins").lean(),
    ]);

    const todayPoints = [...DAILY_TASKS, ...WEEKLY_TASKS]
      .filter((t) => {
        if (DAILY_TASKS.find((d) => d.id === t.id)) {
          return streak.completedDailyTasks.includes(t.id);
        }
        return streak.completedWeeklyTasks.includes(t.id);
      })
      .reduce((sum, t) => sum + t.points, 0);

    const rank =
      (await UserStreak.countDocuments({
        totalPoints: { $gt: streak.totalPoints },
      })) + 1;

    const dailyWithStatus = DAILY_TASKS.map((t) => ({
      ...t,
      completed: streak.completedDailyTasks.includes(t.id),
    }));
    const weeklyWithStatus = WEEKLY_TASKS.map((t) => ({
      ...t,
      completed: streak.completedWeeklyTasks.includes(t.id),
    }));

    return res.json({
      success: true,
      data: {
        totalPoints: streak.totalPoints,
        monthlyPoints: streak.monthlyPoints,
        coins: user?.coins ?? 0,
        todayPoints,
        rank,
        dailyTasks: dailyWithStatus,
        weeklyTasks: weeklyWithStatus,
      },
    });
  } catch (err) {
    console.error("getMyStats error:", err);
    return res.status(500).json({ success: false, message: "Lỗi server" });
  }
};