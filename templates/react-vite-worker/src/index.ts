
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
                                                                              <script>
(function () {
  if (window.__neiltzyMobileChatReady) return;
  window.__neiltzyMobileChatReady = true;

  function isVisibleInput(el) {
    if (!el || !(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return false;
    if (el.type === "hidden" || el.disabled) return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function findChatInput(evTarget) {
    var active = document.activeElement;
    if (isVisibleInput(active)) return active;
    if (isVisibleInput(evTarget)) return evTarget;

    var headings = Array.prototype.slice.call(document.querySelectorAll("h1,h2,h3,h4,div,span,p"));
    var h = headings.find(function (el) {
      return (el.textContent || "").trim() === "AI Chat Preview";
    });
    var card = h ? h.closest("section, article, .card, [class*='card'], div") : null;
    if (card) {
      var scoped = Array.prototype.slice.call(card.querySelectorAll("textarea, input")).filter(isVisibleInput);
      var filled = scoped.find(function (el) { return (el.value || "").trim().length > 0; });
      if (filled) return filled;
      if (scoped[0]) return scoped[0];
    }

    var all = Array.prototype.slice.call(document.querySelectorAll("textarea, input")).filter(isVisibleInput);
    return all.find(function (el) { return (el.value || "").trim().length > 0; }) || all[0] || null;
  }

  function ensureBoard(inp) {
    var box = document.getElementById("neiltzy-chat-container");
    if (!box) {
      box = document.createElement("div");
      box.id = "neiltzy-chat-container";
      box.setAttribute("data-chat-board", "true");
      box.style.cssText =
        "display:flex;flex-direction:column;gap:10px;max-height:280px;overflow-y:auto;margin:12px 0;padding:12px;border-radius:14px;background:rgba(15,23,42,0.92);border:1px solid rgba(129,140,248,0.6);color:#f8fafc;font-size:13px;line-height:1.5;z-index:30;";

      var headings = Array.prototype.slice.call(document.querySelectorAll("h1,h2,h3,h4,div,span,p"));
      var h = headings.find(function (el) {
        return (el.textContent || "").trim() === "AI Chat Preview";
      });
      var card = h ? h.closest("section, article, .card, [class*='card']") : null;
      var row = inp ? (inp.closest("form, .input, .input-group, .row, div") || inp) : null;

      if (card && row && card.contains(row) && row.parentElement) {
        row.parentElement.insertBefore(box, row);
      } else if (inp && inp.parentElement) {
        inp.parentElement.insertBefore(box, inp);
      } else {
        document.body.appendChild(box);
      }
    }
    box.style.display = "flex";
    return box;
  }

  function addBubble(box, role, label, text) {
    var b = document.createElement("div");
    b.setAttribute("data-role", role);
    b.style.cssText =
      role === "user"
        ? "align-self:flex-end;max-width:88%;padding:9px 12px;border-radius:12px;background:rgba(59,130,246,0.35);border:1px solid rgba(96,165,250,0.6);color:#f8fafc;white-space:pre-wrap;word-break:break-word;"
        : "align-self:flex-start;max-width:88%;padding:9px 12px;border-radius:12px;background:rgba(30,41,59,0.98);border:1px solid rgba(148,163,184,0.35);color:#e2e8f0;white-space:pre-wrap;word-break:break-word;";
    b.textContent = label + ": " + text;
    box.appendChild(b);
    box.scrollTop = box.scrollHeight;
    return b;
  }

  function sendNow(explicitInput) {
    var inp = explicitInput || findChatInput(null);
    if (!inp) return false;
    var raw = inp.value || "";
    var cleanText = raw.replace(/\r?\n/g, " ").trim();
    if (!cleanText) return false;

    inp.value = "";
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    inp.dispatchEvent(new Event("change", { bubbles: true }));

    var box = ensureBoard(inp);
    addBubble(box, "user", "User Message", cleanText);
    var aiB = addBubble(box, "assistant", "AI Response", "Sedang memproses balasan...");

    fetch("/api/neiltzy/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: cleanText, mode: "chat" })
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok) {
            aiB.textContent = "AI Response: Gagal (" + String(data.error || data.message || res.status) + ")";
            return;
          }
          var out = data.reply || data.output || data.text || data.response || JSON.stringify(data);
          aiB.textContent = "AI Response: " + String(out);
          box.scrollTop = box.scrollHeight;
        });
      })
      .catch(function (err) {
        aiB.textContent = "AI Response: Kesalahan jaringan (" + (err && err.message ? err.message : String(err)) + ")";
      });

    return true;
  }

  document.addEventListener("keydown", function (e) {
    var isEnter = e.key === "Enter" || e.code === "Enter" || e.keyCode === 13 || e.which === 13;
    if (!isEnter || e.shiftKey || e.isComposing) return;
    var inp = findChatInput(e.target);
    if (inp && (inp.value || "").trim()) {
      e.preventDefault();
      e.stopPropagation();
      sendNow(inp);
    }
  }, true);

  document.addEventListener("input", function (e) {
    var inp = findChatInput(e.target);
    if (!inp) return;
    if (/\r|\n/.test(inp.value || "") && (inp.value || "").trim()) {
      e.preventDefault();
      e.stopPropagation();
      sendNow(inp);
    }
  }, true);

  document.addEventListener("beforeinput", function (e) {
    if (e.inputType !== "insertParagraph" && e.inputType !== "insertLineBreak") return;
    var inp = findChatInput(e.target);
    if (inp && (inp.value || "").trim()) {
      e.preventDefault();
      e.stopPropagation();
      sendNow(inp);
    }
  }, true);

  document.addEventListener("submit", function (e) {
    var formEl = e.target instanceof Element ? e.target : null;
    var fInp = formEl ? formEl.querySelector("textarea, input:not([type='hidden'])") : null;
    var inp = fInp || findChatInput(e.target);
    if (inp && (inp.value || "").trim()) {
      e.preventDefault();
      e.stopPropagation();
      sendNow(inp);
    }
  }, true);

  document.addEventListener("click", function (e) {
    var btn = e.target instanceof Element ? e.target.closest("button, [role='button']") : null;
    if (!btn) return;
    var lbl = ((btn.textContent || "") + " " + (btn.getAttribute("aria-label") || "")).toLowerCase();
    if (lbl.indexOf("send") !== -1 || lbl.indexOf("kirim") !== -1) {
      var inp = findChatInput(e.target);
      if (inp && (inp.value || "").trim()) {
        e.preventDefault();
        e.stopPropagation();
        sendNow(inp);
      }
    }
  }, true);
})();
</script>

<script>
(function () {
  if (window.__neiltzyForceEnterHook) return;
  window.__neiltzyForceEnterHook = true;

  function getFieldText(el) {
    if (!el) return "";
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      return el.value || "";
    }
    if (el instanceof HTMLElement && el.isContentEditable) {
      return el.innerText || el.textContent || "";
    }
    return "";
  }

  function setFieldText(el, val) {
    if (!el) return;
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      el.value = val;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (el instanceof HTMLElement && el.isContentEditable) {
      el.textContent = val;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  function isEditableCandidate(el) {
    if (!el) return false;
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
      if (el.type === "hidden" || el.disabled) return false;
      var r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    }
    if (el instanceof HTMLElement && el.isContentEditable) {
      var r2 = el.getBoundingClientRect();
      return r2.width > 0 && r2.height > 0;
    }
    return false;
  }

  function locateInput(evTarget) {
    var active = document.activeElement;
    if (isEditableCandidate(active)) return active;
    if (evTarget instanceof Element) {
      var ed = evTarget.closest("input, textarea, [contenteditable='true'], [contenteditable='']");
      if (isEditableCandidate(ed)) return ed;
    }
    var all = Array.prototype.slice.call(
      document.querySelectorAll("textarea, input, [contenteditable='true'], [contenteditable='']")
    ).filter(isEditableCandidate);
    var withText = all.find(function (el) { return getFieldText(el).trim().length > 0; });
    return withText || all[0] || null;
  }

  function ensureChatBox(inp) {
    var box = document.getElementById("neiltzy-chat-container");
    if (!box) {
      box = document.createElement("div");
      box.id = "neiltzy-chat-container";
      box.style.cssText =
        "display:flex;flex-direction:column;gap:10px;max-height:280px;overflow-y:auto;margin:12px 0;padding:12px;border-radius:14px;background:rgba(15,23,42,0.94);border:1px solid rgba(129,140,248,0.65);color:#f8fafc;font-size:13px;line-height:1.5;z-index:50;";

      var headings = Array.prototype.slice.call(document.querySelectorAll("h1,h2,h3,h4,div,span,p"));
      var h = headings.find(function (el) {
        return (el.textContent || "").trim() === "AI Chat Preview";
      });
      var card = h ? h.closest("section, article, .card, [class*='card']") : null;
      var row = inp ? (inp.closest("form, .input, .input-group, .row, div") || inp) : null;

      if (card && row && card.contains(row) && row.parentElement) {
        row.parentElement.insertBefore(box, row);
      } else if (inp && inp.parentElement) {
        inp.parentElement.insertBefore(box, inp);
      } else {
        document.body.appendChild(box);
      }
    }
    box.style.display = "flex";
    return box;
  }

  function pushBubble(box, role, label, text) {
    var d = document.createElement("div");
    d.setAttribute("data-role", role);
    d.style.cssText =
      role === "user"
        ? "align-self:flex-end;max-width:88%;padding:9px 12px;border-radius:12px;background:rgba(59,130,246,0.38);border:1px solid rgba(96,165,250,0.65);color:#f8fafc;white-space:pre-wrap;word-break:break-word;"
        : "align-self:flex-start;max-width:88%;padding:9px 12px;border-radius:12px;background:rgba(30,41,59,0.98);border:1px solid rgba(148,163,184,0.38);color:#e2e8f0;white-space:pre-wrap;word-break:break-word;";
    d.textContent = label + ": " + text;
    box.appendChild(d);
    box.scrollTop = box.scrollHeight;
    return d;
  }

  function runSend(evTarget) {
    var inp = locateInput(evTarget);
    if (!inp) return false;
    var clean = getFieldText(inp).replace(/\r?\n/g, " ").trim();
    if (!clean) return false;

    setFieldText(inp, "");
    var box = ensureChatBox(inp);
    pushBubble(box, "user", "User Message", clean);
    var aiNode = pushBubble(box, "assistant", "AI Response", "Sedang memproses balasan...");

    fetch("/api/neiltzy/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: clean, mode: "chat" })
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok) {
            aiNode.textContent = "AI Response: Gagal (" + String(data.error || data.message || res.status) + ")";
            return;
          }
          var out = data.reply || data.output || data.text || data.response || JSON.stringify(data);
          aiNode.textContent = "AI Response: " + String(out);
          box.scrollTop = box.scrollHeight;
        });
      })
      .catch(function (err) {
        aiNode.textContent = "AI Response: Kesalahan jaringan (" + (err && err.message ? err.message : String(err)) + ")";
      });

    return true;
  }

  window.addEventListener("keydown", function (e) {
    var isEnter = e.key === "Enter" || e.code === "Enter" || e.keyCode === 13 || e.which === 13;
    if (!isEnter || e.shiftKey || e.isComposing) return;
    if (runSend(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  window.addEventListener("beforeinput", function (e) {
    if (e.inputType !== "insertParagraph" && e.inputType !== "insertLineBreak") return;
    if (runSend(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  window.addEventListener("input", function (e) {
    var inp = locateInput(e.target);
    if (inp && /\r|\n/.test(getFieldText(inp)) && runSend(inp)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  window.addEventListener("submit", function (e) {
    if (runSend(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
})();
</script>

<script>
(function () {
  if (window.__neiltzyMasterEnterV1) return;
  window.__neiltzyMasterEnterV1 = true;

  function getVal(el) {
    if (!el) return "";
    if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") return el.value || "";
    if (el.isContentEditable) return el.innerText || el.textContent || "";
    return "";
  }

  function setVal(el, v) {
    if (!el) return;
    if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
      el.value = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (el.isContentEditable) {
      el.textContent = v;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  function isUsableField(el) {
    if (!el || !(el instanceof HTMLElement)) return false;
    var tag = el.tagName;
    var isField = (tag === "TEXTAREA" || tag === "INPUT" || el.isContentEditable);
    if (!isField) return false;
    if (el.disabled || el.type === "hidden") return false;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }

  function pickChatField(evTarget) {
    if (evTarget instanceof HTMLElement) {
      var direct = evTarget.closest("textarea, input, [contenteditable='true'], [contenteditable='']");
      if (isUsableField(direct)) return direct;
    }
    var active = document.activeElement;
    if (isUsableField(active)) return active;

    var byId = document.getElementById("neiltzy-real-chat-textarea");
    if (isUsableField(byId)) return byId;

    var fields = Array.prototype.slice.call(
      document.querySelectorAll("textarea, input, [contenteditable='true'], [contenteditable='']")
    ).filter(isUsableField);

    var typed = fields.find(function (f) { return getVal(f).trim().length > 0; });
    return typed || fields[0] || null;
  }

  function getOrCreateBoard(field) {
    var board = document.getElementById("neiltzy-chat-container");
    if (!board) {
      board = document.createElement("div");
      board.id = "neiltzy-chat-container";
    }
    board.style.display = "flex";
    board.style.flexDirection = "column";
    board.style.gap = "8px";
    board.style.maxHeight = "260px";
    board.style.overflowY = "auto";
    board.style.margin = "10px 0";
    board.style.padding = "10px";
    board.style.borderRadius = "12px";
    board.style.background = "rgba(15, 23, 42, 0.95)";
    board.style.border = "1px solid rgba(129, 140, 248, 0.65)";
    board.style.color = "#f8fafc";
    board.style.fontSize = "13px";
    board.style.lineHeight = "1.45";
    board.style.position = "relative";
    board.style.zIndex = "50";

    if (!board.parentElement) {
      var row = field ? (field.closest("form, .input, .input-group, div") || field) : null;
      if (row && row.parentElement) {
        row.parentElement.insertBefore(board, row);
      } else {
        document.body.appendChild(board);
      }
    }
    return board;
  }

  function addMsgBubble(board, isUser, prefix, text) {
    var bubble = document.createElement("div");
    bubble.style.maxWidth = "88%";
    bubble.style.padding = "8px 12px";
    bubble.style.borderRadius = "10px";
    bubble.style.whiteSpace = "pre-wrap";
    bubble.style.wordBreak = "break-word";
    if (isUser) {
      bubble.style.alignSelf = "flex-end";
      bubble.style.background = "rgba(59, 130, 246, 0.38)";
      bubble.style.border = "1px solid rgba(96, 165, 250, 0.65)";
      bubble.style.color = "#f8fafc";
    } else {
      bubble.style.alignSelf = "flex-start";
      bubble.style.background = "rgba(30, 41, 59, 0.98)";
      bubble.style.border = "1px solid rgba(148, 163, 184, 0.4)";
      bubble.style.color = "#e2e8f0";
    }
    bubble.textContent = prefix + ": " + text;
    board.appendChild(bubble);
    board.scrollTop = board.scrollHeight;
    return bubble;
  }

  function submitChat(evTarget) {
    var field = pickChatField(evTarget);
    if (!field) return false;

    var raw = getVal(field);
    var text = raw.replace(/
?
/g, " ").trim();
    if (!text) return false;

    setVal(field, "");
    var board = getOrCreateBoard(field);
    addMsgBubble(board, true, "User Message", text);
    var replyBubble = addMsgBubble(board, false, "AI Response", "Sedang memproses balasan...");

    fetch("/api/neiltzy/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: text, mode: "chat" })
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) {
          if (!r.ok) {
            replyBubble.textContent = "AI Response: Gagal (" + String(data.error || data.message || r.status) + ")";
            return;
          }
          var out = data.reply || data.output || data.text || data.response || JSON.stringify(data);
          replyBubble.textContent = "AI Response: " + String(out);
          board.scrollTop = board.scrollHeight;
        });
      })
      .catch(function (err) {
        replyBubble.textContent = "AI Response: Kesalahan koneksi (" + (err && err.message ? err.message : String(err)) + ")";
      });

    return true;
  }

  window.addEventListener("keydown", function (e) {
    var enter = e.key === "Enter" || e.code === "Enter" || e.keyCode === 13 || e.which === 13;
    if (!enter || e.shiftKey || e.isComposing) return;
    if (submitChat(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  window.addEventListener("beforeinput", function (e) {
    if (e.inputType !== "insertParagraph" && e.inputType !== "insertLineBreak") return;
    if (submitChat(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  window.addEventListener("input", function (e) {
    var f = pickChatField(e.target);
    if (f && /[
]/.test(getVal(f)) && submitChat(f)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
})();
</script>
<script>
(function () {
  if (window.__neiltzyDedicatedChatRoom) return;
  window.__neiltzyDedicatedChatRoom = true;

  var ROOM_ID = "neiltzy-chat-room";

  function getText(el) {
    if (!el) return "";
    if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") return el.value || "";
    if (el.isContentEditable) return el.innerText || el.textContent || "";
    return "";
  }

  function setText(el, val) {
    if (!el) return;
    if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
      el.value = val;
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));
    } else if (el.isContentEditable) {
      el.textContent = val;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }

  function isVisibleField(el) {
    if (!el || !(el instanceof HTMLElement)) return false;
    var okTag = el.tagName === "TEXTAREA" || el.tagName === "INPUT" || el.isContentEditable;
    if (!okTag) return false;
    if (el.disabled || el.type === "hidden") return false;
    var rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function findInputField(evTarget) {
    if (evTarget instanceof HTMLElement) {
      var near = evTarget.closest("textarea, input, [contenteditable='true'], [contenteditable='']");
      if (isVisibleField(near)) return near;
    }
    if (isVisibleField(document.activeElement)) return document.activeElement;

    var byId = document.getElementById("neiltzy-real-chat-textarea");
    if (isVisibleField(byId)) return byId;

    var list = Array.prototype.slice.call(
      document.querySelectorAll("textarea, input, [contenteditable='true'], [contenteditable='']")
    ).filter(isVisibleField);

    var nonEmpty = list.find(function (el) { return getText(el).trim().length > 0; });
    return nonEmpty || list[0] || null;
  }

  function ensureChatRoom(anchorField) {
    var room = document.getElementById(ROOM_ID);
    if (!room) {
      room = document.createElement("section");
      room.id = ROOM_ID;
      room.setAttribute("aria-label", "Ruangan Hasil Obrolan NeilTzy AI");

      var header = document.createElement("div");
      header.id = "neiltzy-chat-room-header";
      header.textContent = "Ruangan Obrolan NeilTzy AI";
      header.style.fontSize = "12px";
      header.style.fontWeight = "700";
      header.style.letterSpacing = "0.04em";
      header.style.color = "#a5b4fc";
      header.style.paddingBottom = "6px";
      header.style.borderBottom = "1px solid rgba(148, 163, 184, 0.25)";

      var feed = document.createElement("div");
      feed.id = "neiltzy-chat-room-feed";
      feed.style.display = "flex";
      feed.style.flexDirection = "column";
      feed.style.gap = "8px";
      feed.style.maxHeight = "260px";
      feed.style.overflowY = "auto";

      room.appendChild(header);
      room.appendChild(feed);
    }

    room.style.display = "flex";
    room.style.flexDirection = "column";
    room.style.gap = "8px";
    room.style.margin = "10px 0";
    room.style.padding = "12px";
    room.style.borderRadius = "14px";
    room.style.background = "rgba(15, 23, 42, 0.96)";
    room.style.border = "1px solid rgba(129, 140, 248, 0.65)";
    room.style.color = "#f8fafc";
    room.style.fontSize = "13px";
    room.style.lineHeight = "1.45";
    room.style.position = "relative";
    room.style.zIndex = "60";

    if (!room.parentElement) {
      var targetRow = anchorField
        ? (anchorField.closest("form, .input, .input-group, div") || anchorField)
        : null;
      if (targetRow && targetRow.parentElement) {
        targetRow.parentElement.insertBefore(room, targetRow);
      } else {
        document.body.appendChild(room);
      }
    }

    return document.getElementById("neiltzy-chat-room-feed") || room;
  }

  function appendBubble(feed, isUser, label, message) {
    var bubble = document.createElement("div");
    bubble.style.maxWidth = "88%";
    bubble.style.padding = "8px 12px";
    bubble.style.borderRadius = "10px";
    bubble.style.whiteSpace = "pre-wrap";
    bubble.style.wordBreak = "break-word";
    if (isUser) {
      bubble.style.alignSelf = "flex-end";
      bubble.style.background = "rgba(59, 130, 246, 0.38)";
      bubble.style.border = "1px solid rgba(96, 165, 250, 0.65)";
      bubble.style.color = "#f8fafc";
    } else {
      bubble.style.alignSelf = "flex-start";
      bubble.style.background = "rgba(30, 41, 59, 0.98)";
      bubble.style.border = "1px solid rgba(148, 163, 184, 0.4)";
      bubble.style.color = "#e2e8f0";
    }
    bubble.textContent = label + ": " + message;
    feed.appendChild(bubble);
    feed.scrollTop = feed.scrollHeight;
    return bubble;
  }

  function dispatchChatFromRoom(evTarget) {
    var field = findInputField(evTarget);
    if (!field) return false;

    var clean = getText(field).replace(/
?
/g, " ").trim();
    if (!clean) return false;

    setText(field, "");
    var feed = ensureChatRoom(field);
    appendBubble(feed, true, "User Message", clean);
    var aiBubble = appendBubble(feed, false, "AI Response", "Sedang memproses balasan...");

    fetch("/api/neiltzy/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: clean, mode: "chat" })
    })
      .then(function (res) {
        return res.json().catch(function () { return {}; }).then(function (data) {
          if (!res.ok) {
            aiBubble.textContent = "AI Response: Gagal (" + String(data.error || data.message || res.status) + ")";
            return;
          }
          var reply = data.reply || data.output || data.text || data.response || JSON.stringify(data);
          aiBubble.textContent = "AI Response: " + String(reply);
          feed.scrollTop = feed.scrollHeight;
        });
      })
      .catch(function (err) {
        aiBubble.textContent = "AI Response: Kesalahan koneksi (" + (err && err.message ? err.message : String(err)) + ")";
      });

    return true;
  }

  window.addEventListener("keydown", function (e) {
    var isEnter = e.key === "Enter" || e.code === "Enter" || e.keyCode === 13 || e.which === 13;
    if (!isEnter || e.shiftKey || e.isComposing) return;
    if (dispatchChatFromRoom(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  window.addEventListener("beforeinput", function (e) {
    if (e.inputType !== "insertParagraph" && e.inputType !== "insertLineBreak") return;
    if (dispatchChatFromRoom(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  window.addEventListener("input", function (e) {
    var field = findInputField(e.target);
    if (field && /[
]/.test(getText(field)) && dispatchChatFromRoom(field)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);
})();
</script>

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
                                                                                                                                                                                                                                                                                                                                                                                                        <input type="text" placeholder="AI Chat Tulis pesan untuk NeilTzy AI...... " enterkeyhint="send" style="font-size:16px;">
                                                                                                                                                                                                                                                                                                                                                                                                              <button>Send</button>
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
      inputs.find((el) => /chat|pesan|tanya|prompt|Tulis pesan untuk NeilTzy AI.../i.test(el.placeholder || "")) ||
      inputs[0];

    const buttons = Array.from(document.querySelectorAll("button"));
    const sendBtn =
      buttons.find((b) => /^send$|kirim/i.test((b.textContent || "").trim())) ||
      (input && input.parentElement ? input.parentElement.querySelector("button") : null);

    let feed = null;
    if (!input || (input.tagName !== "INPUT" && input.tagName !== "TEXTAREA")) {
  const allNodes = Array.from(document.querySelectorAll("div, span, p, button, input, textarea"));
  const previewHolder = allNodes.find((el) => {
    const txt = (el.textContent || "").trim();
    return txt.includes("AI Chat Tulis pesan untuk NeilTzy AI") || txt.includes("Tulis pesan untuk NeilTzy AI");
  });

  if (previewHolder) {
    const host = previewHolder.parentElement || previewHolder;
    const chatContainer =
      (sendBtn && sendBtn.closest("section, article, div")) ||
      document.querySelector(".input")?.parentElement ||
      document.body;
    let chatFeed = document.getElementById("neiltzy-chat-feed") as HTMLDivElement | null;
    if (!chatFeed && chatContainer) {
      chatFeed = document.createElement("div");
      chatFeed.id = "neiltzy-chat-feed";
      chatFeed.style.cssText =
        "max-height:240px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;margin-bottom:10px;padding:10px;border-radius:12px;background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.2);font-size:13px;line-height:1.45;";
      const inputRow = document.querySelector(".input") || sendBtn?.parentElement || null;
      if (inputRow && inputRow.parentElement) {
        inputRow.parentElement.insertBefore(chatFeed, inputRow);
      } else {
        chatContainer.prepend(chatFeed);
      }
    }

    const inputRow =
      (document.querySelector(".input") as HTMLElement | null) ||
      (sendBtn && sendBtn.parentElement) ||
      null;
    const chatSection =
      (inputRow && inputRow.closest("section, article, .card, .panel, div")) ||
      document.body;

    let chatContainer = document.getElementById("neiltzy-chat-container") as HTMLDivElement | null;
    if (!chatContainer && chatSection) {
      chatContainer = document.createElement("div");
      chatContainer.id = "neiltzy-chat-container";
      chatContainer.setAttribute("data-role", "chat-container");
      chatContainer.style.cssText =
        "max-height:260px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;margin:10px 0;padding:12px;border-radius:14px;background:rgba(15,23,42,0.62);border:1px solid rgba(148,163,184,0.22);font-size:13px;line-height:1.5;";

      const welcomeBubble = document.createElement("div");
      welcomeBubble.setAttribute("data-message-role", "assistant");
      welcomeBubble.style.cssText =
        "align-self:flex-start;max-width:88%;padding:9px 12px;border-radius:12px;background:rgba(30,41,59,0.9);color:#e2e8f0;";
      welcomeBubble.textContent = "AI Response: Siap membantu percakapanmu.";
      chatContainer.appendChild(welcomeBubble);

      if (inputRow && inputRow.parentElement) {
        inputRow.parentElement.insertBefore(chatContainer, inputRow);
      } else {
        chatSection.prepend(chatContainer);
      }
    }

    const existingSend =
      sendBtn ||
      Array.from(host.querySelectorAll("button")).find((b) => /^send$|^kirim$/i.test((b.textContent || "").trim())) ||
      null;

    const realInput = document.createElement("textarea");
    realInput.id = "neiltzy-real-chat-textarea";
    realInput.rows = 1;
    realInput.placeholder = "AI Chat Tulis pesan untuk NeilTzy AI...";
    realInput.readOnly = false;
    realInput.disabled = false;
    realInput.setAttribute("enterkeyhint", "send");
    realInput.style.cssText =
      "flex:1;min-width:0;min-height:42px;max-height:110px;resize:none;border-radius:10px;border:1px solid rgba(148,163,184,0.45);background:rgba(15,23,42,0.9);color:#f8fafc;padding:10px 12px;font-size:16px;line-height:1.35;pointer-events:auto;touch-action:manipulation;position:relative;z-index:20;";

    if (existingSend && existingSend.parentElement) {
      existingSend.parentElement.insertBefore(realInput, existingSend);
      previewHolder.remove();
      sendBtn = existingSend;
    } else {
      previewHolder.replaceWith(realInput);
const sendFromRealInput = () => {
  const raw = realInput.value || "";
  const msg = raw.replace(/\r?\n/g, " ").trim();
  if (!msg) return;
  realInput.value = "";
  realInput.dispatchEvent(new Event("input", { bubbles: true }));

  const boardId = "neiltzy-chat-container";
  let board = document.getElementById(boardId);
  if (!board) {
    board = document.createElement("div");
    board.id = boardId;
    board.style.cssText =
      "display:flex;flex-direction:column;gap:8px;max-height:240px;overflow-y:auto;margin:10px 0;padding:10px;border-radius:12px;background:rgba(15,23,42,0.92);border:1px solid rgba(129,140,248,0.6);color:#f8fafc;font-size:13px;line-height:1.45;z-index:40;";
    const hostRow = (realInput.parentElement) || document.body;
    if (hostRow.parentElement) {
      hostRow.parentElement.insertBefore(board, hostRow);
    } else {
      hostRow.appendChild(board);
    }
  }
  board.style.display = "flex";

  const makeBubble = (role, text) => {
    const item = document.createElement("div");
    item.style.cssText =
      role === "user"
        ? "align-self:flex-end;max-width:88%;padding:8px 12px;border-radius:10px;background:rgba(59,130,246,0.35);border:1px solid rgba(96,165,250,0.6);color:#f8fafc;white-space:pre-wrap;word-break:break-word;"
        : "align-self:flex-start;max-width:88%;padding:8px 12px;border-radius:10px;background:rgba(30,41,59,0.98);border:1px solid rgba(148,163,184,0.35);color:#e2e8f0;white-space:pre-wrap;word-break:break-word;";
    item.textContent = text;
    board.appendChild(item);
    board.scrollTop = board.scrollHeight;
    return item;
  };

  makeBubble("user", "User Message: " + msg);
  const aiItem = makeBubble("ai", "AI Response: Sedang memproses balasan...");

  fetch("/api/neiltzy/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: msg, mode: "chat" }),
  })
    .then(async (res) => {
      const data = (await res.json().catch(() => ({}))), unknown>;
      if (!res.ok) {
        aiItem.textContent =
          "AI Response: Gagal (" + String(data.error || data.message || res.status) + ")";
        return;
      }
      const reply =
        data.reply || data.output || data.text || data.response || JSON.stringify(data);
      aiItem.textContent = "AI Response: " + String(reply);
      board.scrollTop = board.scrollHeight;
    })
    .catch((err) => {
      aiItem.textContent =
        "AI Response: Koneksi gagal (" +
        (err instanceof Error ? err.message : String(err)) +
        ")";
    });
};

realInput.addEventListener("keydown", (ev) => {
  if ((ev.key === "Enter" || ev.keyCode === 13) && !ev.shiftKey && !ev.isComposing) {
    ev.preventDefault();
    ev.stopPropagation();
    sendFromRealInput();
  }
});

realInput.addEventListener("input", () => {
  if (/\r|\n/.test(realInput.value || "")) {
    sendFromRealInput();
  }
});

if (sendBtn) {
  sendBtn.addEventListener("click", (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    sendFromRealInput();
  });
}

    }
    input = realInput;
    if (!realInput.dataset.neiltzyDirectEnter) {
      realInput.dataset.neiltzyDirectEnter = "1";
      const runSend = () => {
        const cleaned = (realInput.value || "").replace(/\r?\n/g, " ").trim();
        if (!cleaned) return;
        realInput.value = cleaned;
        const targetFeed =
          (document.getElementById("neiltzy-chat-container") as HTMLElement | null) ||
          (typeof feed !== "undefined" ? (feed as HTMLElement | null) : null);
        if (targetFeed) {
          const userMsg = document.createElement("div");
          userMsg.setAttribute("data-message-role", "user");
          userMsg.style.cssText =
            "align-self:flex-end;max-width:88%;padding:9px 12px;border-radius:12px;background:rgba(59,130,246,0.28);border:1px solid rgba(96,165,250,0.45);color:#f8fafc;";
          userMsg.textContent = "User Message: " + cleaned;
          targetFeed.appendChild(userMsg);
          targetFeed.scrollTop = targetFeed.scrollHeight;
        }

        const activeFeed = document.getElementById("neiltzy-chat-container") || document.getElementById("neiltzy-chat-feed") || (typeof feed !== "undefined" ? feed : (document.querySelector("#chat-feed, .chat-feed, [data-chat-feed]") || null));
        const activeBtn = (sendBtn || existingSend || document.querySelector("button")) as HTMLButtonElement | null;
        if (typeof sendPrompt === "function") {
          sendPrompt(realInput, activeBtn, activeFeed);
        } else if (activeBtn) {
          activeBtn.disabled = false;
          activeBtn.removeAttribute("disabled");
          activeBtn.click();
        }
      };

      realInput.addEventListener("keydown", (e: Event) => {
        const ke = e as KeyboardEvent;
        const isEnter = ke.key === "Enter" || ke.code === "Enter" || ke.keyCode === 13 || ke.which === 13;
        if (!isEnter || ke.shiftKey || ke.isComposing) return;
        e.preventDefault();
        e.stopPropagation();
        runSend();
      });

      realInput.addEventListener("input", () => {
        if ((realInput.value || "").includes("\n")) {
          runSend();
        }
      });
    }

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
/* NEILTZY_DUAL_CHAT_HISTORY_START */
<script>
(function () {
  if (window.__neiltzyDualRoomV1) return;
  window.__neiltzyDualRoomV1 = true;

  var LIVE_ROOM_ID = "neiltzy-chat-room";
  var LIVE_FEED_ID = "neiltzy-chat-room-feed";
  var HISTORY_ROOM_ID = "neiltzy-prompt-history-room";
  var HISTORY_LIST_ID = "neiltzy-prompt-history-list";
  var STORAGE_KEY = "neiltzy_prompt_history_v1";
  var isSending = false;

  function readInputText(el) {
    try {
      if (!el) return "";
      if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") return String(el.value || "");
      if (el.isContentEditable) return String(el.innerText || el.textContent || "");
      return "";
    } catch (_) {
      return "";
    }
  }

  function clearInputText(el) {
    try {
      if (!el) return;
      if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
        el.value = "";
        el.dispatchEvent(new Event("input", { bubbles: true }));
        el.dispatchEvent(new Event("change", { bubbles: true }));
      } else if (el.isContentEditable) {
        el.textContent = "";
        el.dispatchEvent(new Event("input", { bubbles: true }));
      }
    } catch (_) {}
  }

  function isVisibleField(el) {
    try {
      if (!el || !(el instanceof HTMLElement)) return false;
      var tag = el.tagName;
      if (!(tag === "TEXTAREA" || tag === "INPUT" || el.isContentEditable)) return false;
      if (el.disabled || el.type === "hidden") return false;
      var rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    } catch (_) {
      return false;
    }
  }

  function locateActiveInput(evTarget) {
    try {
      if (evTarget instanceof HTMLElement) {
        var near = evTarget.closest("textarea, input, [contenteditable='true'], [contenteditable='']");
        if (isVisibleField(near)) return near;
      }
      if (isVisibleField(document.activeElement)) return document.activeElement;

      var realBox = document.getElementById("neiltzy-real-chat-textarea");
      if (isVisibleField(realBox)) return realBox;

      var all = Array.prototype.slice.call(
        document.querySelectorAll("textarea, input, [contenteditable='true'], [contenteditable='']")
      ).filter(isVisibleField);

      var filled = all.find(function (f) { return readInputText(f).trim().length > 0; });
      return filled || all[0] || null;
    } catch (_) {
      return null;
    }
  }

  function loadBackupHistory() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveBackupHistory(entries) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(-50)));
    } catch (_) {}
  }

  function ensureLiveRoom(anchorInput) {
    var room = document.getElementById(LIVE_ROOM_ID);
    if (!room) {
      room = document.createElement("section");
      room.id = LIVE_ROOM_ID;

      var head = document.createElement("div");
      head.id = "neiltzy-chat-room-header";
      head.textContent = "Ruangan Obrolan Aktif";
      head.style.cssText =
        "font-size:12px;font-weight:700;color:#c7d2fe;padding-bottom:6px;border-bottom:1px solid rgba(148,163,184,0.25);";

      var feed = document.createElement("div");
      feed.id = LIVE_FEED_ID;
      feed.style.cssText =
        "display:flex;flex-direction:column;gap:8px;max-height:240px;overflow-y:auto;";

      room.appendChild(head);
      room.appendChild(feed);
    }

    room.style.cssText =
      "display:flex;flex-direction:column;gap:8px;margin:10px 0;padding:12px;border-radius:14px;background:rgba(15,23,42,0.96);border:1px solid rgba(129,140,248,0.7);color:#f8fafc;font-size:13px;line-height:1.45;position:relative;z-index:60;";

    if (!room.parentElement) {
      var row = anchorInput ? (anchorInput.closest("form, .input, .input-group, div") || anchorInput) : null;
      if (row && row.parentElement) {
        row.parentElement.insertBefore(room, row);
      } else {
        document.body.appendChild(room);
      }
    }

    return document.getElementById(LIVE_FEED_ID) || room;
  }

  function ensureHistoryRoom(anchorInput) {
    var hRoom = document.getElementById(HISTORY_ROOM_ID);
    if (!hRoom) {
      hRoom = document.createElement("aside");
      hRoom.id = HISTORY_ROOM_ID;

      var topBar = document.createElement("div");
      topBar.style.cssText =
        "display:flex;align-items:center;justify-content:space-between;gap:8px;padding-bottom:6px;border-bottom:1px solid rgba(148,163,184,0.22);";

      var title = document.createElement("span");
      title.textContent = "Riwayat Prompt & Generate (Cadangan Lokal)";
      title.style.cssText = "font-size:12px;font-weight:700;color:#93c5fd;";

      var clearBtn = document.createElement("button");
      clearBtn.type = "button";
      clearBtn.textContent = "Hapus Riwayat";
      clearBtn.style.cssText =
        "font-size:11px;padding:3px 8px;border-radius:8px;background:rgba(30,41,59,0.9);color:#e2e8f0;border:1px solid rgba(148,163,184,0.35);cursor:pointer;";
      clearBtn.addEventListener("click", function () {
        saveBackupHistory([]);
        renderHistoryList();
      });

      topBar.appendChild(title);
      topBar.appendChild(clearBtn);

      var list = document.createElement("div");
      list.id = HISTORY_LIST_ID;
      list.style.cssText =
        "display:flex;flex-direction:column;gap:8px;max-height:220px;overflow-y:auto;";

      hRoom.appendChild(topBar);
      hRoom.appendChild(list);
    }

    hRoom.style.cssText =
      "display:flex;flex-direction:column;gap:8px;margin:10px 0;padding:12px;border-radius:14px;background:rgba(9,13,26,0.94);border:1px solid rgba(56,189,248,0.45);color:#e2e8f0;font-size:12px;line-height:1.45;position:relative;z-index:55;";

    var liveRoom = document.getElementById(LIVE_ROOM_ID);
    if (!hRoom.parentElement) {
      if (liveRoom && liveRoom.parentElement) {
        liveRoom.parentElement.insertBefore(hRoom, liveRoom.nextSibling);
      } else if (anchorInput && anchorInput.parentElement) {
        anchorInput.parentElement.appendChild(hRoom);
      } else {
        document.body.appendChild(hRoom);
      }
    }

    return document.getElementById(HISTORY_LIST_ID) || hRoom;
  }

  function renderHistoryList(anchorInput) {
    var list = ensureHistoryRoom(anchorInput);
    var entries = loadBackupHistory();
    list.innerHTML = "";

    if (!entries.length) {
      var empty = document.createElement("div");
      empty.textContent = "Belum ada riwayat prompt atau hasil generate tersimpan.";
      empty.style.color = "#94a3b8";
      list.appendChild(empty);
      return;
    }

    entries.slice().reverse().forEach(function (item) {
      var card = document.createElement("div");
      card.style.cssText =
        "padding:8px 10px;border-radius:10px;background:rgba(15,23,42,0.92);border:1px solid rgba(148,163,184,0.22);display:flex;flex-direction:column;gap:4px;";

      var meta = document.createElement("div");
      meta.textContent = (item.time || "") + " • Status: " + (item.status || "Tercatat");
      meta.style.cssText = "font-size:10px;color:#94a3b8;";

      var pLine = document.createElement("div");
      pLine.textContent = "Prompt: " + (item.prompt || "");
      pLine.style.cssText = "color:#bfdbfe;white-space:pre-wrap;word-break:break-word;";

      var rLine = document.createElement("div");
      rLine.textContent = "Hasil Generate: " + (item.response || "");
      rLine.style.cssText = "color:#f1f5f9;white-space:pre-wrap;word-break:break-word;";

      card.appendChild(meta);
      card.appendChild(pLine);
      card.appendChild(rLine);
      list.appendChild(card);
    });
  }

  function recordToHistoryRoom(record, anchorInput) {
    var entries = loadBackupHistory();
    entries.push(record);
    saveBackupHistory(entries);
    renderHistoryList(anchorInput);
    return entries.length - 1;
  }

  function updateHistoryRecord(idx, patch, anchorInput) {
    var entries = loadBackupHistory();
    if (idx < 0 || idx >= entries.length) return;
    entries[idx] = Object.assign({}, entries[idx], patch);
    saveBackupHistory(entries);
    renderHistoryList(anchorInput);
  }

  function addLiveBubble(feed, isUser, prefix, text) {
    var b = document.createElement("div");
    b.style.cssText = isUser
      ? "align-self:flex-end;max-width:88%;padding:8px 12px;border-radius:10px;background:rgba(59,130,246,0.38);border:1px solid rgba(96,165,250,0.65);color:#f8fafc;white-space:pre-wrap;word-break:break-word;"
      : "align-self:flex-start;max-width:88%;padding:8px 12px;border-radius:10px;background:rgba(30,41,59,0.98);border:1px solid rgba(148,163,184,0.4);color:#e2e8f0;white-space:pre-wrap;word-break:break-word;";
    b.textContent = prefix + ": " + text;
    feed.appendChild(b);
    feed.scrollTop = feed.scrollHeight;
    return b;
  }

  function sendChatAndSyncRooms(evTarget) {
    window.__neiltzySendNow = sendChatAndSyncRooms;
    try {
      if (isSending) return true;
      var box = locateActiveInput(evTarget);
      if (!box) return false;

      var promptText = readInputText(box).replace(/\r?\n/g, " ").trim();
      if (!promptText) return false;

      isSending = true;
      clearInputText(box);

      var feed = ensureLiveRoom(box);
      addLiveBubble(feed, true, "User Message", promptText);
      var aiBubble = addLiveBubble(feed, false, "AI Response", "Sedang memproses balasan...");

      var stamp = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      var histIndex = recordToHistoryRoom({
        time: stamp,
        status: "Memproses",
        prompt: promptText,
        response: "Sedang memproses balasan..."
      }, box);

      fetch("/api/neiltzy/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: promptText, mode: "chat" })
      })
        .then(function (res) {
          return res.json().catch(function () { return {}; }).then(function (data) {
            if (!res.ok) {
              var errMsg = "Gagal (" + String(data.error || data.message || res.status) + ")";
              aiBubble.textContent = "AI Response: " + errMsg;
              updateHistoryRecord(histIndex, { status: "Error", response: errMsg }, box);
              return;
            }
            var reply = String(data.reply || data.output || data.text || data.response || JSON.stringify(data));
            aiBubble.textContent = "AI Response: " + reply;
            feed.scrollTop = feed.scrollHeight;
            updateHistoryRecord(histIndex, { status: "Selesai", response: reply }, box);
          });
        })
        .catch(function (err) {
          var netMsg = "Kesalahan koneksi (" + (err && err.message ? err.message : String(err)) + ")";
          aiBubble.textContent = "AI Response: " + netMsg;
          updateHistoryRecord(histIndex, { status: "Offline/Error", response: netMsg }, box);
        })
        .finally(function () {
          isSending = false;
        });

      return true;
    } catch (_) {
      isSending = false;
      return false;
    }
  }

  function isEnterKey(e) {
    return !!(e && (e.key === "Enter" || e.code === "Enter" || e.keyCode === 13 || e.which === 13));
  }

  window.addEventListener("keydown", function (e) {
    if (!isEnterKey(e) || e.shiftKey || e.isComposing) return;
    if (sendChatAndSyncRooms(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  window.addEventListener("beforeinput", function (e) {
    if (e.inputType !== "insertParagraph" && e.inputType !== "insertLineBreak") return;
    if (sendChatAndSyncRooms(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  window.addEventListener("input", function (e) {
    var box = locateActiveInput(e.target);
    if (box && /[\r\n]/.test(readInputText(box)) && sendChatAndSyncRooms(box)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  window.addEventListener("submit", function (e) {
    if (sendChatAndSyncRooms(e.target)) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  window.addEventListener("click", function (e) {
    var btn = e.target instanceof Element ? e.target.closest("button, [role='button']") : null;
    if (!btn) return;
    var lbl = ((btn.textContent || "") + " " + (btn.getAttribute("aria-label") || "")).toLowerCase();
    if (lbl.indexOf("send") !== -1 || lbl.indexOf("kirim") !== -1) {
      if (sendChatAndSyncRooms(e.target)) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
  }, true);

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { renderHistoryList(null); });
  } else {
    renderHistoryList(null);
  }
})();
</script>
/* NEILTZY_DUAL_CHAT_HISTORY_END */
/* NEILTZY_PUBLIC_ENTER_TUNE_START */
<script>
(function () {
  if (window.__neiltzyPublicEnterTuned) return;
  window.__neiltzyPublicEnterTuned = true;

  function isPureEnter(e) {
    if (!e || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return false;
    return e.key === "Enter" || e.code === "Enter" || e.keyCode === 13 || e.which === 13;
  }

  function handlePublicEnter(e) {
    if (!isPureEnter(e)) return;
    var el = e.target;
    if (!(el instanceof HTMLElement)) return;
    var box = el.closest("textarea, input, [contenteditable='true'], [contenteditable='']");
    if (!box) return;
    if (box.tagName === "INPUT" && ["submit", "button", "checkbox", "radio", "file"].indexOf((box.type || "").toLowerCase()) !== -1) {
      return;
    }
    e.preventDefault();
    if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation();
    e.stopPropagation();

    var text = box.tagName === "TEXTAREA" || box.tagName === "INPUT"
      ? String(box.value || "")
      : String(box.innerText || box.textContent || "");
    if (!text.trim()) return;

    if (typeof window.__neiltzySendNow === "function") {
      window.__neiltzySendNow(box);
      return;
    }
    var sendBtn = (box.closest("form, section, div") || document).querySelector(
      "button[type='submit'], [aria-label*='send' i], [aria-label*='kirim' i]"
    );
    if (sendBtn instanceof HTMLElement) {
      sendBtn.click();
    }
  }

  window.addEventListener("keydown", handlePublicEnter, true);
  document.addEventListener("keydown", handlePublicEnter, true);
})();
</script>
/* NEILTZY_PUBLIC_ENTER_TUNE_END */
</body>
                                                                                                                                                                                                                                                                                                                                                                                                                                            </html>`);
                                                                                                                                                                                                                                                                                                                                                                                                                                            });



if (typeof document !== "undefined" && !(window as unknown as Record<string, unknown>).__neiltzyUnifiedBound) {
  (window as unknown as Record<string, unknown>).__neiltzyUnifiedBound = true;

  

  

  

  
}

const findActiveChatInput = (
  evTarget: EventTarget | null
): HTMLInputElement | HTMLTextAreaElement | null => {
  if (typeof document === "undefined") return null;
  const isVisibleField = (el: Element): el is HTMLInputElement | HTMLTextAreaElement => {
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return false;
    if (el.type === "hidden" || el.disabled) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  };

  const active = document.activeElement;
  if (active && isVisibleField(active)) return active;
  if (evTarget instanceof Element && isVisibleField(evTarget)) return evTarget;

  const heading = Array.from(document.querySelectorAll("h1,h2,h3,h4,div,span,p")).find(
    (el) => (el.textContent || "").trim() === "AI Chat Preview"
  );
  const sectionRoot = heading
    ? (heading.closest("section, article, .card, [class*='card'], div") as HTMLElement | null)
    : null;

  if (sectionRoot) {
    const scoped = Array.from(sectionRoot.querySelectorAll("textarea, input")).filter(isVisibleField);
    const filledScoped = scoped.find((el) => Boolean((el.value || "").trim()));
    if (filledScoped) return filledScoped;
    if (scoped[0]) return scoped[0];
  }

  const allVisible = Array.from(document.querySelectorAll("textarea, input")).filter(isVisibleField);
  return allVisible.find((el) => Boolean((el.value || "").trim())) || allVisible[0] || null;
};

const triggerChatSend = (
  inp: HTMLInputElement | HTMLTextAreaElement | null,
  btn: HTMLElement | null
): boolean => {
  const targetInput = inp || findActiveChatInput(null);
  if (!targetInput) return false;

  const promptText = (targetInput.value || "").replace(/\r?\n/g, " ").trim();
  if (!promptText) return false;

  targetInput.value = "";
  targetInput.dispatchEvent(new Event("input", { bubbles: true }));
  targetInput.dispatchEvent(new Event("change", { bubbles: true }));

  let chatBox = document.getElementById("neiltzy-chat-container") as HTMLDivElement | null;
  if (!chatBox) {
    chatBox = document.createElement("div");
    chatBox.id = "neiltzy-chat-container";
    chatBox.setAttribute("data-chat-feed", "true");
    chatBox.style.cssText =
      "display:flex;flex-direction:column;gap:10px;max-height:280px;overflow-y:auto;margin:12px 0;padding:12px;border-radius:14px;background:rgba(15,23,42,0.88);border:1px solid rgba(129,140,248,0.45);color:#f8fafc;font-size:13px;line-height:1.5;z-index:20;";

    const heading = Array.from(document.querySelectorAll("h1,h2,h3,h4,div,span,p")).find(
      (el) => (el.textContent || "").trim() === "AI Chat Preview"
    );
    const previewCard =
      (heading &&
        (heading.closest("section, article, .card, [class*='card']") as HTMLElement | null)) ||
      (targetInput.closest("section, article, form, .card, [class*='card']") as HTMLElement | null) ||
      (targetInput.parentElement as HTMLElement | null);
    const inputRow =
      (targetInput.closest("form, .input, .input-group, .row, div") as HTMLElement | null) ||
      targetInput;

    if (previewCard && inputRow && previewCard.contains(inputRow) && inputRow.parentElement) {
      inputRow.parentElement.insertBefore(chatBox, inputRow);
    } else if (targetInput.parentElement) {
      targetInput.parentElement.insertBefore(chatBox, targetInput);
    } else {
      document.body.appendChild(chatBox);
    }
  }
  chatBox.style.display = "flex";

  const appendMsg = (role: "user" | "assistant", prefix: string, text: string) => {
    const bubble = document.createElement("div");
    bubble.setAttribute("data-role", role);
    bubble.style.cssText =
      role === "user"
        ? "align-self:flex-end;max-width:88%;padding:9px 12px;border-radius:12px;background:rgba(59,130,246,0.32);border:1px solid rgba(96,165,250,0.55);color:#f8fafc;white-space:pre-wrap;word-break:break-word;"
        : "align-self:flex-start;max-width:88%;padding:9px 12px;border-radius:12px;background:rgba(30,41,59,0.96);border:1px solid rgba(148,163,184,0.3);color:#e2e8f0;white-space:pre-wrap;word-break:break-word;";
    bubble.textContent = prefix + ": " + text;
    chatBox!.appendChild(bubble);
    chatBox!.scrollTop = chatBox!.scrollHeight;
    return bubble;
  };

  appendMsg("user", "User Message", promptText);
  const aiBubble = appendMsg("assistant", "AI Response", "Sedang memproses balasan...");

  fetch("/api/neiltzy/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ prompt: promptText, mode: "chat" }),
  })
    .then(async (res) => {
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        aiBubble.textContent =
          "AI Response: Gagal (" + String(data.error || data.message || res.status) + ")";
        return;
      }
      const replyText =
        data.reply || data.output || data.text || data.response || JSON.stringify(data);
      aiBubble.textContent = "AI Response: " + String(replyText);
      chatBox!.scrollTop = chatBox!.scrollHeight;
    })
    .catch((err: unknown) => {
      aiBubble.textContent =
        "AI Response: Kesalahan jaringan (" +
        (err instanceof Error ? err.message : String(err)) +
        ")";
    });

  return true;
};

if (
  typeof document !== "undefined" &&
  !(window as unknown as Record<string, unknown>).__neiltzyChatUnifiedBound
) {
  (window as unknown as Record<string, unknown>).__neiltzyChatUnifiedBound = true;

  document.addEventListener(
    "keydown",
    (e: Event) => {
      const ke = e as KeyboardEvent;
      const isEnter =
        ke.key === "Enter" ||
        ke.code === "Enter" ||
        ke.keyCode === 13 ||
        ke.which === 13;
      if (!isEnter || ke.shiftKey || ke.isComposing) return;
      const inp = findActiveChatInput(e.target);
      if (inp && (inp.value || "").trim()) {
        e.preventDefault();
        e.stopPropagation();
        triggerChatSend(inp, null);
      }
    },
    true
  );

  document.addEventListener(
    "beforeinput",
    (e: Event) => {
      const ie = e as InputEvent;
      if (ie.inputType !== "insertParagraph" && ie.inputType !== "insertLineBreak") return;
      const inp = findActiveChatInput(e.target);
      if (inp && (inp.value || "").trim()) {
        e.preventDefault();
        e.stopPropagation();
        triggerChatSend(inp, null);
      }
    },
    true
  );

  document.addEventListener(
    "submit",
    (e: Event) => {
      const formEl = e.target instanceof Element ? e.target : null;
      const formInput = formEl
        ? (formEl.querySelector("textarea, input:not([type='hidden'])") as
            | HTMLInputElement
            | HTMLTextAreaElement
            | null)
        : null;
      const inp = formInput || findActiveChatInput(e.target);
      if (inp && (inp.value || "").trim()) {
        e.preventDefault();
        e.stopPropagation();
        triggerChatSend(inp, null);
      }
    },
    true
  );

  document.addEventListener(
    "click",
    (e: Event) => {
      const btn =
        e.target instanceof Element ? (e.target.closest("button, [role='button']") as HTMLElement | null) : null;
      if (!btn) return;
      const label = ((btn.textContent || "") + " " + (btn.getAttribute("aria-label") || "")).toLowerCase();
      if (label.includes("send") || label.includes("kirim")) {
        const inp = findActiveChatInput(e.target);
        if (inp && (inp.value || "").trim()) {
          e.preventDefault();
          e.stopPropagation();
          triggerChatSend(inp, btn);
        }
      }
    },
    true
  );
}
export default app;
                                                                                                                                                                                                                                                                                                                                                                                                                    



                                                                                              




function bindEnterToSend() {
  try {
    const findChatInputAndBtn = () => {
      const container =
        document.querySelector(".input") ||
        document.querySelector('[class*="input"]') ||
        document.body;

      const sendBtnEl =
        (container && (container.querySelector("button") as HTMLElement | null)) ||
        (Array.from(document.querySelectorAll("button")).find((b) =>
          /^send$|^kirim$/i.test((b.textContent || "").trim())
        ) as HTMLElement | null) ||
        null;

      const inputEl =
        (container &&
          (container.querySelector("input, textarea") as HTMLInputElement | HTMLTextAreaElement | null)) ||
        (Array.from(document.querySelectorAll("input, textarea")).find((el) => {
          const inp = el as HTMLInputElement | HTMLTextAreaElement;
          return inp.type !== "hidden";
        }) as HTMLInputElement | HTMLTextAreaElement | null);

      return { inputEl, sendBtnEl };
    };

    const { inputEl, sendBtnEl } = findChatInputAndBtn();
    if (sendBtnEl) {
      (sendBtnEl as HTMLButtonElement).disabled = false;
      sendBtnEl.removeAttribute("disabled");
    }
    if (inputEl) {
      inputEl.disabled = false;
      inputEl.readOnly = false;
      inputEl.removeAttribute("disabled");
      inputEl.removeAttribute("readonly");
      inputEl.setAttribute("enterkeyhint", "send");
    }

    if (!(window as unknown as Record<string, boolean>).__neiltzyCaptureEnterBound) {
        (window as unknown as Record<string, boolean>).__neiltzyCaptureEnterBound = true;

        const ensureChatContainer = (inpEl: HTMLElement, btnEl: HTMLElement | null) => {
          let box = document.getElementById("neiltzy-chat-container") as HTMLDivElement | null;
          if (!box) {
            box = document.createElement("div");
            box.id = "neiltzy-chat-container";
            box.setAttribute("data-role", "chat-container");
            box.style.cssText =
              "max-height:260px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;margin:10px 0;padding:12px;border-radius:14px;background:rgba(15,23,42,0.65);border:1px solid rgba(148,163,184,0.25);font-size:13px;line-height:1.5;";
            const anchorRow =
              (inpEl.closest(".input, form, .row, div") as HTMLElement | null) ||
              (btnEl && btnEl.parentElement) ||
              inpEl;
            if (anchorRow && anchorRow.parentElement) {
              anchorRow.parentElement.insertBefore(box, anchorRow);
            } else {
              document.body.appendChild(box);
            }
          }
          return box;
        };













        const appendBubble = (box: HTMLElement, role: "user" | "assistant", text: string) => {
          const el = document.createElement("div");
          el.setAttribute("data-message-role", role);
          el.style.cssText =
            role === "user"
              ? "align-self:flex-end;max-width:88%;padding:9px 12px;border-radius:12px;background:rgba(59,130,246,0.28);border:1px solid rgba(96,165,250,0.45);color:#f8fafc;white-space:pre-wrap;"
              : "align-self:flex-start;max-width:88%;padding:9px 12px;border-radius:12px;background:rgba(30,41,59,0.92);border:1px solid rgba(148,163,184,0.2);color:#e2e8f0;white-space:pre-wrap;";
          el.textContent = (role === "user" ? "User Message: " : "AI Response: ") + text;
          box.appendChild(el);
          box.scrollTop = box.scrollHeight;
          return el;
        };

        document.addEventListener(
          "keydown",
          (e: Event) => {
            const ke = e as KeyboardEvent;
            const isEnter =
              ke.key === "Enter" ||
              ke.code === "Enter" ||
              ke.keyCode === 13 ||
              ke.which === 13;
            if (!isEnter || ke.shiftKey || ke.isComposing) return;

            const { inputEl: foundInput, sendBtnEl: curBtn } = findChatInputAndBtn();
            const active = document.activeElement;
            const candidate =
              active instanceof HTMLTextAreaElement ||
              (active instanceof HTMLInputElement && active.type !== "hidden")
                ? active
                : e.target instanceof HTMLTextAreaElement ||
                    (e.target instanceof HTMLInputElement && e.target.type !== "hidden")
                  ? e.target
                  : foundInput;

            if (!candidate) return;

            const isFocusedOrInsideChat =
              active === candidate ||
              e.target === candidate ||
              (e.target instanceof Element &&
                Boolean(e.target.closest(".input, #neiltzy-chat-container, form")));

            if (!isFocusedOrInsideChat && active !== document.body) return;

            const promptText = (candidate.value || "").replace(/\r?\n/g, " ").trim();
            if (!promptText) {
              e.preventDefault();
              return;
            }

            e.preventDefault();
            e.stopPropagation();

            const chatBox = ensureChatContainer(candidate, curBtn);
            appendBubble(chatBox, "user", promptText);
            candidate.value = "";

            const replyBubble = appendBubble(chatBox, "assistant", "Memproses balasan...");
            fetch("/api/neiltzy/generate", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ prompt: promptText, mode: "chat" }),
            })
              .then(async (res) => {
                const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
                if (!res.ok) {
                  replyBubble.textContent =
                    "AI Response: Error (" + String(data.error || data.message || res.status) + ")";
                  return;
                }
                const out =
                  data.reply || data.output || data.text || data.response || JSON.stringify(data);
                replyBubble.textContent = "AI Response: " + String(out);
                chatBox.scrollTop = chatBox.scrollHeight;
              })
              .catch((err: unknown) => {
                replyBubble.textContent =
                  "AI Response: Koneksi gagal (" +
                  (err instanceof Error ? err.message : String(err)) +
                  ")";
              });
          },
          true
        );
      }
  } catch {}
}

function ensureMobileChatReady() {
  try {
    const inputs = Array.from(document.querySelectorAll("input, textarea")).filter((el) => {
      const inp = el as HTMLInputElement | HTMLTextAreaElement;
      return inp.type !== "hidden" && !inp.disabled;
    }) as Array<HTMLInputElement | HTMLTextAreaElement>;

    let input: HTMLInputElement | HTMLTextAreaElement | null =
      inputs.find((el) => /chat|pesan|tanya|prompt|belum terhubung|neiltzy/i.test(el.placeholder || "")) ||
      inputs[0] ||
      null;

    if (!input) {
      const allNodes = Array.from(document.querySelectorAll("div, span, p, button"));
      const previewHolder = allNodes.find((el) => {
        const txt = (el.textContent || "").trim();
        return txt.includes("AI Chat Tulis pesan untuk NeilTzy AI") || txt.includes("Tulis pesan untuk NeilTzy AI");
      });

      if (previewHolder) {
        const host = (previewHolder.parentElement || previewHolder) as HTMLElement;
        host.style.maxWidth = "100%";
        host.style.boxSizing = "border-box";
        host.style.display = "flex";
        host.style.alignItems = "center";
        host.style.gap = "8px";
        host.style.minWidth = "0";

        const existingSend =
          Array.from(host.querySelectorAll("button")).find((b) => /^send$|^kirim$/i.test((b.textContent || "").trim())) ||
          null;

        const realInput = document.createElement("textarea");
        realInput.id = "neiltzy-real-chat-textarea";
        realInput.rows = 1;
        realInput.placeholder = "Tulis pesan untuk NeilTzy AI...";
        realInput.readOnly = false;
        realInput.disabled = false;
        realInput.setAttribute("enterkeyhint", "send");
        realInput.style.cssText =
          "flex:1 1 auto;width:100%;min-width:0;max-width:100%;box-sizing:border-box;min-height:42px;max-height:110px;resize:none;border-radius:10px;border:1px solid rgba(148,163,184,0.45);background:rgba(15,23,42,0.92);color:#f8fafc;padding:10px 12px;font-size:16px;line-height:1.35;pointer-events:auto;touch-action:manipulation;position:relative;z-index:50;";

        if (existingSend) {
          const sendEl = existingSend as HTMLElement;
          sendEl.style.flex = "0 0 auto";
          sendEl.style.maxWidth = "84px";
          sendEl.style.boxSizing = "border-box";
          if (sendEl.parentElement) {
            sendEl.parentElement.insertBefore(realInput, sendEl);
          }
          previewHolder.remove();
        } else {
          previewHolder.replaceWith(realInput);
        }
        input = realInput;
      }
    }

    if (input) {
      input.removeAttribute("disabled");
      input.removeAttribute("readonly");
      input.disabled = false;
      input.readOnly = false;
      input.style.display = "block";
      input.style.visibility = "visible";
      input.style.opacity = "1";
      input.style.pointerEvents = "auto";
      input.style.touchAction = "manipulation";
      input.style.boxSizing = "border-box";
      input.style.minWidth = "0";
      input.style.maxWidth = "100%";
      if (!input.style.minHeight) input.style.minHeight = "44px";
      if (!input.style.fontSize) input.style.fontSize = "16px";

      if (!input.dataset.neiltzyMobileBound) {
        input.dataset.neiltzyMobileBound = "1";
        const onUserTap = (e: Event) => {
          e.stopPropagation();
          try {
            input!.focus({ preventScroll: false });
          } catch {
            input!.focus();
          }
        };
        input.addEventListener("touchend", onUserTap);
        input.addEventListener("click", onUserTap);
      }
    }
  } catch {}
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => ensureMobileChatReady(), { once: true });
  } else {
    ensureMobileChatReady(); bindEnterToSend();
  }
  window.addEventListener("load", () => ensureMobileChatReady(), { once: true });
  let scheduled = false;
  const mo = new MutationObserver(() => {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      ensureMobileChatReady(); bindEnterToSend();
    });
  });
  mo.observe(document.documentElement || document.body, { childList: true, subtree: true });
}
