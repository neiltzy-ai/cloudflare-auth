import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js";

(() => {
  if (document.getElementById("neiltzy-3d-opening")) return;

  // 1. RENDER 3D FUTURISTIC GATE OVERLAY
  const overlay = document.createElement("div");
  overlay.id = "neiltzy-3d-opening";
  overlay.style.cssText =
    "position:fixed;inset:0;z-index:9999;background:radial-gradient(circle at top,#111c3a 0%,#060913 70%);display:flex;flex-direction:column;justify-content:space-between;padding:24px;color:#fff;overflow:hidden;font-family:system-ui,-apple-system,sans-serif;";

  overlay.innerHTML = `
    <div id="neiltzy-3d-stage" style="position:absolute;inset:0;z-index:0;"></div>

    <div style="position:relative;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:12px;">
      <span style="font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:#67e8f9;background:rgba(15,23,42,0.72);border:1px solid rgba(103,232,249,0.28);padding:6px 12px;border-radius:999px;backdrop-filter:blur(10px);">
        NEILTzy AI 2027 • 3D Neural Gate
      </span>
      <button id="btn-skip-3d" type="button" style="cursor:pointer;background:rgba(15,23,42,0.85);color:#e2e8f0;border:1px solid rgba(148,163,184,0.35);padding:8px 16px;border-radius:10px;font-size:13px;backdrop-filter:blur(10px);">
        Skip Intro →
      </button>
    </div>

    <div style="position:relative;z-index:1;max-width:720px;margin:auto 0;background:rgba(9,14,28,0.72);border:1px solid rgba(129,140,248,0.32);border-radius:20px;padding:24px;backdrop-filter:blur(14px);box-shadow:0 20px 50px rgba(0,0,0,0.55);">
      <h1 style="margin:0 0 10px;font-size:clamp(24px,5vw,42px);line-height:1.15;background:linear-gradient(90deg,#67e8f9,#a78bfa,#f472b6);-webkit-background-clip:text;-webkit-text-fill-color:transparent;">
        Next-Gen AI Workspace &amp; 3D Intelligence
      </h1>
      <p style="margin:0 0 14px;color:#cbd5e1;font-size:14px;line-height:1.65;">
        Sign in with Google to connect your account and store your projects and files directly in your linked Google storage, or jump straight into the workspace.
      </p>
      <p style="margin:0 0 20px;color:#94a3b8;font-size:13px;line-height:1.6;">
        We are actively scaling <strong>NEILTzy AI 2027</strong> and inviting ambitious developers to collaborate, contribute, and co-build the next generation of AI systems with <strong>NeilTzy</strong>.
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;">
        <button id="btn-google-gate" type="button" style="cursor:pointer;background:linear-gradient(135deg,#06b6d4,#7c3aed);color:#fff;border:0;padding:12px 18px;border-radius:12px;font-weight:600;font-size:14px;">
          Continue with Google &amp; Save Files
        </button>
        <button id="btn-enter-workspace" type="button" style="cursor:pointer;background:rgba(30,41,59,0.9);color:#f8fafc;border:1px solid rgba(148,163,184,0.35);padding:12px 18px;border-radius:12px;font-size:14px;">
          Enter AI Workspace
        </button>
        <a href="/auth" style="display:inline-flex;align-items:center;color:#67e8f9;border:1px solid rgba(103,232,249,0.35);padding:12px 16px;border-radius:12px;text-decoration:none;font-size:14px;">
          My Account
        </a>
      </div>
    </div>

    <div style="position:relative;z-index:1;display:flex;justify-content:space-between;align-items:center;font-size:12px;color:#94a3b8;">
      <span>Google-connected file storage • Dual AI Engine Ready</span>
      <span>Interactive 3D • Drag or move pointer</span>
    </div>
  `;

  document.body.appendChild(overlay);

  const stage = document.getElementById("neiltzy-3d-stage");
  const skipBtn = document.getElementById("btn-skip-3d");
  const enterBtn = document.getElementById("btn-enter-workspace");
  const googleBtn = document.getElementById("btn-google-gate");

  function closeGate() {
    overlay.style.opacity = "0";
    overlay.style.transition = "opacity 0.35s ease";
    setTimeout(() => {
      overlay.style.display = "none";
    }, 350);
  }

  skipBtn?.addEventListener("click", closeGate);
  enterBtn?.addEventListener("click", closeGate);
  googleBtn?.addEventListener("click", () => {
    window.location.href = "/auth";
  });

  if (stage && window.WebGLRenderingContext) {
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    stage.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.z = 6;

    const group = new THREE.Group();
    const coreMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.45, 1),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true })
    );
    group.add(coreMesh);

    const ringMesh = new THREE.Mesh(
      new THREE.TorusGeometry(2.25, 0.02, 16, 100),
      new THREE.MeshBasicMaterial({ color: 0xa78bfa })
    );
    ringMesh.rotation.x = Math.PI / 3;
    group.add(ringMesh);

    const starCount = 320;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starPositions[i] = (Math.random() - 0.5) * 14;
      starPositions[i + 1] = (Math.random() - 0.5) * 10;
      starPositions[i + 2] = (Math.random() - 0.5) * 10;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0x67e8f9, size: 0.045 }));
    group.add(stars);
    scene.add(group);

    let pointerX = 0;
    let pointerY = 0;
    window.addEventListener("pointermove", (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 1.2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 1.2;
    });

    window.addEventListener("resize", () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    let rafId = 0;
    function animate() {
      rafId = requestAnimationFrame(animate);
      coreMesh.rotation.y += 0.006;
      coreMesh.rotation.x += 0.003;
      ringMesh.rotation.z -= 0.004;
      stars.rotation.y += 0.0012;
      group.rotation.y += (pointerX - group.rotation.y) * 0.05;
      group.rotation.x += (-pointerY - group.rotation.x) * 0.05;
      renderer.render(scene, camera);
    }
    animate();

    const observer = new MutationObserver(() => {
      if (overlay.style.display === "none") {
        cancelAnimationFrame(rafId);
        renderer.dispose();
        observer.disconnect();
      }
    });
    observer.observe(overlay, { attributes: true, attributeFilter: ["style"] });
  }

  // 2. DUAL-ENGINE SELECTOR (GEMINI AI & CHATGPT) + SESSION MANAGEMENT
  const SESSION_KEY = "neiltzy_session_id";
  let currentSessionId = localStorage.getItem(SESSION_KEY) || null;
  let activeProvider = localStorage.getItem("neiltzy_ai_provider") || "gemini";

  const engineBar = document.createElement("div");
  engineBar.id = "neiltzy-engine-bar";
  engineBar.style.cssText =
    "position:fixed;bottom:14px;right:14px;z-index:50;display:flex;flex-wrap:wrap;gap:8px;align-items:center;background:rgba(15,23,42,0.92);border:1px solid rgba(103,232,249,0.35);padding:8px 12px;border-radius:14px;backdrop-filter:blur(12px);box-shadow:0 10px 25px rgba(0,0,0,0.45);";

  engineBar.innerHTML = `
    <span style="font-size:11px;color:#94a3b8;font-weight:600;">AI Engine:</span>
    <select id="neiltzy-provider-select" aria-label="Select AI Engine" style="background:#090e1c;color:#e2e8f0;border:1px solid rgba(129,140,248,0.4);border-radius:8px;padding:5px 10px;font-size:12px;">
      <option value="gemini">Gemini AI</option>
      <option value="chatgpt">ChatGPT (OpenAI)</option>
      <option value="auto">Auto (Dual Fallback)</option>
    </select>
    <button id="neiltzy-new-chat-btn" type="button" style="cursor:pointer;background:rgba(30,41,59,0.9);color:#67e8f9;border:1px solid rgba(103,232,249,0.3);border-radius:8px;padding:5px 10px;font-size:11px;">
      + New Session
    </button>
    <button id="neiltzy-replay-3d-btn" type="button" style="cursor:pointer;background:rgba(30,41,59,0.9);color:#c4b5fd;border:1px solid rgba(167,139,250,0.3);border-radius:8px;padding:5px 10px;font-size:11px;">
      3D Gate
    </button>
    <span id="neiltzy-chat-status" style="font-size:11px;color:#a78bfa;"></span>
  `;
  document.body.appendChild(engineBar);

  const providerSelect = document.getElementById("neiltzy-provider-select");
  const newChatBtn = document.getElementById("neiltzy-new-chat-btn");
  const replay3dBtn = document.getElementById("neiltzy-replay-3d-btn");
  const statusEl = document.getElementById("neiltzy-chat-status");

  if (providerSelect) {
    providerSelect.value = activeProvider;
    providerSelect.addEventListener("change", () => {
      activeProvider = providerSelect.value;
      localStorage.setItem("neiltzy_ai_provider", activeProvider);
    });
  }

  newChatBtn?.addEventListener("click", () => {
    currentSessionId = null;
    localStorage.removeItem(SESSION_KEY);
    if (statusEl) statusEl.textContent = "New session ready";
  });

  replay3dBtn?.addEventListener("click", () => {
    overlay.style.display = "flex";
    overlay.style.opacity = "1";
  });

  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input, init = {}) => {
    const url = typeof input === "string" ? input : input?.url || "";
    if (url.includes("/api/neiltzy/generate") && init?.body && typeof init.body === "string") {
      try {
        const payload = JSON.parse(init.body);
        payload.provider = activeProvider;
        payload.sessionId = payload.sessionId || localStorage.getItem(SESSION_KEY) || currentSessionId || null;
        if (statusEl) statusEl.textContent = `Processing (${activeProvider.toUpperCase()})...`;

        const res = await originalFetch(input, { ...init, body: JSON.stringify(payload) });
        res.clone().json().then((data) => {
          if (data?.sessionId) {
            currentSessionId = data.sessionId;
            localStorage.setItem(SESSION_KEY, data.sessionId);
          }
          if (statusEl) {
            statusEl.textContent = res.ok
              ? `Ready • ${(data?.provider || activeProvider).toUpperCase()}`
              : (data?.error || "API Error");
          }
        }).catch(() => {});
        return res;
      } catch (_) {}
    }
    return originalFetch(input, init);
  };
})();
