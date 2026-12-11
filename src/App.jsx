import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import UserProvider from "./components/UserProvider";
import Home from "./pages/Home";
import Draw from "./pages/Draw";
import Gallery from "./pages/Gallery";
import Account from "./pages/Account";

// Practice loads TensorFlow.js, which is big, so it is only downloaded when that page opens.
const Practice = lazy(() => import("./pages/Practice"));

export default function App() {
  return (
    <UserProvider>
      <BrowserRouter>
        <Navbar />
        <main>
          <Suspense fallback={<p className="loading">Loading…</p>}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/practice" element={<Practice />} />
              <Route path="/draw" element={<Draw />} />
              <Route path="/gallery" element={<Gallery />} />
              <Route path="/account" element={<Account />} />
              {/* old links */}
              <Route path="/learn" element={<Navigate to="/practice" replace />} />
              <Route path="/signin" element={<Navigate to="/account" replace />} />
              <Route path="/signup" element={<Navigate to="/account" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
      </BrowserRouter>
    </UserProvider>
  );
}
