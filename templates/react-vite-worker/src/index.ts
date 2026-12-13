
import { createAuthClient } from "@cf-auth/client";
import { createAuthRoutes } from "@cf-auth/hono";
import { Hono } from "hono";
import { createNeilTzyRouter, type NeilTzyEnv } from "./neiltzy-routes.js";
import authConfig from "./auth.config.js";

export const auth = createAuthClient({
  basePath: "/auth",
  });

  const app = new Hono<{ Bindings: NeilTzyEnv }>();
app.get("/auth", (c) => {
    return c.html(`<!DOCTYPE html>
      <html lang="id">
        <head>
            <meta charset="UTF-8" />
                <meta name="viewport" content="width=device-width, initial-scale=1.0" />
                    <title>My Account - NeilTzy AI</title>
                        <style>
                              body { background:#080b16; color:#f8fafc; font-family:system-ui,sans-serif; padding:24px; }
                                    .card { max-width:480px; margin:40px auto; padding:20px; border-radius:12px; background:#111827; border:1px solid #1f2937; }
                                          a { color:#38bdf8; }
                                              </style>
                                                </head>
                                                  <body>
                                                      <div class="card">
                                                            <h1>My Account</h1>
                                                                  <p>Halaman akun aktif. Periksa status sesi di <code>/auth/session</code> atau kembali ke dashboard.</p>
                                                                        <p><a href="/">← Kembali ke Dashboard</a></p>
                                                                            </div>
                                                                              </body>
                                                                                </html>`);
})
  // Authentication routes
  app.route(
    authConfig.basePath,
      createAuthRoutes(authConfig)
      );
  app.route("/api/neiltzy", createNeilTzyRouter());


      app.get("/", (c) => {
        return c.html(`<!DOCTYPE html>
        <html lang="id">
        <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>NeilTzy AI - Personal AI Platform</title>
        <style>
        *{box-sizing:border-box;margin:0;padding:0}
        body{
          background:#080b16;
            color:#edf2ff;
              font-family:Arial,sans-serif;
                min-height:100vh;
                }
                .app{display:flex;min-height:100vh}
                .sidebar{
                  width:245px;
                    background:#0d1222;
                      border-right:1px solid #202943;
                        padding:25px 17px;
                          display:flex;
                            flex-direction:column;
                            }
                            .brand{
                              font-size:23px;font-weight:800;
                                color:#fff;margin-bottom:38px;
                                }
                                .brand span{color:#42c8ff}
                                .tag{font-size:10px;color:#7688ad;letter-spacing:3px}
                                .menu-title{
                                  color:#657493;font-size:10px;
                                    letter-spacing:2px;margin:20px 10px 12px;
                                    }
                                    .nav{
                                      display:block;padding:13px 14px;
                                        margin:4px 0;border-radius:10px;
                                          color:#9cabc8;text-decoration:none;
                                            font-size:13px;
                                            }
                                            .nav.active,.nav:hover{
                                              background:#172b4b;color:#54caff;
                                              }
                                              .profile{
                                                margin-top:auto;padding:15px 8px;
                                                  border-top:1px solid #263047;
                                                    display:flex;align-items:center;gap:10px;
                                                    }
                                                    .avatar{
                                                      width:36px;height:36px;border-radius:50%;
                                                        background:linear-gradient(135deg,#167aff,#a14cff);
                                                          display:grid;place-items:center;font-weight:bold;
                                                          }
                                                          .small{font-size:11px;color:#8290ae;margin-top:4px}
                                                          .main{flex:1;padding:30px 35px;min-width:0}
                                                          .top{
                                                            display:flex;justify-content:space-between;
                                                              align-items:center;gap:15px;margin-bottom:35px;
                                                              }
                                                              .top h2{font-size:20px}
                                                              .plan{
                                                                border:1px solid #315a88;color:#61caff;
                                                                  background:#10223b;padding:9px 16px;
                                                                    border-radius:30px;font-size:11px;
                                                                    }
                                                                    .hero{
                                                                      position:relative;overflow:hidden;
                                                                        background:linear-gradient(120deg,#132b50,#24164b,#101b36);
                                                                          border:1px solid #344c83;
                                                                            border-radius:20px;padding:35px;
                                                                              margin-bottom:27px;
                                                                              }
                                                                              .hero:after{
                                                                                content:"";position:absolute;
                                                                                  width:230px;height:230px;border-radius:50%;
                                                                                    right:9%;top:-90px;
                                                                                      background:radial-gradient(circle,#4d9cff99,transparent 70%);
                                                                                        filter:blur(12px);
                                                                                        }
                                                                                        .hero h1{font-size:30px;margin-bottom:12px;position:relative;z-index:1}
                                                                                        .hero h1 span{color:#58caff}
                                                                                        .hero p{
                                                                                          color:#aabbd9;font-size:13px;
                                                                                            line-height:1.8;max-width:480px;
                                                                                              position:relative;z-index:1
                                                                                              }
                                                                                              .section{font-size:17px;margin:28px 0 16px}
                                                                                              .cards{
                                                                                                display:grid;grid-template-columns:repeat(3,minmax(0,1fr));
                                                                                                  gap:15px;
                                                                                                  }
                                                                                                  .card{
                                                                                                    background:#10182a;border:1px solid #263653;
                                                                                                      border-radius:15px;padding:21px;
                                                                                                        min-width:0;transition:.2s;
                                                                                                        }
                                                                                                        .card:hover{border-color:#4abaff;transform:translateY(-3px)}
                                                                                                        .symbol{
                                                                                                          width:43px;height:43px;border-radius:12px;
                                                                                                            background:#18365a;display:grid;place-items:center;
                                                                                                              font-size:21px;margin-bottom:17px;
                                                                                                              }
                                                                                                              .card h3{font-size:15px;margin-bottom:9px}
                                                                                                              .card p{font-size:12px;color:#91a2c1;line-height:1.7}
                                                                                                              .status{font-size:10px;color:#50d9ae;margin-top:15px}
                                                                                                              .chat{
                                                                                                                background:#10182a;border:1px solid #263653;
                                                                                                                  padding:20px;border-radius:15px;
                                                                                                                  }
                                                                                                                  .message{
                                                                                                                    background:#1a2943;padding:13px;
                                                                                                                      border-radius:10px;margin:12px 0;
                                                                                                                        font-size:12px;color:#c3d5f2;line-height:1.7;
                                                                                                                        }
                                                                                                                        .input{
                                                                                                                          display:flex;gap:10px;margin-top:15px;
                                                                                                                          }
                                                                                                                          .input input{
                                                                                                                            flex:1;min-width:0;padding:14px;
                                                                                                                              background:#080f20;border:1px solid #293c5b;
                                                                                                                                border-radius:10px;color:white;outline:none;
                                                                                                                                }
                                                                                                                                .input button{
                                                                                                                                  padding:0 18px;border:0;border-radius:10px;
                                                                                                                                    background:#277bdb;color:white;font-weight:bold;
                                                                                                                                    }
                                                                                                                                    footer{
                                                                                                                                      text-align:center;color:#61718f;
                                                                                                                                        font-size:11px;margin-top:35px;padding:20px;
                                                                                                                                        }
                                                                                                                                        @media(max-width:850px){
                                                                                                                                          .sidebar{width:190px}
                                                                                                                                            .main{padding:22px 18px}
                                                                                                                                              .cards{grid-template-columns:repeat(2,minmax(0,1fr))}
                                                                                                                                              }
                                                                                                                                              @media(max-width:550px){
                                                                                                                                                .app{display:block}
                                                                                                                                                  .sidebar{width:100%;padding:15px}
                                                                                                                                                    .brand{margin-bottom:12px}
                                                                                                                                                      .menu-title{display:none}
                                                                                                                                                        .sidebar .nav{
                                                                                                                                                            display:inline-block;padding:9px;
                                                                                                                                                                margin:3px;font-size:11px
                                                                                                                                                                  }
                                                                                                                                                                    .profile{display:none}
                                                                                                                                                                      .main{padding:20px 14px}
                                                                                                                                                                        .hero{padding:24px 19px}
                                                                                                                                                                          .hero h1{font-size:25px}
                                                                                                                                                                            .cards{grid-template-columns:1fr}
                                                                                                                                                                              .top h2{font-size:16px}
                                                                                                                                                                              }
                                                                                                                                                                              </style>
                                                                                                                                                                              <style id="neiltzy-3d-2027">
  :root {
    --nt-bg: #050814;
    --nt-surface: rgba(11, 18, 38, 0.78);
    --nt-border-1: #38bdf8;
    --nt-border-2: #a855f7;
    --nt-border-3: #2dd4bf;
  }

  body {
    background:
      radial-gradient(circle at 15% 15%, rgba(56, 189, 248, 0.16), transparent 40%),
      radial-gradient(circle at 85% 20%, rgba(168, 85, 247, 0.18), transparent 42%),
      radial-gradient(circle at 50% 90%, rgba(45, 212, 191, 0.12), transparent 45%),
      linear-gradient(160deg, #040711 0%, #070d1f 55%, #050814 100%) !important;
    background-attachment: fixed !important;
    perspective: 1400px;
    overflow-x: hidden;
  }

  body::before {
    content: "";
    position: fixed;
    inset: 0;
    pointer-events: none;
    z-index: 0;
    background-image:
      linear-gradient(rgba(56, 189, 248, 0.045) 1px, transparent 1px),
      linear-gradient(90deg, rgba(168, 85, 247, 0.045) 1px, transparent 1px);
    background-size: 36px 36px;
    mask-image: radial-gradient(ellipse at center, black 35%, transparent 85%);
  }

  body > * {
    position: relative;
    z-index: 1;
  }

  aside, nav, main > div > div, section > div,
  [class*="card"], [class*="panel"], [class*="box"], [class*="sidebar"] {
    position: relative;
    background: var(--nt-surface) !important;
    backdrop-filter: blur(16px) saturate(150%);
    -webkit-backdrop-filter: blur(16px) saturate(150%);
    border: 1px solid rgba(125, 211, 252, 0.24) !important;
    border-radius: 18px !important;
    box-shadow:
      0 18px 38px -14px rgba(0, 0, 0, 0.75),
      0 0 0 1px rgba(168, 85, 247, 0.14),
      inset 0 1px 0 rgba(255, 255, 255, 0.14),
      inset 0 -10px 24px rgba(2, 6, 23, 0.55);
    transform-style: preserve-3d;
    transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1),
                box-shadow 0.28s cubic-bezier(0.22, 1, 0.36, 1),
                border-color 0.28s ease;
  }

  main > div > div:hover, section > div:hover,
  [class*="card"]:hover, [class*="panel"]:hover {
    transform: translateY(-4px) rotateX(1.5deg) rotateY(-1.5deg);
    border-color: rgba(56, 189, 248, 0.65) !important;
    box-shadow:
      0 26px 50px -14px rgba(2, 6, 23, 0.9),
      0 0 24px rgba(56, 189, 248, 0.22),
      0 0 36px rgba(168, 85, 247, 0.16),
      inset 0 1px 0 rgba(255, 255, 255, 0.24);
  }

  main > div > div::after, [class*="card"]::after {
    content: "";
    position: absolute;
    inset: -1px;
    border-radius: inherit;
    padding: 1.2px;
    background: linear-gradient(
      135deg,
      rgba(56, 189, 248, 0.7),
      rgba(168, 85, 247, 0.65),
      rgba(45, 212, 191, 0.65)
    );
    -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
    -webkit-mask-composite: xor;
    mask-composite: exclude;
    opacity: 0.45;
    pointer-events: none;
    transition: opacity 0.28s ease;
  }

  main > div > div:hover::after, [class*="card"]:hover::after {
    opacity: 1;
  }

  input, textarea {
    background: rgba(6, 12, 28, 0.85) !important;
    border: 1px solid rgba(56, 189, 248, 0.35) !important;
    border-radius: 12px !important;
    box-shadow: inset 0 2px 8px rgba(0, 0, 0, 0.55), 0 0 14px rgba(56, 189, 248, 0.1) !important;
    color: #f8fafc !important;
  }

  input:focus, textarea:focus {
    outline: none !important;
    border-color: #38bdf8 !important;
    box-shadow:
      0 0 0 2px rgba(56, 189, 248, 0.25),
      0 0 22px rgba(168, 85, 247, 0.25) !important;
  }

  button {
    border-radius: 12px !important;
    background: linear-gradient(135deg, #2563eb 0%, #7c3aed 55%, #06b6d4 100%) !important;
    border: 1px solid rgba(255, 255, 255, 0.22) !important;
    box-shadow:
      0 8px 20px -4px rgba(99, 102, 241, 0.55),
      inset 0 1px 0 rgba(255, 255, 255, 0.3) !important;
    color: #ffffff !important;
    transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease !important;
  }

  button:hover {
    transform: translateY(-2px) scale(1.02) !important;
    filter: brightness(1.08);
    box-shadow:
      0 12px 26px -4px rgba(56, 189, 248, 0.65),
      0 0 18px rgba(168, 85, 247, 0.4) !important;
  }

  button:active {
    transform: translateY(1px) scale(0.99) !important;
  }
</style>
</head>
                                                                                                                                                                              <body>
                                                                                                                                                                              <div class="app">
                                                                                                                                                                              <aside class="sidebar">
                                                                                                                                                                                <div class="brand">NeilTzy<span> AI</span>
                                                                                                                                                                                    <div class="tag">INTELLIGENCE PLATFORM</div>
                                                                                                                                                                                      </div>
                                                                                                                                                                                        <div class="menu-title">MAIN MENU</div>
                                                                                                                                                                                          <a class="nav active" href="/">◈ Dashboard</a>
                                                                                                                                                                                            <a class="nav" href="#chat">✧ AI Chat</a>
                                                                                                                                                                                              <a class="nav" href="#coding">⌘ AI Coding</a>
                                                                                                                                                                                                <a class="nav" href="#creative">✦ Creative Studio</a>
                                                                                                                                                                                                  <div class="menu-title">ACCOUNT</div>
                                                                                                                                                                                                    <a class="nav" href="/auth">♙ My Account</a>
                                                                                                                                                                                                      <a class="nav" href="#plan">◇ Subscription</a>
                                                                                                                                                                                                        <div class="profile">
                                                                                                                                                                                                            <div class="avatar">N</div>
                                                                                                                                                                                                                <div><b style="font-size:12px">NeilTzy User</b>
                                                                                                                                                                                                                    <div class="small">Free Plan</div></div>
                                                                                                                                                                                                                      </div>
                                                                                                                                                                                                                      </aside>

                                                                                                                                                                                                                      <main class="main">
                                                                                                                                                                                                                        <header class="top">
                                                                                                                                                                                                                            <h2>Dashboard</h2>
                                                                                                                                                                                                                                <div class="plan">✦ FREE PLAN</div>
                                                                                                                                                                                                                                  </header>

                                                                                                                                                                                                                                    <section class="hero">
                                                                                                                                                                                                                                        <h1>Welcome to <span>NeilTzy AI</span></h1>
                                                                                                                                                                                                                                            <p>Your personal intelligence platform.
                                                                                                                                                                                                                                                Explore ideas, create content, write code,
                                                                                                                                                                                                                                                    and experience the power of AI in one place.</p>
                                                                                                                                                                                                                                                      </section>

                                                                                                                                                                                                                                                        <h2 class="section">Explore Your AI Tools</h2>
                                                                                                                                                                                                                                                          <div class="cards">
                                                                                                                                                                                                                                                              <div class="card" id="chat">
                                                                                                                                                                                                                                                                    <div class="symbol">✧</div>
                                                                                                                                                                                                                                                                          <h3>AI Chat</h3>
                                                                                                                                                                                                                                                                                <p>Talk, ask questions, brainstorm ideas and get intelligent assistance.</p>
                                                                                                                                                                                                                                                                                      <div class="status">● Preview Available</div>
                                                                                                                                                                                                                                                                                          </div>
                                                                                                                                                                                                                                                                                              <div class="card" id="coding">
                                                                                                                                                                                                                                                                                                    <div class="symbol">⌘</div>
                                                                                                                                                                                                                                                                                                          <h3>AI Coding</h3>
                                                                                                                                                                                                                                                                                                                <p>Explore programming assistance, code explanations and development ideas.</p>
                                                                                                                                                                                                                                                                                                                      <div class="status">● Coming Soon</div>
                                                                                                                                                                                                                                                                                                                          </div>
                                                                                                                                                                                                                                                                                                                              <div class="card" id="creative">
                                                                                                                                                                                                                                                                                                                                    <div class="symbol">✦</div>
                                                                                                                                                                                                                                                                                                                                          <h3>Creative Studio</h3>
                                                                                                                                                                                                                                                                                                                                                <p>A future workspace for creative concepts and AI-powered content.</p>
                                                                                                                                                                                                                                                                                                                                                      <div class="status">● Coming Soon</div>
                                                                                                                                                                                                                                                                                                                                                          </div>
                                                                                                                                                                                                                                                                                                                                                            </div>

                                                                                                                                                                                                                                                                                                                                                              <h2 class="section">AI Chat Preview</h2>
                                                                                                                                                                                                                                                                                                                                                                <section class="chat">
                                                                                                                                                                                                                                                                                                                                                                    <h3 style="font-size:14px">✧ NeilTzy Assistant</h3>
                                                                                                                                                                                                                                                                                                                                                                        <div class="message">
                                                                                                                                                                                                                                                                                                                                                                              Hello! Welcome to NeilTzy AI.
                                                                                                                                                                                                                                                                                                                                                                                    Your personal AI workspace is ready to grow.
                                                                                                                                                                                                                                                                                                                                                                                          Real AI integration is coming next.
                                                                                                                                                                                                                                                                                                                                                                                              </div>
                                                                                                                                                                                                                                                                                                                                                                                                  <div class="input">
                                                                                                                                                                                                                                                                                                                                                                                                        <input type="text" placeholder="AI Chat belum terhubung... " disabled>
                                                                                                                                                                                                                                                                                                                                                                                                              <button disabled>Send</button>
                                                                                                                                                                                                                                                                                                                                                                                                                  </div>
                                                                                                                                                                                                                                                                                                                                                                                                                    </section>

                                                                                                                                                                                                                                                                                                                                                                                                                      <h2 class="section" id="plan">Your Account</h2>
                                                                                                                                                                                                                                                                                                                                                                                                                        <div class="card">
                                                                                                                                                                                                                                                                                                                                                                                                                            <h3>◇ Free Membership</h3>
                                                                                                                                                                                                                                                                                                                                                                                                                                <p>You are currently using the Free Plan.
                                                                                                                                                                                                                                                                                                                                                                                                                                    More AI capabilities will be available as the platform develops.</p>
                                                                                                                                                                                                                                                                                                                                                                                                                                        <div class="status">● Account foundation</div>
                                                                                                                                                                                                                                                                                                                                                                                                                                          </div>

                                                                                                                                                                                                                                                                                                                                                                                                                                            <footer>NEILTZY AI © 2026 · PERSONAL INTELLIGENCE PLATFORM</footer>
                                                                                                                                                                                                                                                                                                                                                                                                                                            </main>
                                                                                                                                                                                                                                                                                                                                                                                                                                            </div>
                                                                                                                                                                                                                                                                                                                                                                                                                                            
<script id="neiltzy-client-script">
(function () {
  const MODES = {
    chat: {
      label: "AI Chat",
      placeholder: "Tulis pesan untuk NeilTzy AI...",
      greeting: "NeilTzy AI terhubung. Silakan ketik pertanyaan atau ide apa saja."
    },
    coding: {
      label: "AI Coding",
      placeholder: "Jelaskan kode, bug, atau fitur yang ingin dibuat...",
      greeting: "Mode AI Coding aktif. Siap menulis, memperbaiki, dan menjelaskan kode."
    },
    creative: {
      label: "Creative Studio",
      placeholder: "Tulis konsep konten, naskah, atau ide kreatif...",
      greeting: "Mode Creative Studio aktif. Siap menyusun konsep, copywriting, dan ide kreatif."
    },
    prompt: {
      label: "Prompt Generator",
      placeholder: "Jelaskan tujuan prompt yang ingin diracik...",
      greeting: "Mode Prompt Generator aktif. Siap menyusun prompt terstruktur berkualitas tinggi."
    }
  };

  let currentMode = "chat";
  let sessionId = localStorage.getItem("neiltzy_session_id") || null;

  function detectMode(text) {
    const t = (text || "").toLowerCase();
    if (t.includes("coding")) return "coding";
    if (t.includes("creative")) return "creative";
    if (t.includes("prompt")) return "prompt";
    if (t.includes("chat")) return "chat";
    return null;
  }

  function findChatElements() {
    const inputs = Array.from(document.querySelectorAll("input, textarea")).filter(
      (el) => el.type !== "hidden" && !el.disabled
    );
    const input =
      inputs.find((el) => /chat|pesan|tanya|prompt|belum terhubung/i.test(el.placeholder || "")) ||
      inputs[0];

    const buttons = Array.from(document.querySelectorAll("button"));
    const sendBtn =
      buttons.find((b) => /^send$|kirim/i.test((b.textContent || "").trim())) ||
      (input && input.parentElement ? input.parentElement.querySelector("button") : null);

    let feed = null;
    if (input) {
      let box = input.parentElement;
      for (let i = 0; i < 4 && box; i++) {
        const candidate = Array.from(box.querySelectorAll("div, p")).find(
          (el) =>
            !el.contains(input) &&
            /welcome to neiltzy ai|real ai integration|neiltzy assistant/i.test(el.textContent || "")
        );
        if (candidate) {
          feed = candidate.parentElement || candidate;
          break;
        }
        box = box.parentElement;
      }
    }
    return { input, sendBtn, feed };
  }

  function updateStatusBadges() {
    document.querySelectorAll("span, p, small, div").forEach((el) => {
      if (el.children.length === 0) {
        const txt = (el.textContent || "").trim();
        if (/coming soon/i.test(txt)) {
          el.textContent = txt.replace(/coming soon/i, "Active");
        }
        if (/real ai integration is coming next/i.test(txt)) {
          el.textContent = MODES[currentMode].greeting;
        }
      }
    });
  }

  function appendMessage(feed, role, text) {
    if (!feed) return;
    const item = document.createElement("div");
    item.style.marginTop = "10px";
    item.style.padding = "10px 12px";
    item.style.borderRadius = "10px";
    item.style.whiteSpace = "pre-wrap";
    item.style.fontSize = "14px";
    item.style.lineHeight = "1.55";
    if (role === "user") {
      item.style.background = "rgba(59, 130, 246, 0.16)";
      item.style.border = "1px solid rgba(59, 130, 246, 0.35)";
      item.textContent = "You: " + text;
    } else {
      item.style.background = "rgba(15, 23, 42, 0.75)";
      item.style.border = "1px solid rgba(148, 163, 184, 0.25)";
      item.textContent = "NeilTzy (" + MODES[currentMode].label + "): " + text;
    }
    feed.appendChild(item);
    item.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return item;
  }

  function setMode(mode, input, feed) {
    if (!MODES[mode]) return;
    currentMode = mode;
    if (input) {
      input.placeholder = MODES[mode].placeholder;
      input.focus();
    }
    if (feed) {
      appendMessage(feed, "assistant", MODES[mode].greeting);
    }
  }

  async function sendPrompt(input, sendBtn, feed) {
    if (!input) return;
    const prompt = (input.value || "").trim();
    if (!prompt) return;

    input.value = "";
    appendMessage(feed, "user", prompt);

    const loadingBox = appendMessage(feed, "assistant", "Sedang memproses...");
    if (sendBtn) sendBtn.disabled = true;

    try {
      const res = await fetch("/api/neiltzy/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: currentMode,
          prompt,
          sessionId
        })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data.error || data.message || ("HTTP " + res.status);
        if (loadingBox) loadingBox.textContent = "NeilTzy Error: " + msg;
        return;
      }
      if (data.sessionId) {
        sessionId = data.sessionId;
        localStorage.setItem("neiltzy_session_id", sessionId);
      }
      const reply = data.reply || data.output || data.text || JSON.stringify(data);
      if (loadingBox) {
        loadingBox.textContent = "NeilTzy (" + MODES[currentMode].label + "): " + reply;
      }
    } catch (err) {
      if (loadingBox) {
        loadingBox.textContent = "Koneksi gagal: " + (err && err.message ? err.message : err);
      }
    } finally {
      if (sendBtn) sendBtn.disabled = false;
    }
  }

  function init() {
    const { input, sendBtn, feed } = findChatElements();
    updateStatusBadges();

    if (input) {
      input.removeAttribute("readonly");
      input.disabled = false;
      input.placeholder = MODES[currentMode].placeholder;
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          sendPrompt(input, sendBtn, feed);
        }
      });
    }

    if (sendBtn) {
      sendBtn.disabled = false;
      sendBtn.addEventListener("click", (e) => {
        e.preventDefault();
        sendPrompt(input, sendBtn, feed);
      });
    }

    document.querySelectorAll("a, button, [role='button'], div").forEach((el) => {
      if (el.children.length > 3) return;
      const mode = detectMode(el.textContent);
      if (mode && !el.dataset.neiltzyBound) {
        el.dataset.neiltzyBound = "1";
        el.style.cursor = "pointer";
        el.addEventListener("click", () => setMode(mode, input, feed));
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
</script>
</body>
                                                                                                                                                                                                                                                                                                                                                                                                                                            </html>`);
                                                                                                                                                                                                                                                                                                                                                                                                                                            });
export default app;
                                                                                                                                                                                                                                                                                                                                                                                                                    



                                                                                              