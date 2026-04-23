export default function ParentForm({ value, onChange, onSubmit }) {
  return (
    <form className="card form-card" onSubmit={onSubmit}>
      <h2>Create Parent</h2>
      <input
        placeholder="Name"
        value={value.name}
        onChange={(event) => onChange({ ...value, name: event.target.value })}
        required
      />
      <input
        placeholder="Phone"
        value={value.phone}
        onChange={(event) => onChange({ ...value, phone: event.target.value })}
        required
      />
      <input
        type="email"
        placeholder="Email"
        value={value.email}
        onChange={(event) => onChange({ ...value, email: event.target.value })}
        required
      />
      <button type="submit">Create Parent</button>
    </form>
  );
}
