import { useRef, useState } from "react";
import "./App.css";

const API = "https://knn-fashion-app.onrender.com/predict";
const shards = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  top: `${(i * 53) % 100}%`,
  size: 60 + ((i * 29) % 140),
  delay: (i % 7) * -1.3,
  dur: 9 + (i % 5) * 3,
  rot: (i * 47) % 360,
  red: i % 3 !== 0,
}));

export default function App() {
  const inputRef = useRef(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [drag, setDrag] = useState(false);

  const pick = (f) => {
    if (!f) return;
    setFile(f);
    setResult(null);
    setError("");
    setPreview(URL.createObjectURL(f));
  };

  const predict = async () => {
    if (!file) return;
    setLoading(true);
    setResult(null);
    setError("");
    const form = new FormData();
    form.append("file", file);
    try {
      const res = await fetch(API, { method: "POST", body: form });
      if (!res.ok) throw new Error("bad response");
      const data = await res.json();
      setTimeout(() => {
        setResult(data);
        setLoading(false);
      }, 1400);
    } catch {
      setError("Backend not reachable. Is FastAPI running?");
      setLoading(false);
    }
  };

  return (
    <div className="stage">
      <div className="shards">
        {shards.map((s, i) => (
          <span
            key={i}
            className={s.red ? "shard red" : "shard dark"}
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size * 1.6,
              animationDelay: `${s.delay}s`,
              animationDuration: `${s.dur}s`,
              "--rot": `${s.rot}deg`,
            }}
          />
        ))}
      </div>

      <main className="card">
        <p className="tag">KNN · FASHION MNIST</p>
        <h1>
          Fashion <span>Vision</span>
        </h1>
        <p className="sub">Drop a clothing image. Let the neighbours decide.</p>

        <div
          className={`drop ${drag ? "drag" : ""} ${preview ? "filled" : ""}`}
          onClick={() => inputRef.current.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDrag(false);
            pick(e.dataTransfer.files[0]);
          }}
        >
          {preview ? (
            <>
              <img src={preview} alt="preview" />
              {loading && <div className="scan" />}
            </>
          ) : (
            <div className="hint">
              <div className="plus">+</div>
              <p>Drag and drop or click to choose</p>
            </div>
          )}
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => pick(e.target.files[0])}
          />
        </div>

        <button className="go" onClick={predict} disabled={!file || loading}>
          {loading ? "Scanning..." : "Predict"}
        </button>

        {error && <p className="err">{error}</p>}

        {result && (
          <div className="result" key={result.label}>
            <span className="small">PREDICTED</span>
            <h2>{result.class}</h2>
            <span className="small">class {result.label}</span>
          </div>
        )}
      </main>
    </div>
  );
}