import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";

import Products from "./pages/Products";
import Customers from "./pages/Customers";
import Sales from "./pages/Sales";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";

import { useAuth } from "./context/AuthContext";

// Espera o Firebase Auth e libera a rota
function PrivateRoute({ children }) {
  const { user, authLoading } = useAuth();
  if (authLoading) return <div style={{ padding: 24, color: "#fff" }}>Carregando…</div>;
  return user ? children : <Navigate to="/login" replace />;
}

// Evita ficar no /login se já estiver logado
function RedirectIfAuthed({ children }) {
  const { user, authLoading } = useAuth();
  if (authLoading) return null;
  return user ? <Navigate to="/" replace /> : children;
}

// Layout com navbar
function PrivateLayout({ children }) {
  return (
    <div className="min-h-screen bg-green-100 text-green-900">
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-6">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={
            <RedirectIfAuthed>
              <Login />
            </RedirectIfAuthed>
          }
        />

        <Route
          path="/"
          element={
            <PrivateRoute>
              <PrivateLayout>
                <Dashboard />
              </PrivateLayout>
            </PrivateRoute>
          }
        />

        <Route
          path="/products"
          element={
            <PrivateRoute>
              <PrivateLayout>
                <Products />
              </PrivateLayout>
            </PrivateRoute>
          }
        />

        <Route
          path="/customers"
          element={
            <PrivateRoute>
              <PrivateLayout>
                <Customers />
              </PrivateLayout>
            </PrivateRoute>
          }
        />

        <Route
          path="/sales"
          element={
            <PrivateRoute>
              <PrivateLayout>
                <Sales />
              </PrivateLayout>
            </PrivateRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}