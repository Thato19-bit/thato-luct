import React, { useEffect, useState } from "react";
import {
  fetchClasses,
  createClass,
  updateClass,
  deleteClass,
  fetchCourses,
} from "../api";


const studentNames = [
  "Thabo", "Lesego", "Kea", "Palesa", "Tshepo", "Lerato", "Neo", "Mpho",
  "Kabelo", "Boitumelo", "Teboho", "Sefako", "Nthabiseng", "Katleho"
];


const limkokwingClasses = [
  { name: "Bachelor of Business (Hons) in Entrepreneurship", course_name: "Business Management" },
  { name: "Bachelor of Business Administration", course_name: "Business Management" },
  { name: "Diploma in Marketing", course_name: "Business Management" },
  { name: "Bachelor of Science (Hons) in Information Technology", course_name: "Information Technology" },
  { name: "Bachelor of Science (Hons) in Software Engineering with Multimedia", course_name: "Information Technology" },
  { name: "Bachelor of Arts (Hons) in Broadcasting and Journalism", course_name: "Media Studies" },
  { name: "Bachelor of Arts (Hons) in Professional Communication", course_name: "Media Studies" },
  { name: "Bachelor of Arts (Hons) in Fashion and Retailing", course_name: "Design and Innovation" },
  { name: "Bachelor of Interior Architecture", course_name: "Architecture and Built Environment" },
  { name: "Bachelor of Arts (Hons) in Tourism Management", course_name: "Tourism and Hospitality" },
];

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [courses, setCourses] = useState([]);
  const [name, setName] = useState("");
  const [courseId, setCourseId] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editCourseId, setEditCourseId] = useState("");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState([]);
  const [sortBy, setSortBy] = useState("name");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  async function load() {
    try {
      setLoading(true);
      const [cls, crs] = await Promise.all([fetchClasses(), fetchCourses()]);
      // Merge Limkokwing classes with fetched classes
      const combinedClasses = [
        ...cls,
        ...limkokwingClasses.map((c, index) => ({
          ...c,
          id: `lim-${index + 1}`,
          students: studentNames.slice(0, 5),
        })),
      ];
      setClasses(combinedClasses);
      setCourses(crs);
    } catch (err) {
      setError("Failed to load classes. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function addClass(e) {
    e.preventDefault();
    if (!name || !courseId) return alert("Please fill in all fields");
    try {
      await createClass({ name, course_id: courseId, students: studentNames.slice(0, 5) });
      setName("");
      setCourseId("");
      load();
    } catch {
      alert("Failed to create class");
    }
  }

  async function removeClass(id) {
    if (!window.confirm("Are you sure you want to delete this class?")) return;
    try {
      await deleteClass(id);
      load();
    } catch {
      alert("Failed to delete class");
    }
  }

  async function saveEdit(id) {
    try {
      await updateClass(id, { name: editName, course_id: editCourseId });
      setEditingId(null);
      load();
    } catch {
      alert("Failed to update class");
    }
  }

  let filtered = classes.filter(
    (cl) =>
      cl.name.toLowerCase().includes(query.toLowerCase()) ||
      (cl.course_name && cl.course_name.toLowerCase().includes(query.toLowerCase()))
  );

  filtered = filtered.sort((a, b) => {
    if (sortBy === "name") return a.name.localeCompare(b.name);
    if (sortBy === "course") return (a.course_name || "").localeCompare(b.course_name || "");
    return 0;
  });

  const totalPages = Math.ceil(filtered.length / pageSize);
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  function toggleSelect(id) {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function exportCSV() {
    const rows = filtered.map((c) => ({
      name: c.name,
      course: c.course_name,
      students: c.students?.join(", ") || "",
    }));
    const csv = [
      Object.keys(rows[0] || {}).join(","),
      ...rows.map((r) =>
        Object.values(r)
          .map((v) => `"${String(v).replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "classes.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function bulkDelete() {
    if (selected.length === 0) return alert("No classes selected");
    if (!window.confirm(`Delete ${selected.length} classes?`)) return;
    for (const id of selected) {
      await deleteClass(id);
    }
    setSelected([]);
    load();
  }

  return (
    <div>
      <h3 className="mb-3">📘 University Classes</h3>

      <form onSubmit={addClass} className="mb-4 row g-2">
        <div className="col-md">
          <input
            className="form-control"
            placeholder="Class name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <div className="col-md">
          <select
            className="form-control"
            value={courseId}
            onChange={(e) => setCourseId(e.target.value)}
          >
            <option value="">-- select course --</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div className="col-auto">
          <button className="btn btn-primary">➕ Add Class</button>
        </div>
      </form>

      <div className="mb-2 d-flex gap-2">
        <input
          className="form-control w-50"
          placeholder="Search classes or courses..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          className="form-select w-auto"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="name">Sort by Name</option>
          <option value="course">Sort by Course</option>
        </select>
        <button className="btn btn-outline-secondary" onClick={exportCSV}>
          ⬇ Export CSV
        </button>
        <button className="btn btn-danger" onClick={bulkDelete}>
          🗑 Delete selected
        </button>
      </div>

      <table className="table table-bordered table-hover">
        <thead className="table-light">
          <tr>
            <th>
              <input
                type="checkbox"
                onChange={(e) => {
                  if (e.target.checked) setSelected(filtered.map((f) => f.id));
                  else setSelected([]);
                }}
                checked={selected.length > 0 && selected.length === filtered.length}
              />
            </th>
            <th>Name</th>
            <th>Course</th>
            <th>Students</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {paginated.map((cl) => (
            <tr key={cl.id}>
              <td>
                <input
                  type="checkbox"
                  checked={selected.includes(cl.id)}
                  onChange={() => toggleSelect(cl.id)}
                />
              </td>
              <td>{cl.name}</td>
              <td>{cl.course_name}</td>
              <td>{cl.students?.join(", ")}</td>
              <td>
                <button
                  className="btn btn-warning btn-sm me-2"
                  onClick={() => {
                    setEditingId(cl.id);
                    setEditName(cl.name);
                    setEditCourseId(cl.course_id);
                  }}
                >
                  Edit
                </button>
                <button className="btn btn-danger btn-sm" onClick={() => removeClass(cl.id)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <nav>
        <ul className="pagination">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
            <li key={num} className={`page-item ${page === num ? "active" : ""}`}>
              <button className="page-link" onClick={() => setPage(num)}>
                {num}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
