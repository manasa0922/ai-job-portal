import React, { useState } from "react";
import "../styles/Analyze.css";

function Analyze() {
  const [job, setJob] = useState("");
  const [result, setResult] = useState(null);
  const [file, setFile] = useState(null);
  const [resume, setResume] = useState(""); // IMPORTANT

  // ✅ Upload Resume (PDF → Text)
  const handleUpload = async () => {
    if (!file) {
      alert("Please select a PDF file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://127.0.0.1:5000/upload-resume", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      console.log("Upload Response:", data);

      if (!response.ok) {
        alert(data.error || "Upload failed");
        return;
      }

      setResume(data.resume_text); // ✅ VERY IMPORTANT
      alert("Resume uploaded successfully!");
    } catch (error) {
      console.error("Upload Error:", error);
      alert("Upload failed");
    }
  };

  // ✅ Analyze Resume + Job
  const handleAnalyze = async () => {
    if (!resume || !job) {
      alert("Please upload resume and enter job description");
      return;
    }

    try {
      const response = await fetch("http://127.0.0.1:5000/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resume: resume,
          job: job,
        }),
      });

      const data = await response.json();

      console.log("Analyze Response:", data);

      if (!response.ok) {
        alert(data.error || "Analysis failed");
        return;
      }

      setResult(data);
    } catch (error) {
      console.error("Analyze Error:", error);
      alert("Something went wrong");
    }
  };

  return (
    <div className="analyze-container">
      <div className="card">
        <h2>AI Resume Analyzer 🤖</h2>

        {/* Upload Resume */}
        <label className="file-label">Choose Resume (PDF)</label>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => setFile(e.target.files[0])}
        />

        <button onClick={handleUpload}>Upload Resume</button>

        {/* Job Description */}
        <textarea
          placeholder="Enter job description..."
          value={job}
          onChange={(e) => setJob(e.target.value)}
        />

        {/* Analyze */}
        <button onClick={handleAnalyze}>Analyze</button>

        {/* Result */}
        {result && (
          <div className="result">
            <h3>Match: {result.similarity}%</h3>

            <p>
              <b>Matched Skills:</b>{" "}
              {result.matched_skills?.length
                ? result.matched_skills.join(", ")
                : "None"}
            </p>

            <p>
              <b>Missing Skills:</b>{" "}
              {result.missing_skills?.length
                ? result.missing_skills.join(", ")
                : "None"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default Analyze;
