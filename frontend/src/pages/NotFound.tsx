import { useLocation, useNavigate } from "react-router-dom";
import { Home, ArrowLeft } from "lucide-react";
import cartersIcon from "@/assets/icon.png";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen flex items-center justify-center px-6"
      style={{ background: "linear-gradient(135deg, #f5f3ff 0%, #ede9fe 30%, #dbeafe 70%, #e0f2fe 100%)" }}
    >
      <div className="relative max-w-md w-full text-center">
        {/* Decorative blobs */}
        <div className="absolute -top-24 -left-16 w-56 h-56 rounded-full opacity-20 blur-2xl -z-10" style={{ background: "linear-gradient(135deg, #a78bfa, #8b5cf6)" }} />
        <div className="absolute -bottom-20 -right-12 w-64 h-64 rounded-full opacity-15 blur-2xl -z-10" style={{ background: "linear-gradient(135deg, #60a5fa, #3b82f6)" }} />

        <div className="bg-white rounded-3xl shadow-xl border border-white/80 p-8">
          <div className="flex justify-center mb-4">
            <img src={cartersIcon} alt="Carter's Care" className="h-14 w-14 rounded-2xl shadow-md" />
          </div>

          <h1
            className="text-7xl font-black mb-3 tracking-tight"
            style={{ background: "linear-gradient(135deg, #8b5cf6, #3b82f6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
          >
            404
          </h1>
          <h2 className="text-lg font-bold text-slate-800">Page not found</h2>
          <p className="text-sm text-slate-500 mt-1 mb-5">
            We couldn't find <code className="px-1.5 py-0.5 rounded-md bg-slate-100 text-[12px] text-slate-700 font-mono">{location.pathname}</code>
          </p>

          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            <button
              onClick={() => navigate(-1)}
              className="h-10 px-4 rounded-xl text-sm font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors inline-flex items-center justify-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Go back
            </button>
            <button
              onClick={() => navigate("/")}
              className="h-10 px-4 rounded-xl text-sm font-semibold text-white shadow-md hover:opacity-90 hover:scale-[1.02] active:scale-100 transition-all inline-flex items-center justify-center gap-2"
              style={{ background: "linear-gradient(135deg, #8b5cf6, #7c3aed)" }}
            >
              <Home className="h-4 w-4" />
              Take me home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
