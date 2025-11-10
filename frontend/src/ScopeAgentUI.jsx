import React, { useState } from "react";

// Utility: export JSON
const exportJSON = (data) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "scope_output.json";
  a.click();
  URL.revokeObjectURL(url);
};

// Utility: export PDF
const exportPDF = async (data) => {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF();
  let y = 10;
  doc.setFontSize(14);
  doc.text("📘 Scope Report", 10, y);
  y += 10;

  data.forEach((task, i) => {
    doc.setFontSize(12);
    doc.text(`${i + 1}. ${task.title} [${task.priority}]`, 10, y);
    y += 6;
    doc.setFontSize(10);
    doc.text(`Description: ${task.description}`, 10, y);
    y += 6;
    doc.text(`Est. Hours: ${task.estimate_hours}`, 10, y);
    y += 6;
    doc.text(`Dependencies: ${task.dependencies.join(", ") || "None"}`, 10, y);
    y += 8;
    if (y > 270) {
      doc.addPage();
      y = 10;
    }
  });

  doc.save("scope_report.pdf");
};

function ScopeAgentUI() {
  const [prompt, setPrompt] = useState("");
  const [refinePrompt, setRefinePrompt] = useState("");
  const [output, setOutput] = useState([]);
  const [error, setError] = useState("");
  const [expanded, setExpanded] = useState({});
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (customPrompt = null) => {
    const query = customPrompt || prompt;
    if (!query.trim()) return setError("⚠️ Please enter a project goal or refinement.");
    setError("");
    setLoading(true);

    try {
      const res = await fetch("http://127.0.0.1:8001/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: query }),
      });
      const data = await res.json();
      if (data.error) setError(`⚠️ ${data.error}`);
      else setOutput(data.output || []);
    } catch (err) {
      setError(`⚠️ Backend error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id) => {
    setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div
      style={{
        minheight: "100vh",
        width: "100vw",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "linear-gradient(135deg, #a8edea, #fed6e3)",
        fontFamily: "Poppins, sans-serif",
        overflowY: "auto",
        padding: "2rem 0",
      }}
    >
      <div
        style={{
          width: "85%",
          maxWidth: "900px",
          background: "white",
          padding: "2rem",
          borderRadius: "20px",
          boxShadow: "0px 10px 25px rgba(0, 0, 0, 0.15)",
        }}
      >
        <h1
          style={{
            fontSize: "2.2rem",
            fontWeight: "bold",
            color: "#7B2CBF",
            textAlign: "center",
            marginBottom: "1rem",
          }}
        >
          Scope Management
        </h1>

        {/* Input box */}
        <textarea
          placeholder="Describe your project goal..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          style={{
            width: "calc(100% - 2rem)",
            height: "100px",
            padding: "1rem",
            fontSize: "1rem",
            borderRadius: "10px",
            background: "#333",
            color: "#fff",
            border: "none",
            outline: "none",
            resize: "none",
            margin: "1.5rem auto"
          }}
        />

        <button
          onClick={() => handleGenerate()}
          disabled={loading}
          style={{
            marginTop: "1.2rem",
            background: loading ? "#ccc" : "#7B2CBF",
            color: "white",
            border: "none",
            padding: "12px 28px",
            borderRadius: "10px",
            fontSize: "1rem",
            cursor: loading ? "not-allowed" : "pointer",
            transition: "all 0.3s ease",
            display: "block",
            marginInline: "auto",
          }}
        >
          {loading ? "Generating..." : "Generate Scope"}
        </button>

        {error && (
          <p style={{ color: "red", marginTop: "1rem", textAlign: "center" }}>{error}</p>
        )}

        {/* Output Section */}
        {output.length > 0 && (
          <div style={{ marginTop: "2rem" }}>
            <div style={{ textAlign: "center", marginBottom: "1rem" }}>
              <button
                onClick={() => exportJSON(output)}
                style={{
                  marginRight: "1rem",
                  background: "#00b894",
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                📄 Export JSON
              </button>
              <button
                onClick={() => exportPDF(output)}
                style={{
                  background: "#0984e3",
                  color: "white",
                  border: "none",
                  padding: "8px 16px",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                📘 Export PDF
              </button>
            </div>

            {output.map((task) => (
              <div
                key={task.id}
                style={{
                  background: "#f9f9f9",
                  borderRadius: "12px",
                  padding: "1rem",
                  marginBottom: "1rem",
                  boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
                  transition: "0.3s",
                }}
              >
                <h3
                  style={{ cursor: "pointer", color: "#7B2CBF" }}
                  onClick={() => toggleExpand(task.id)}
                >
                  {expanded[task.id] ? "▼" : "▶"} {task.title} ({task.priority})
                </h3>

                {expanded[task.id] && (
                  <div style={{ marginTop: "0.5rem", color: "#333" }}>
                    <p>
                      <strong>Description:</strong> {task.description}
                    </p>
                    <p>
                      <strong>Estimated Hours:</strong> {task.estimate_hours}
                    </p>
                    <p>
                      <strong>Assumptions:</strong> {task.assumptions.join(", ")}
                    </p>
                    <p>
                      <strong>Dependencies:</strong>{" "}
                      {task.dependencies.length ? task.dependencies.join(", ") : "None"}
                    </p>

                    <strong>Subtasks:</strong>
                    <ul>
                      {task.subtasks.map((sub, idx) => (
                        <li key={idx}>
                          <strong>{sub.title}</strong> – {sub.estimate_hours} hrs
                          <br />
                          <em>{sub.notes}</em>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Refinement */}
        {output.length > 0 && (
          <div style={{ marginTop: "2rem", textAlign: "center" }}>
            <textarea
              placeholder="Refine scope (e.g., Add deployment details)..."
              value={refinePrompt}
              onChange={(e) => setRefinePrompt(e.target.value)}
              style={{
                width: "100%",
                height: "80px",
                padding: "10px",
                borderRadius: "10px",
                background: "#eee",
                border: "1px solid #ccc",
                outline: "none",
                resize: "none",
              }}
            />
            <button
              onClick={() => handleGenerate(refinePrompt)}
              disabled={loading}
              style={{
                marginTop: "1rem",
                background: "#ff7f50",
                color: "white",
                border: "none",
                padding: "10px 22px",
                borderRadius: "8px",
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              🔁 Refine Scope
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ScopeAgentUI;
