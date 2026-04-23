import prisma from "../../lib/prisma.js";
import { MESSAGES } from "../../constants/messages.js";

async function createStudent(req, res, next) {
  try {
    const { name, dob, gender, current_grade, parent_id } = req.body;
    if (!name || !dob || !gender || !current_grade || !parent_id) {
      return res.status(400).json({ message: MESSAGES.REQUIRED_STUDENT_FIELDS });
    }

    const parentId = Number(parent_id);
    const parent = await prisma.parent.findUnique({ where: { id: parentId } });
    if (!parent) {
      return res.status(404).json({ message: MESSAGES.PARENT_NOT_FOUND });
    }

    const student = await prisma.student.create({
      data: {
        name,
        dob: new Date(dob),
        gender,
        currentGrade: current_grade,
        parentId
      }
    });

    return res.status(201).json(student);
  } catch (error) {
    return next(error);
  }
}

const studentMutation = {
  createStudent
};

export default studentMutation;
