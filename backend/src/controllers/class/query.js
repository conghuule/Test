import prisma from "../../lib/prisma.js";
import { WEEKDAYS } from "../../constants/weekdays.js";
import { MESSAGES } from "../../constants/messages.js";

async function listClasses(req, res, next) {
  try {
    const { day } = req.query;
    const where = {};

    if (day) {
      const normalizedDay = String(day).toUpperCase();
      if (!WEEKDAYS.includes(normalizedDay)) {
        return res.status(400).json({ message: MESSAGES.INVALID_DAY_QUERY });
      }
      where.dayOfWeek = normalizedDay;
    }

    const classes = await prisma.class.findMany({
      where,
      orderBy: [{ dayOfWeek: "asc" }, { timeSlot: "asc" }]
    });

    return res.json(classes);
  } catch (error) {
    return next(error);
  }
}

async function listRegistrations(_req, res, next) {
  try {
    const registrations = await prisma.classRegistration.findMany({
      include: {
        class: true,
        student: true
      },
      orderBy: [{ scheduledAt: "asc" }, { id: "asc" }]
    });

    return res.json(registrations);
  } catch (error) {
    return next(error);
  }
}

const classQuery = {
  listClasses,
  listRegistrations
};

export default classQuery;
