import { useState, useEffect } from "react";

function App() {
  const [people, setPeople] = useState([]);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [editingId, setEditingId] = useState(null);

  const API_URL = "http://localhost:5000/api/persons";

  // Fetch all people
  const fetchPeople = async () => {
    try {
      const res = await fetch(API_URL);
      const data = await res.json();
      setPeople(data);
    } catch (err) {
      console.error("Error fetching people:", err);
    }
  };

  useEffect(() => {
    fetchPeople();
  }, []);

  // Add or update person
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !age) return;

    try {
      if (editingId) {
        // Update
        await fetch(`${API_URL}/${editingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, age: parseInt(age) }),
        });
        setEditingId(null);
      } else {
        // Create
        await fetch(API_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, age: parseInt(age) }),
        });
      }
      setName("");
      setAge("");
      fetchPeople();
    } catch (err) {
      console.error("Error saving person:", err);
    }
  };

  // Prepare to edit
  const startEditing = (person) => {
    setName(person.name);
    setAge(person.age.toString());
    setEditingId(person._id);
  };

  // Delete person
  const deletePerson = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: "DELETE" });
      fetchPeople();
    } catch (err) {
      console.error("Error deleting person:", err);
    }
  };

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <h1>MERSON Stack Person App</h1>

      <form onSubmit={handleSubmit} style={{ marginBottom: "2rem" }}>
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="number"
          placeholder="Age"
          value={age}
          onChange={(e) => setAge(e.target.value)}
          required
        />
        <button type="submit">{editingId ? "Update" : "Add"} Person</button>
        {editingId && (
          <button
            type="button"
            onClick={() => {
              setEditingId(null);
              setName("");
              setAge("");
            }}
            style={{ marginLeft: "10px" }}
          >
            Cancel
          </button>
        )}
      </form>

      <h2>People List</h2>
      <ul>
        {people.length === 0 && <li>No people found.</li>}
        {people.map((p) => (
          <li key={p._id} style={{ marginBottom: "0.5rem" }}>
            {p.name} - {p.age} years old{" "}
            <button onClick={() => startEditing(p)} style={{ marginLeft: "10px" }}>
              Edit
            </button>
            <button onClick={() => deletePerson(p._id)} style={{ marginLeft: "5px" }}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
