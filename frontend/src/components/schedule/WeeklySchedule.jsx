import { WEEKDAYS } from "../../constants/weekdays";

export default function WeeklySchedule({ classByDay }) {
  return (
    <section className="schedule card">
      <h2>Weekly Classes</h2>
      <div className="calendar-grid">
        {WEEKDAYS.map((day) => (
          <div key={day} className="calendar-day">
            <h3>{day}</h3>
            {classByDay[day]?.length ? (
              classByDay[day].map((klass) => (
                <article key={klass.id} className="class-item">
                  <strong>{klass.name}</strong>
                  <p>{klass.subject}</p>
                  <p>{klass.timeSlot}</p>
                  <p>{klass.teacherName}</p>
                </article>
              ))
            ) : (
              <p className="empty">No class</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
