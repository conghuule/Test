export const MESSAGES = {
  INTERNAL_ERROR: "Internal server error",
  REQUIRED_PARENT_FIELDS: "name, phone, email are required",
  REQUIRED_STUDENT_FIELDS: "name, dob, gender, current_grade, parent_id are required",
  REQUIRED_CLASS_FIELDS:
    "name, subject, day_of_week, time_slot, teacher_name, max_students are required",
  REQUIRED_REGISTRATION_FIELDS: "student_id and scheduled_at are required",
  REQUIRED_SUBSCRIPTION_FIELDS:
    "student_id, package_name, start_date, end_date, total_sessions are required",
  INVALID_DAY_OF_WEEK: "Invalid day_of_week",
  INVALID_DAY_QUERY: "Invalid day query",
  INVALID_SCHEDULED_AT: "scheduled_at must be a valid ISO date",
  WEEKDAY_MISMATCH: "scheduled_at weekday does not match class day_of_week",
  CLASS_FULL: "Class is full for this time",
  TIME_SLOT_CONFLICT: "Student already has another class in the same time slot",
  NO_VALID_SUBSCRIPTION: "No active subscription with remaining sessions",
  DUPLICATE_REGISTRATION: "Duplicate registration",
  SUBSCRIPTION_EXPIRED: "Subscription has expired",
  NO_REMAINING_SESSIONS: "No remaining sessions",
  REGISTRATION_CANCELLED: "Registration cancelled",
  PARENT_EMAIL_EXISTS: "Parent email already exists",
  PARENT_NOT_FOUND: "Parent not found",
  STUDENT_NOT_FOUND: "Student not found",
  CLASS_NOT_FOUND: "Class not found",
  REGISTRATION_NOT_FOUND: "Registration not found",
  SUBSCRIPTION_NOT_FOUND: "Subscription not found"
};
