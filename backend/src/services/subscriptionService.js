import prisma from "../lib/prisma.js";

export async function getValidSubscription(studentId, atDate) {
  const subscription = await prisma.subscription.findFirst({
    where: {
      studentId,
      startDate: { lte: atDate },
      endDate: { gte: atDate }
    },
    orderBy: { endDate: "asc" }
  });

  if (!subscription || subscription.usedSessions >= subscription.totalSessions) {
    return null;
  }

  return subscription;
}

export async function findRefundableSubscription(tx, studentId, scheduledAt) {
  return tx.subscription.findFirst({
    where: {
      studentId,
      startDate: { lte: scheduledAt },
      endDate: { gte: scheduledAt },
      usedSessions: { gt: 0 }
    },
    orderBy: { endDate: "asc" }
  });
}
