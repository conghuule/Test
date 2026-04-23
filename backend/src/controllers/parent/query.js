import prisma from "../../lib/prisma.js";
import { MESSAGES } from "../../constants/messages.js";

async function getParentById(req, res, next) {
  try {
    const id = Number(req.params.id);
    const parent = await prisma.parent.findUnique({
      where: { id },
      include: { students: true }
    });

    if (!parent) {
      return res.status(404).json({ message: MESSAGES.PARENT_NOT_FOUND });
    }

    return res.json(parent);
  } catch (error) {
    return next(error);
  }
}

async function listParents(_req, res, next) {
  try {
    const parents = await prisma.parent.findMany({ orderBy: { id: "asc" } });
    return res.json(parents);
  } catch (error) {
    return next(error);
  }
}

const parentQuery = {
  getParentById,
  listParents
};

export default parentQuery;
