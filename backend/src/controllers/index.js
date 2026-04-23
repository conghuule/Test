import classController from "./class/index.js";
import parentController from "./parent/index.js";
import studentController from "./student/index.js";
import subscriptionController from "./subscription/index.js";

const controllers = {
  class: classController,
  parent: parentController,
  student: studentController,
  subscription: subscriptionController
};

export default controllers;
