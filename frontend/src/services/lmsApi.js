import { request } from "./apiClient";

export function fetchDashboardData() {
  return Promise.all([
    request("/api/parents"),
    request("/api/students"),
    request("/api/classes"),
    request("/api/registrations")
  ]);
}

export function createParent(payload) {
  return request("/api/parents", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function createStudent(payload) {
  return request("/api/students", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function registerStudentToClass(classId, payload) {
  return request(`/api/classes/${classId}/register`, {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function listRegistrations() {
  return request("/api/registrations");
}

export function cancelRegistration(registrationId) {
  return request(`/api/registrations/${registrationId}`, {
    method: "DELETE"
  });
}
