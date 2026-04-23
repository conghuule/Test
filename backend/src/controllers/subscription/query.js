import prisma from "../../lib/prisma.js";
import { MESSAGES } from "../../constants/messages.js";

async function getSubscriptionById(req, res, next) {
  try {
    const id = Number(req.params.id);
    const subscription = await prisma.subscription.findUnique({
      where: { id },
      include: { student: true }
    });

    if (!subscription) {
      return res.status(404).json({ message: MESSAGES.SUBSCRIPTION_NOT_FOUND });
    }

    return res.json({
      id: subscription.id,
      student_id: subscription.studentId,
      package_name: subscription.packageName,
      total_sessions: subscription.totalSessions,
      used_sessions: subscription.usedSessions,
      remaining_sessions: subscription.totalSessions - subscription.usedSessions,
      start_date: subscription.startDate,
      end_date: subscription.endDate,
      student: subscription.student
    });
  } catch (error) {
    return next(error);
  }
}

const subscriptionQuery = {
  getSubscriptionById
};

export default subscriptionQuery;
