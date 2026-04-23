import prisma from "../../lib/prisma.js";
import { MESSAGES } from "../../constants/messages.js";

async function createParent(req, res, next) {
  try {
    const { name, phone, email } = req.body;
    if (!name || !phone || !email) {
      return res.status(400).json({ message: MESSAGES.REQUIRED_PARENT_FIELDS });
    }

    const parent = await prisma.parent.create({ data: { name, phone, email } });
    return res.status(201).json(parent);
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({ message: MESSAGES.PARENT_EMAIL_EXISTS });
    }
    return next(error);
  }
}

const parentMutation = {
  createParent
};

export default parentMutation;
