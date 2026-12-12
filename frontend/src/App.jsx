
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./components/Layout";

import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import Documents from "./pages/Documents";
import AIAssistant from "./pages/AIAssistant";
import Intelligence from "./pages/Intelligence";
import Comparison from "./pages/Comparison";
import VisualAnalysis from "./pages/VisualAnalysis";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="upload" element={<Upload />} />
          <Route path="documents" element={<Documents />} />
          <Route path="assistant" element={<AIAssistant />} />
          <Route path="intelligence" element={<Intelligence />} />
          <Route path="comparison" element={<Comparison />} />
          <Route path="visual" element={<VisualAnalysis />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
