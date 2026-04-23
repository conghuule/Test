import dayjs from "dayjs";
import prisma from "../../lib/prisma.js";
import { MESSAGES } from "../../constants/messages.js";

async function createSubscription(req, res, next) {
  try {
    const { student_id, package_name, start_date, end_date, total_sessions } = req.body;
    if (!student_id || !package_name || !start_date || !end_date || !total_sessions) {
      return res.status(400).json({ message: MESSAGES.REQUIRED_SUBSCRIPTION_FIELDS });
    }

    const studentId = Number(student_id);
    const student = await prisma.student.findUnique({ where: { id: studentId } });
    if (!student) {
      return res.status(404).json({ message: MESSAGES.STUDENT_NOT_FOUND });
    }

    const subscription = await prisma.subscription.create({
      data: {
        studentId,
        packageName: package_name,
        startDate: new Date(start_date),
        endDate: new Date(end_date),
        totalSessions: Number(total_sessions)
      }
    });

    return res.status(201).json(subscription);
  } catch (error) {
    return next(error);
  }
}

async function useSubscriptionSession(req, res, next) {
  try {
    const id = Number(req.params.id);
    const subscription = await prisma.subscription.findUnique({ where: { id } });

    if (!subscription) {
      return res.status(404).json({ message: MESSAGES.SUBSCRIPTION_NOT_FOUND });
    }

    if (dayjs().isAfter(dayjs(subscription.endDate))) {
      return res.status(400).json({ message: MESSAGES.SUBSCRIPTION_EXPIRED });
    }

    if (subscription.usedSessions >= subscription.totalSessions) {
      return res.status(400).json({ message: MESSAGES.NO_REMAINING_SESSIONS });
    }

    const updated = await prisma.subscription.update({
      where: { id },
      data: { usedSessions: { increment: 1 } }
    });

    return res.json(updated);
  } catch (error) {
    return next(error);
  }
}

const subscriptionMutation = {
  createSubscription,
  useSubscriptionSession
};

export default subscriptionMutation;
