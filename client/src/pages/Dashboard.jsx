import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [error, setError] = useState("");
  const [aiResults, setAiResults] = useState({});
  const [loadingId, setLoadingId] = useState(null);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("http://localhost:5000/api/tasks", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTasks(res.data);
    } catch (err) {
      setError("Could not load tasks");
    }
  };

  const markComplete = async (id) => {
    const token = localStorage.getItem("token");
    await axios.put(
      `http://localhost:5000/api/tasks/${id}`,
      { status: "Completed" },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    fetchTasks();
  };

  const deleteTask = async (id) => {
    const token = localStorage.getItem("token");
    await axios.delete(`http://localhost:5000/api/tasks/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchTasks();
  };

  const analyzeWithAI = async (id) => {
    setLoadingId(id);
    try {
      const token = localStorage.getItem("token");
      const res = await axios.post(
        `http://localhost:5000/api/tasks/${id}/analyze`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAiResults((prev) => ({ ...prev, [id]: res.data }));
      fetchTasks();
    } catch (err) {
      setAiResults((prev) => ({ ...prev, [id]: { error: "AI analysis failed" } }));
    } finally {
      setLoadingId(null);
    }
  };

  const logout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const priorityColor = (priority) => {
    if (priority === "High") return "bg-red-100 text-red-700 border-red-300";
    if (priority === "Medium") return "bg-yellow-100 text-yellow-700 border-yellow-300";
    return "bg-green-100 text-green-700 border-green-300";
  };

  const statusColor = (status) => {
    if (status === "Completed") return "bg-gray-200 text-gray-600";
    if (status === "In Progress") return "bg-blue-100 text-blue-700";
    return "bg-purple-100 text-purple-700";
  };

  const completedCount = tasks.filter((t) => t.status === "Completed").length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white">
      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-3xl font-bold">
              Welcome, <span className="text-indigo-400">{user?.name}</span> 👋
            </h2>
            <p className="text-slate-400 mt-1">
              {tasks.length} tasks · {completedCount} completed
            </p>
          </div>
          <button
            onClick={logout}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 transition text-sm font-medium"
          >
            Logout
          </button>
        </div>

        {/* Add Task */}
        <Link to="/add-task">
          <button className="mb-8 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 transition font-semibold shadow-lg shadow-indigo-900/50">
            + Add Task
          </button>
        </Link>

        {error && <p className="text-red-400 mb-4">{error}</p>}
        {tasks.length === 0 && (
          <p className="text-slate-400">No tasks yet. Add your first task!</p>
        )}

        {/* Task Cards */}
        <div className="space-y-4">
          {tasks.map((task) => (
            <div
              key={task._id}
              className="bg-slate-800/60 border border-slate-700 rounded-2xl p-5 backdrop-blur-sm"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-semibold">{task.title}</h3>
                  {task.description && (
                    <p className="text-slate-400 text-sm mt-1">{task.description}</p>
                  )}
                </div>
                <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor(task.status)}`}>
                  {task.status}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 mt-3 text-sm">
                <span className="text-slate-400">
                  📅 {new Date(task.deadline).toLocaleString()}
                </span>
                <span className={`px-2 py-0.5 rounded-full border text-xs font-medium ${priorityColor(task.priority)}`}>
                  {task.priority} priority
                </span>
                <span className="px-2 py-0.5 rounded-full bg-slate-700 text-slate-300 text-xs">
                  {task.category}
                </span>
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  onClick={() => analyzeWithAI(task._id)}
                  disabled={loadingId === task._id}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition text-sm font-medium disabled:opacity-50"
                >
                  {loadingId === task._id ? "Analyzing..." : "🤖 AI Analyze"}
                </button>
                {task.status !== "Completed" && (
                  <button
                    onClick={() => markComplete(task._id)}
                    className="px-3 py-1.5 rounded-lg bg-green-600 hover:bg-green-500 transition text-sm font-medium"
                  >
                    Mark Complete
                  </button>
                )}
                <button
                  onClick={() => deleteTask(task._id)}
                  className="px-3 py-1.5 rounded-lg bg-slate-700 hover:bg-red-600 transition text-sm font-medium"
                >
                  Delete
                </button>
              </div>

              {aiResults[task._id] && !aiResults[task._id].error && (
                <div className="mt-4 bg-indigo-950/50 border border-indigo-800 rounded-xl p-4 text-sm">
                  <p className="mb-1">
                    <span className="font-semibold text-indigo-300">AI Priority:</span>{" "}
                    {aiResults[task._id].priority}
                  </p>
                  <p className="mb-1 text-slate-300">
                    <span className="font-semibold text-indigo-300">Reason:</span>{" "}
                    {aiResults[task._id].reason}
                  </p>
                  <p className="mb-2 text-slate-300">
                    <span className="font-semibold text-indigo-300">Estimated Time:</span>{" "}
                    {aiResults[task._id].estimatedHours} hours
                  </p>
                  <p className="font-semibold text-indigo-300 mb-1">Suggested Schedule:</p>
                  <ul className="space-y-1">
                    {aiResults[task._id].schedule.map((s, i) => (
                      <li key={i} className="text-slate-300">
                        <span className="text-indigo-400">{s.time}</span> — {s.activity}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {aiResults[task._id]?.error && (
                <p className="text-red-400 text-sm mt-2">{aiResults[task._id].error}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Dashboard;