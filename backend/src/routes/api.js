import express from "express";
import controllers from "../controllers/index.js";

const router = express.Router();

router.post("/parents", controllers.parent.mutation.createParent);
router.get("/parents/:id", controllers.parent.query.getParentById);
router.get("/parents", controllers.parent.query.listParents);

router.post("/students", controllers.student.mutation.createStudent);
router.get("/students/:id", controllers.student.query.getStudentById);
router.get("/students", controllers.student.query.listStudents);

router.post("/classes", controllers.class.mutation.createClass);
router.get("/classes", controllers.class.query.listClasses);
router.get("/registrations", controllers.class.query.listRegistrations);
router.post("/classes/:class_id/register", controllers.class.mutation.registerStudentToClass);
router.delete("/registrations/:id", controllers.class.mutation.cancelRegistration);

router.post("/subscriptions", controllers.subscription.mutation.createSubscription);
router.patch("/subscriptions/:id/use", controllers.subscription.mutation.useSubscriptionSession);
router.get("/subscriptions/:id", controllers.subscription.query.getSubscriptionById);

export default router;
