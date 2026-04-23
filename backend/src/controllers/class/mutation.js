import dayjs from "dayjs";
import prisma from "../../lib/prisma.js";
import { WEEKDAYS } from "../../constants/weekdays.js";
import { MESSAGES } from "../../constants/messages.js";
import { toWeekdayKey } from "../../utils/date.js";
import {
  findRefundableSubscription,
  getValidSubscription
} from "../../services/subscriptionService.js";

async function createClass(req, res, next) {
  try {
    const { name, subject, day_of_week, time_slot, teacher_name, max_students } = req.body;
    if (!name || !subject || !day_of_week || !time_slot || !teacher_name || !max_students) {
      return res.status(400).json({ message: MESSAGES.REQUIRED_CLASS_FIELDS });
    }

    const normalizedDay = String(day_of_week).toUpperCase();
    if (!WEEKDAYS.includes(normalizedDay)) {
      return res.status(400).json({ message: MESSAGES.INVALID_DAY_OF_WEEK });
    }

    const newClass = await prisma.class.create({
      data: {
        name,
        subject,
        dayOfWeek: normalizedDay,
        timeSlot: time_slot,
        teacherName: teacher_name,
        maxStudents: Number(max_students)
      }
    });

    return res.status(201).json(newClass);
  } catch (error) {
    return next(error);
  }
}

async function registerStudentToClass(req, res, next) {
  try {
    const classId = Number(req.params.class_id);
    const { student_id, scheduled_at } = req.body;

    if (!student_id || !scheduled_at) {
      return res.status(400).json({ message: MESSAGES.REQUIRED_REGISTRATION_FIELDS });
    }

    const studentId = Number(student_id);
    const scheduledAt = dayjs(scheduled_at);
    if (!scheduledAt.isValid()) {
      return res.status(400).json({ message: MESSAGES.INVALID_SCHEDULED_AT });
    }

    const [klass, student] = await Promise.all([
      prisma.class.findUnique({ where: { id: classId } }),
      prisma.student.findUnique({ where: { id: studentId } })
    ]);

    if (!klass) {
      return res.status(404).json({ message: MESSAGES.CLASS_NOT_FOUND });
    }
    if (!student) {
      return res.status(404).json({ message: MESSAGES.STUDENT_NOT_FOUND });
    }

    const scheduleDate = scheduledAt.toDate();
    if (toWeekdayKey(scheduleDate) !== klass.dayOfWeek) {
      return res.status(400).json({ message: MESSAGES.WEEKDAY_MISMATCH });
    }

    const classCount = await prisma.classRegistration.count({
      where: {
        classId,
        scheduledAt: scheduleDate
      }
    });

    if (classCount >= klass.maxStudents) {
      return res.status(400).json({ message: MESSAGES.CLASS_FULL });
    }

    const conflict = await prisma.classRegistration.findFirst({
      where: {
        studentId,
        scheduledAt: scheduleDate,
        class: {
          dayOfWeek: klass.dayOfWeek,
          timeSlot: klass.timeSlot
        }
      },
      include: { class: true }
    });

    if (conflict) {
      return res.status(400).json({ message: MESSAGES.TIME_SLOT_CONFLICT });
    }

    const subscription = await getValidSubscription(studentId, scheduleDate);
    if (!subscription) {
      return res.status(400).json({ message: MESSAGES.NO_VALID_SUBSCRIPTION });
    }

    const result = await prisma.$transaction(async (tx) => {
      const created = await tx.classRegistration.create({
        data: {
          classId,
          studentId,
          scheduledAt: scheduleDate
        },
        include: { class: true, student: true }
      });

      await tx.subscription.update({
        where: { id: subscription.id },
        data: { usedSessions: { increment: 1 } }
      });

      return created;
    });

    return res.status(201).json(result);
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({ message: MESSAGES.DUPLICATE_REGISTRATION });
    }
    return next(error);
  }
}

async function cancelRegistration(req, res, next) {
  try {
    const id = Number(req.params.id);
    const registration = await prisma.classRegistration.findUnique({
      where: { id },
      include: { student: true }
    });

    if (!registration) {
      return res.status(404).json({ message: MESSAGES.REGISTRATION_NOT_FOUND });
    }

    const hoursDiff = dayjs(registration.scheduledAt).diff(dayjs(), "hour", true);
    const canRefund = hoursDiff > 24;

    await prisma.$transaction(async (tx) => {
      await tx.classRegistration.delete({ where: { id } });

      if (!canRefund) {
        return;
      }

      const subscription = await findRefundableSubscription(
        tx,
        registration.studentId,
        registration.scheduledAt
      );

      if (subscription) {
        await tx.subscription.update({
          where: { id: subscription.id },
          data: { usedSessions: { decrement: 1 } }
        });
      }
    });

    return res.json({
      message: MESSAGES.REGISTRATION_CANCELLED,
      refunded_session: canRefund
    });
  } catch (error) {
    return next(error);
  }
}

const classMutation = {
  createClass,
  registerStudentToClass,
  cancelRegistration
};

export default classMutation;
