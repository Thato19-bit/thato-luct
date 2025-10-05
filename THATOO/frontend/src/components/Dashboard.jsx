import React, { useEffect, useMemo, useState } from "react";
import {
  fetchReports,
  fetchTotals,
  exportReportsUrl,
  fetchCourses,
  fetchClasses,
  fetchUsers,
} from "../api";
import { Pie, Bar, Doughnut, Line } from "react-chartjs-2";
import { Link } from "react-router-dom";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  PointElement,
  LineElement,
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  PointElement,
  LineElement
);

export default function Dashboard() {
  const [reports, setReports] = useState([]);
  const [totals, setTotals] = useState([]);
  const [courses, setCourses] = useState([]);
  const [classes, setClasses] = useState([]);
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Filters & pagination
  const [facultyFilter, setFacultyFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // --- Demo fallback data ---
  const demoTotals = [
    { faculty_name: "Science", total_registered: 120 },
    { faculty_name: "Engineering", total_registered: 80 },
    { faculty_name: "Arts", total_registered: 60 },
  ];

  const demoUsers = [
    { id: 1, name: "Judith", role: "Admin" },
    { id: 2, name: "Karabo", role: "Lecturer" },
    { id: 3, name: "Moxxy", role: "Student" },
    { id: 4, name: "Lerato", role: "Student" },
    { id: 5, name: "Thabo", role: "Lecturer" },
  ];

  const demoCourses = [
    { id: 1, name: "Mathematics", code: "MAT101", description: "Intro to Maths", category: "Science" },
    { id: 2, name: "Physics", code: "PHY101", description: "Physics Basics", category: "Science" },
    { id: 3, name: "Sesotho Literature", code: "SEL101", description: "Study of Sesotho texts", category: "Arts" },
    { id: 4, name: "Entrepreneurship", code: "BBE101", description: "Business skills and entrepreneurship", category: "Business" },
    { id: 5, name: "Information Technology", code: "BIT101", description: "IT fundamentals and software", category: "IT" },
  ];

  const demoClasses = [
    { id: 1, name: "Math - Lerato", course_id: 1, active: true },
    { id: 2, name: "Physics - Thabo", course_id: 2, active: true },
    { id: 3, name: "Sesotho Lit - Keletso", course_id: 3, active: true },
    { id: 4, name: "Entrepreneurship - Sasa", course_id: 4, active: true },
    { id: 5, name: "IT - Didi", course_id: 5, active: true },
  ];

  const demoReports = [
    {
      id: 1,
      course_name: "Computer Science",
      course_code: "CS101",
      lecturer_name: "Dr. Malefu Mopi",
      actual_present: 45,
      faculty_name: "Science",
      created_at: new Date().toISOString(),
    },
    {
      id: 2,
      course_name: "Mechanical Engineering",
      course_code: "ME201",
      lecturer_name: "Prof. Thato Mohlanka",
      actual_present: 32,
      faculty_name: "Engineering",
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    },
    {
      id: 3,
      course_name: "Business Info Tech",
      course_code: "BIT101",
      lecturer_name: "Prof. Refiloe Konyana",
      actual_present: 30,
      faculty_name: "Business",
      created_at: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    },
  ];

  async function load(q) {
    try {
      setLoading(true);
      const [reps, tot, crs, cls, usrs] = await Promise.all([
        fetchReports(q),
        fetchTotals(),
        fetchCourses(),
        fetchClasses(),
        fetchUsers(),
      ]);
      setReports(Array.isArray(reps) && reps.length ? reps : demoReports);
      setTotals(Array.isArray(tot) && tot.length ? tot : demoTotals);
      setCourses(Array.isArray(crs) && crs.length ? crs : demoCourses);
      setClasses(Array.isArray(cls) && cls.length ? cls : demoClasses);
      setUsers(Array.isArray(usrs) && usrs.length ? usrs : demoUsers);
    } catch (err) {
      console.error("Failed to load dashboard data, using demo fallback", err);
      setReports(demoReports);
      setTotals(demoTotals);
      setCourses(demoCourses);
      setClasses(demoClasses);
      setUsers(demoUsers);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onSearch(e) {
    e && e.preventDefault && e.preventDefault();
    setPage(1);
    await load(query);
  }

  // Final values (fallbacks applied)
  const finalTotals = totals.length ? totals : demoTotals;
  const finalUsers = users.length ? users : demoUsers;
  const finalReports = reports.length ? reports : demoReports;
  const totalCourses = courses.length || demoCourses.length;
  const totalClasses = classes.length || demoClasses.length;
  const totalUsers = finalUsers.length;

  // Build selectable lists for filters (safe, no syntax errors)
  const faculties = useMemo(() => {
    const fr = finalReports.map((r) => r.faculty_name).filter(Boolean);
    const ft = finalTotals.map((t) => t.faculty_name).filter(Boolean);
    return [...new Set([...fr, ...ft])];
  }, [finalReports, finalTotals]);

  const courseOptions = useMemo(() => [...new Set(courses.map((c) => c.name).filter(Boolean))], [courses]);
  const roleOptions = useMemo(() => [...new Set(finalUsers.map((u) => u.role).filter(Boolean))], [finalUsers]);

  // Filtered reports
  const filteredReports = useMemo(() => {
    const q = (query || "").trim().toLowerCase();
    return finalReports
      .filter((r) => {
        if (facultyFilter && (r.faculty_name || "") !== facultyFilter) return false;
        if (courseFilter && (r.course_name || "") !== courseFilter) return false;
        if (roleFilter && roleFilter !== "") {
          const lecturer = finalUsers.find((u) => u.name === r.lecturer_name);
          if (!lecturer || lecturer.role !== roleFilter) return false;
        }
        if (!q) return true;
        return (
          (r.course_name || "").toLowerCase().includes(q) ||
          (r.course_code || "").toLowerCase().includes(q) ||
          (r.lecturer_name || "").toLowerCase().includes(q) ||
          (r.faculty_name || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  }, [finalReports, query, facultyFilter, courseFilter, roleFilter, finalUsers]);

  const totalPages = Math.max(1, Math.ceil(filteredReports.length / pageSize));
  const paginatedReports = filteredReports.slice((page - 1) * pageSize, page * pageSize);

  // Charts
  const facultyTotalsChart = useMemo(() => ({
    labels: finalTotals.map((t) => t.faculty_name),
    datasets: [{ label: "Registered Students", data: finalTotals.map((t) => t.total_registered), backgroundColor: ["#0d6efd", "#198754", "#ffc107", "#dc3545", "#6f42c1"] }],
  }), [finalTotals]);

  const classesPerCourseChart = useMemo(() => {
    const labels = courses.length ? courses.map((c) => c.name) : ["N/A"];
    const data = labels.map((name) => {
      const course = courses.find((c) => c.name === name);
      return course ? classes.filter((cl) => cl.course_id === course.id).length : 0;
    });
    return { labels, datasets: [{ label: "Classes per Course", data, backgroundColor: "#20c997" }] };
  }, [courses, classes]);

  const rolesDistributionChart = useMemo(() => {
    const roles = roleOptions;
    const data = roles.map((role) => finalUsers.filter((u) => u.role === role).length);
    return { labels: roles, datasets: [{ label: "Users by Role", data, backgroundColor: ["#0d6efd", "#198754", "#ffc107", "#dc3545", "#6f42c1"] }] };
  }, [finalUsers, roleOptions]);

  const reportsTrendChart = useMemo(() => {
    const labels = filteredReports.map((r) => new Date(r.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" }));
    const data = filteredReports.map((r) => r.actual_present || 0);
    return { labels, datasets: [{ label: "Reports (attendance)", data, borderColor: "#0d6efd", backgroundColor: "rgba(13, 110, 253, 0.15)", tension: 0.3 }] };
  }, [filteredReports]);

  const attendanceDistributionChart = useMemo(() => {
    const bins = [
      { label: "0-10", min: 0, max: 10 },
      { label: "11-20", min: 11, max: 20 },
      { label: "21-30", min: 21, max: 30 },
      { label: "31-40", min: 31, max: 40 },
      { label: "41-50", min: 41, max: 50 },
      { label: "51+", min: 51, max: Infinity },
    ];
    const counts = bins.map((b) => filteredReports.filter((r) => {
      const v = Number(r.actual_present || 0);
      return v >= b.min && v <= b.max;
    }).length);
    return { labels: bins.map((b) => b.label), datasets: [{ label: "Attendance distribution", data: counts, backgroundColor: "#6f42c1" }] };
  }, [filteredReports]);

  // CSV export for filtered reports
  function exportReportsCSV() {
    if (!filteredReports.length) return alert("No reports to export");
    const rows = filteredReports.map((r) => ({
      date: new Date(r.created_at).toISOString(),
      course: r.course_name || "",
      course_code: r.course_code || "",
      lecturer: r.lecturer_name || "",
      faculty: r.faculty_name || "",
      present: r.actual_present || 0,
    }));
    const header = Object.keys(rows[0]).join(",");
    const csv = [header, ...rows.map((row) => Object.values(row).map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `reports_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function resetFilters() {
    setFacultyFilter("");
    setCourseFilter("");
    setRoleFilter("");
    setQuery("");
    setPage(1);
  }

  return (
    <div>
      <h2 className="mb-4">📊 Dashboard</h2>

      {/* KPI Cards */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card text-center p-3 shadow-sm border-primary">
            <h6>Total Reports</h6>
            <h2>{finalReports.length}</h2>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center p-3 shadow-sm border-success">
            <h6>Total Courses</h6>
            <h2>{totalCourses}</h2>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center p-3 shadow-sm border-info">
            <h6>Total Classes</h6>
            <h2>{totalClasses}</h2>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card text-center p-3 shadow-sm border-warning">
            <h6>Total Users</h6>
            <h2>{totalUsers}</h2>
          </div>
        </div>
      </div>

      {/* Search + Filters + Export */}
      <div className="mb-3 card p-3 mb-4">
        <form onSubmit={onSearch} className="row g-2 align-items-center">
          <div className="col-md-4">
            <input className="form-control" placeholder="Search by course, code, lecturer or faculty" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="col-md-2">
            <select className="form-select" value={facultyFilter} onChange={(e) => setFacultyFilter(e.target.value)}>
              <option value="">All Faculties</option>
              {faculties.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select" value={courseFilter} onChange={(e) => setCourseFilter(e.target.value)}>
              <option value="">All Courses</option>
              {courseOptions.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="">All Roles</option>
              {roleOptions.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <div className="col-md-2 text-end">
            <button type="submit" className="btn btn-primary me-2">Search</button>
            <button type="button" className="btn btn-secondary me-2" onClick={resetFilters}>Reset</button>
            <button type="button" className="btn btn-success" onClick={() => window.open(exportReportsUrl(), "_blank")}>Excel</button>
            <button type="button" className="btn btn-outline-secondary ms-2" onClick={exportReportsCSV}>CSV</button>
          </div>
        </form>
      </div>

      {/* Charts */}
      <div className="row mb-4">
        <div className="col-md-3">
          <div className="card p-3 shadow-sm">
            <h6>📌 Faculty Registrations</h6>
            <Pie data={facultyTotalsChart} />
          </div>
        </div>
        <div className="col-md-3">
          <div className="card p-3 shadow-sm">
            <h6>📌 Classes per Course</h6>
            <Bar data={classesPerCourseChart} />
          </div>
        </div>
        <div className="col-md-3">
          <div className="card p-3 shadow-sm">
            <h6>📌 Users by Role</h6>
            <Doughnut data={rolesDistributionChart} />
          </div>
        </div>
        <div className="col-md-3">
          <div className="card p-3 shadow-sm">
            <h6>📌 Reports Trend</h6>
            <Line data={reportsTrendChart} />
          </div>
        </div>
      </div>

      {/* Attendance Distribution & Quick Links */}
      <div className="row mb-4">
        <div className="col-md-6">
          <div className="card p-3 shadow-sm">
            <h6>📈 Attendance Distribution</h6>
            <Bar data={attendanceDistributionChart} />
          </div>
        </div>
        <div className="col-md-6">
          <div className="card p-3 shadow-sm h-100">
            <h6>Quick Links</h6>
            <div className="d-grid gap-2">
              <Link className="btn btn-outline-primary" to="/students-overview">👩‍🎓 Students Overview</Link>
              <Link className="btn btn-outline-secondary" to="/reports">📝 Reports</Link>
              <Link className="btn btn-outline-success" to="/courses">📚 Courses</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Reports Table */}
      <div className="card p-3 shadow-sm mb-4">
        <h5>📑 Recent Reports</h5>
        <div className="table-responsive" style={{ maxHeight: "420px" }}>
          <table className="table table-striped">
            <thead>
              <tr>
                <th>Date</th>
                <th>Course (Code)</th>
                <th>Lecturer</th>
                <th>Faculty</th>
                <th className="text-end">Present</th>
              </tr>
            </thead>
            <tbody>
              {paginatedReports.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center">No reports found</td>
                </tr>
              )}
              {paginatedReports.map((r, idx) => (
                <tr key={r.id ?? `${r.course_code}-${idx}-${r.created_at}`}>
                  <td>{new Date(r.created_at).toLocaleString()}</td>
                  <td>{r.course_name} ({r.course_code || "-"})</td>
                  <td>{r.lecturer_name}</td>
                  <td>{r.faculty_name || "-"}</td>
                  <td className="text-end">{r.actual_present || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <nav className="mt-3">
          <ul className="pagination">
            <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => setPage(1)}>&laquo; First</button>
            </li>
            <li className={`page-item ${page === 1 ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => setPage(Math.max(1, page - 1))}>Prev</button>
            </li>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
              <li key={num} className={`page-item ${page === num ? "active" : ""}`}>
                <button className="page-link" onClick={() => setPage(num)}>{num}</button>
              </li>
            ))}

            <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => setPage(Math.min(totalPages, page + 1))}>Next</button>
            </li>
            <li className={`page-item ${page === totalPages ? "disabled" : ""}`}>
              <button className="page-link" onClick={() => setPage(totalPages)}>Last &raquo;</button>
            </li>
          </ul>
        </nav>
      </div>

      {loading && (
        <div className="text-center p-3">
          <div className="spinner-border text-primary" role="status"></div>
          <p>Loading dashboard...</p>
        </div>
      )}
    </div>
  );
}
