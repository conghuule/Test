const WEEKDAY_TO_INDEX = {
  SUNDAY: 0,
  MONDAY: 1,
  TUESDAY: 2,
  WEDNESDAY: 3,
  THURSDAY: 4,
  FRIDAY: 5,
  SATURDAY: 6
};

function pad(value) {
  return String(value).padStart(2, "0");
}

function toDateTimeLocalString(date) {
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate())
  ].join("-") + `T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function parseStartTime(timeSlot = "") {
  const [start = "00:00"] = String(timeSlot).split("-");
  const [hours = 0, minutes = 0] = start.split(":").map(Number);

  return {
    hours: Number.isFinite(hours) ? hours : 0,
    minutes: Number.isFinite(minutes) ? minutes : 0
  };
}

function buildUpcomingSessions(klass, limit = 6) {
  if (!klass?.dayOfWeek || !klass?.timeSlot) {
    return [];
  }

  const targetDayIndex = WEEKDAY_TO_INDEX[klass.dayOfWeek];
  if (typeof targetDayIndex !== "number") {
    return [];
  }

  const { hours, minutes } = parseStartTime(klass.timeSlot);
  const sessions = [];
  const now = new Date();

  for (let offset = 0; sessions.length < limit && offset < 60; offset += 1) {
    const candidate = new Date(now);
    const diff = (targetDayIndex - candidate.getDay() + 7) % 7;
    candidate.setDate(candidate.getDate() + diff + offset * 7);
    candidate.setHours(hours, minutes, 0, 0);

    if (candidate <= now) {
      continue;
    }

    sessions.push({
      value: toDateTimeLocalString(candidate),
      label: `${candidate.toLocaleDateString(undefined, {
        weekday: "short",
        year: "numeric",
        month: "short",
        day: "numeric"
      })} · ${klass.timeSlot}`
    });
  }

  return sessions;
}

export default function RegistrationForm({ value, students, classes, onChange, onSubmit }) {
  const selectedClass = classes.find((klass) => String(klass.id) === String(value.class_id));
  const upcomingSessions = buildUpcomingSessions(selectedClass);

  function handleClassChange(event) {
    const classId = event.target.value;
    const nextClass = classes.find((klass) => String(klass.id) === classId);
    const nextSessions = buildUpcomingSessions(nextClass);

    onChange({
      ...value,
      class_id: classId,
      scheduled_at: nextSessions[0]?.value || ""
    });
  }

  return (
    <form className="card form-card" onSubmit={onSubmit}>
      <h2>Register Student To Class</h2>
      <select
        value={value.student_id}
        onChange={(event) => onChange({ ...value, student_id: event.target.value })}
        required
      >
        <option value="">Select Student</option>
        {students.map((student) => (
          <option key={student.id} value={student.id}>
            #{student.id} - {student.name}
          </option>
        ))}
      </select>
      <select value={value.class_id} onChange={handleClassChange} required>
        <option value="">Select Class</option>
        {classes.map((klass) => (
          <option key={klass.id} value={klass.id}>
            #{klass.id} - {klass.name} ({klass.dayOfWeek} {klass.timeSlot})
          </option>
        ))}
      </select>

      {selectedClass ? (
        <>
          <div className="class-schedule-summary">
            <p>
              <strong>Class time:</strong> {selectedClass.dayOfWeek} {selectedClass.timeSlot}
            </p>
            <p>Choose one of the upcoming sessions below.</p>
          </div>
          <select
            value={value.scheduled_at}
            onChange={(event) => onChange({ ...value, scheduled_at: event.target.value })}
            required
          >
            <option value="">Select Session</option>
            {upcomingSessions.map((session) => (
              <option key={session.value} value={session.value}>
                {session.label}
              </option>
            ))}
          </select>
        </>
      ) : (
        <p className="form-hint">Select a class first so the matching day and time can be shown.</p>
      )}

      <button type="submit">Register</button>
    </form>
  );
}
