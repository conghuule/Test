export default function StudentForm({ value, parents, onChange, onSubmit }) {
  return (
    <form className="card form-card" onSubmit={onSubmit}>
      <h2>Create Student</h2>
      <input
        placeholder="Name"
        value={value.name}
        onChange={(event) => onChange({ ...value, name: event.target.value })}
        required
      />
      <input
        type="date"
        value={value.dob}
        onChange={(event) => onChange({ ...value, dob: event.target.value })}
        required
      />
      <select value={value.gender} onChange={(event) => onChange({ ...value, gender: event.target.value })}>
        <option value="male">Male</option>
        <option value="female">Female</option>
        <option value="other">Other</option>
      </select>
      <input
        placeholder="Current Grade"
        value={value.current_grade}
        onChange={(event) => onChange({ ...value, current_grade: event.target.value })}
        required
      />
      <select value={value.parent_id} onChange={(event) => onChange({ ...value, parent_id: event.target.value })} required>
        <option value="">Select Parent</option>
        {parents.map((parent) => (
          <option key={parent.id} value={parent.id}>
            #{parent.id} - {parent.name}
          </option>
        ))}
      </select>
      <button type="submit">Create Student</button>
    </form>
  );
}
