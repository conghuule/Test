import { useEffect, useMemo, useState } from "react";
import ParentForm from "./components/forms/ParentForm";
import RegistrationForm from "./components/forms/RegistrationForm";
import StudentForm from "./components/forms/StudentForm";
import WeeklySchedule from "./components/schedule/WeeklySchedule";
import EntityTable from "./components/tables/EntityTable";
import StatusNotice from "./components/ui/StatusNotice";
import {
  DEFAULT_PARENT_FORM,
  DEFAULT_REGISTRATION_FORM,
  DEFAULT_STUDENT_FORM
} from "./constants/forms";
import { WEEKDAYS } from "./constants/weekdays";
import {
  cancelRegistration,
  createParent,
  createStudent,
  fetchDashboardData,
  registerStudentToClass
} from "./services/lmsApi";

export default function App() {
  const [parents, setParents] = useState([]);
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [parentForm, setParentForm] = useState(DEFAULT_PARENT_FORM);
  const [studentForm, setStudentForm] = useState(DEFAULT_STUDENT_FORM);
  const [registrationForm, setRegistrationForm] = useState(DEFAULT_REGISTRATION_FORM);

  const classByDay = useMemo(() => {
    return WEEKDAYS.reduce((acc, day) => {
      acc[day] = classes.filter((item) => item.dayOfWeek === day);
      return acc;
    }, {});
  }, [classes]);

  const totalCapacity = useMemo(
    () => classes.reduce((total, klass) => total + Number(klass.maxStudents || 0), 0),
    [classes]
  );

  const parentColumns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name" },
    { key: "phone", label: "Phone" },
    { key: "email", label: "Email" }
  ];

  const studentColumns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Name" },
    { key: "gender", label: "Gender" },
    { key: "currentGrade", label: "Grade" },
    {
      key: "parent",
      label: "Parent",
      render: (student) => student.parent?.name || "-"
    }
  ];

  const classColumns = [
    { key: "id", label: "ID" },
    { key: "name", label: "Class" },
    { key: "subject", label: "Subject" },
    { key: "dayOfWeek", label: "Day" },
    { key: "timeSlot", label: "Time" },
    { key: "teacherName", label: "Teacher" },
    { key: "maxStudents", label: "Capacity" }
  ];

  const registrationColumns = [
    { key: "id", label: "ID" },
    {
      key: "student",
      label: "Student",
      render: (registration) => `${registration.student?.name || "-"} (#${registration.studentId})`
    },
    {
      key: "class",
      label: "Class",
      render: (registration) => `${registration.class?.name || "-"} (#${registration.classId})`
    },
    {
      key: "scheduledAt",
      label: "Scheduled At",
      render: (registration) =>
        registration.scheduledAt ? new Date(registration.scheduledAt).toLocaleString() : "-"
    },
    {
      key: "actions",
      label: "Action",
      render: (registration) => (
        <button type="button" onClick={() => handleCancelRegistration(registration.id)}>
          Cancel
        </button>
      )
    }
  ];

  async function loadData() {
    try {
      const [parentData, studentData, classData, registrationData] = await fetchDashboardData();

      setParents(parentData);
      setStudents(studentData);
      setClasses(classData);
      setRegistrations(registrationData);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleCreateParent(event) {
    event.preventDefault();
    try {
      await createParent(parentForm);
      setParentForm(DEFAULT_PARENT_FORM);
      setMessage("Created parent successfully");
      setError("");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateStudent(event) {
    event.preventDefault();
    try {
      await createStudent({ ...studentForm, parent_id: Number(studentForm.parent_id) });
      setStudentForm(DEFAULT_STUDENT_FORM);
      setMessage("Created student successfully");
      setError("");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleRegister(event) {
    event.preventDefault();
    try {
      await registerStudentToClass(registrationForm.class_id, {
        student_id: Number(registrationForm.student_id),
        scheduled_at: registrationForm.scheduled_at
      });
      setMessage("Registration created successfully");
      setError("");
      setRegistrationForm(DEFAULT_REGISTRATION_FORM);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCancelRegistration(registrationId) {
    try {
      await cancelRegistration(registrationId);
      setMessage("Registration cancelled successfully");
      setError("");
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <span className="eyebrow">Learning Center Dashboard</span>
        <h1>Mini LMS Command Hub</h1>
        <p>Manage registration flow, data quality, and weekly operations from one modern workspace.</p>
      </header>

      <section className="stats-grid">
        <article className="stat-card">
          <p>Total Parents</p>
          <strong>{parents.length}</strong>
        </article>
        <article className="stat-card">
          <p>Total Students</p>
          <strong>{students.length}</strong>
        </article>
        <article className="stat-card">
          <p>Total Classes</p>
          <strong>{classes.length}</strong>
        </article>
        <article className="stat-card">
          <p>Total Capacity</p>
          <strong>{totalCapacity}</strong>
        </article>
      </section>

      <section className="panel-grid">
        <ParentForm value={parentForm} onChange={setParentForm} onSubmit={handleCreateParent} />
        <StudentForm
          value={studentForm}
          parents={parents}
          onChange={setStudentForm}
          onSubmit={handleCreateStudent}
        />
        <RegistrationForm
          value={registrationForm}
          students={students}
          classes={classes}
          onChange={setRegistrationForm}
          onSubmit={handleRegister}
        />
      </section>

      <StatusNotice message={message} error={error} />

      <section className="table-grid">
        <EntityTable title="Parents" columns={parentColumns} rows={parents} emptyText="No parents found" />
        <EntityTable title="Students" columns={studentColumns} rows={students} emptyText="No students found" />
        <EntityTable title="Classes" columns={classColumns} rows={classes} emptyText="No classes found" />
      </section>

      <section className="table-grid table-grid-single">
        <EntityTable
          title="Registrations"
          columns={registrationColumns}
          rows={registrations}
          emptyText="No registrations found"
        />
      </section>

      <WeeklySchedule classByDay={classByDay} />
    </div>
  );
}
