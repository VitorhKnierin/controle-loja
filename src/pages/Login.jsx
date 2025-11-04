import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import logo from "../assets/msimports.png";
import "./login.css";

export default function Login() {
  const { login, user, authLoading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && user) navigate("/", { replace: true });
  }, [authLoading, user, navigate]);

  const mapError = (code) => {
    switch (code) {
      case "auth/invalid-email":
        return "E-mail inválido. Verifique e tente novamente.";
      case "auth/missing-password":
        return "Digite a senha.";
      case "auth/invalid-credential":
      case "auth/wrong-password":
      case "auth/user-not-found":
        return "E-mail ou senha incorretos.";
      case "auth/too-many-requests":
        return "Muitas tentativas. Aguarde alguns minutos e tente de novo.";
      case "auth/network-request-failed":
        return "Falha de rede. Verifique sua conexão.";
      default:
        return "Não foi possível entrar. Tente novamente.";
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const emailSan = email.trim().toLowerCase();
    if (!emailSan) {
      setError("Digite um e-mail.");
      return;
    }
    if (!password) {
      setError("Digite a senha.");
      return;
    }

    setSubmitting(true);
    const ok = await login(emailSan, password).catch((err) => {
      console.error(err);
      return false;
    });
    setSubmitting(false);

    if (!ok) setError("E-mail ou senha incorretos.");
    // O redirecionamento acontece no useEffect quando user chega
  };

  return (
    <div className="login-page">
      <div className="login-box">
        <div className="logo-container">
          <img src={logo} alt="MS Imports" className="logo" />
        </div>

        <h2 className="login-title">LOGIN</h2>
        {error && <p className="error">{error}</p>}

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="E-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            autoComplete="username"
          />
          <input
            type="password"
            placeholder="Senha"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
            autoComplete="current-password"
          />
          <button type="submit" className="button" disabled={authLoading || submitting}>
            {authLoading || submitting ? "Entrando..." : "Entrar"}
          </button>
        </form>
      </div>
    </div>
  );
}