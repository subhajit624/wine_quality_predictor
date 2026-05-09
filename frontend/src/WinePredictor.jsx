// WinePredictor.jsx
import { useState } from "react";

const fields = [
  { key: "fixed_acidity",        label: "Fixed Acidity",        placeholder: "7.4" },
  { key: "volatile_acidity",     label: "Volatile Acidity",     placeholder: "0.70" },
  { key: "citric_acid",          label: "Citric Acid",          placeholder: "0.00" },
  { key: "residual_sugar",       label: "Residual Sugar",       placeholder: "1.9" },
  { key: "chlorides",            label: "Chlorides",            placeholder: "0.076" },
  { key: "free_sulfur_dioxide",  label: "Free SO₂",            placeholder: "11.0" },
  { key: "total_sulfur_dioxide", label: "Total SO₂",           placeholder: "34.0" },
  { key: "density",              label: "Density",              placeholder: "0.9978" },
  { key: "ph",                   label: "pH",                   placeholder: "3.51" },
  { key: "sulphates",            label: "Sulphates",            placeholder: "0.56" },
  { key: "alcohol",              label: "Alcohol",              placeholder: "9.4" },
];

const initialForm = Object.fromEntries(fields.map(f => [f.key, ""]));

export default function WinePredictor() {
  const [form, setForm] = useState(initialForm);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handlePredict = async () => {
    setError("");
    setResult(null);

    // Convert all strings to floats before sending
    const payload = Object.fromEntries(
      Object.entries(form).map(([k, v]) => [k, parseFloat(v)])
    );

    // Validate: no NaN values
    if (Object.values(payload).some(isNaN)) {
      setError("Please fill in all fields with valid numbers.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError("Could not connect to the server. Is FastAPI running?");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white flex items-center justify-center p-6">
      <div className="w-full max-w-2xl bg-gray-900 rounded-2xl p-8 shadow-xl">
        <h1 className="text-2xl font-semibold text-indigo-400 mb-1">Wine Quality Predictor</h1>
        <p className="text-gray-400 text-sm mb-6">Enter 11 chemical properties of the wine</p>

        <div className="grid grid-cols-2 gap-4 mb-6">
          {fields.map(({ key, label, placeholder }) => (
            <div key={key}>
              <label className="block text-xs text-gray-400 mb-1">{label}</label>
              <input
                type="number"
                step="any"
                placeholder={placeholder}
                value={form[key]}
                onChange={e => handleChange(key, e.target.value)}
                className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-white
                           focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          ))}
        </div>

        {error && (
          <p className="text-red-400 text-sm mb-4">{error}</p>
        )}

        <button
          onClick={handlePredict}
          disabled={loading}
          className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50
                     text-white font-medium py-3 rounded-xl transition"
        >
          {loading ? "Predicting..." : "Predict Quality"}
        </button>

        {result && (
          <div className="mt-6 bg-gray-800 rounded-xl p-5 text-center">
            <p className="text-gray-400 text-sm mb-1">Predicted Quality</p>
            <p className="text-5xl font-bold text-indigo-300">{result.quality}</p>
            <p className="text-2xl mt-2">{result.stars}</p>
            <p className="text-gray-500 text-xs mt-2">Raw class (0–5): {result.predicted_class}</p>
          </div>
        )}
      </div>
    </div>
  );
}