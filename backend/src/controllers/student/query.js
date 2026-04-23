import prisma from "../../lib/prisma.js";
import { MESSAGES } from "../../constants/messages.js";

async function getStudentById(req, res, next) {
  try {
    const id = Number(req.params.id);
    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        parent: true,
        subscriptions: true,
        registrations: {
          include: { class: true }
        }
      }
    });

    if (!student) {
      return res.status(404).json({ message: MESSAGES.STUDENT_NOT_FOUND });
    }

    return res.json(student);
  } catch (error) {
    return next(error);
  }
}

async function listStudents(_req, res, next) {
  try {
    const students = await prisma.student.findMany({
      include: { parent: true },
      orderBy: { id: "asc" }
    });

    return res.json(students);
  } catch (error) {
    return next(error);
  }
}

const studentQuery = {
  getStudentById,
  listStudents
};

export default studentQuery;
