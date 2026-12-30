
const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Cache-Control": "no-store"
};

const ALLOWED_EXT = new Set([
  ".jpg", ".jpeg", ".png", ".webp", ".gif",
  ".mp4", ".webm", ".svg", ".pdf"
]);

const enc = new TextEncoder();

const b64url = bytes =>
  btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");

const fromB64url = value =>
  Uint8Array.from(
    atob(value.replace(/-/g, "+").replace(/_/g, "/") +
      "===".slice((value.length + 3) % 4)),
    c => c.charCodeAt(0)
  );

function corsHeaders(origin) {
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
}

function response(data, status = 200, origin = null) {
  const headers = new Headers(JSON_HEADERS);

  if (origin) {
    for (const [key, value] of Object.entries(corsHeaders(origin))) {
      headers.set(key, value);
    }
  }

  return new Response(JSON.stringify(data), { status, headers });
}

function verifyPasswordProof(proof, env) {
  const actual = String(proof || "").toLowerCase();
  const expected = String(env.ADMIN_PASSWORD_HASH || "").toLowerCase();

  if (!/^[0-9a-f]{64}$/.test(actual) ||
      !/^[0-9a-f]{64}$/.test(expected)) {
    return false;
  }

  let diff = 0;

  for (let i = 0; i < 64; i++) {
    diff |= actual.charCodeAt(i) ^ expected.charCodeAt(i);
  }

  return diff === 0;
}

async function sign(payload, secret) {
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const body = b64url(enc.encode(JSON.stringify(payload)));
  const signature = b64url(
    await crypto.subtle.sign("HMAC", key, enc.encode(body))
  );

  return body + "." + signature;
}

async function validToken(request, env) {
  const header = request.headers.get("Authorization") || "";

  if (!header.startsWith("Bearer ")) return false;

  const token = header.slice(7).split(".");
  if (token.length !== 2) return false;

  if (!env.SESSION_SECRET) return false;

  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(env.SESSION_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["verify"]
  );

  let signature;

  try {
    signature = fromB64url(token[1]);
  } catch {
    return false;
  }

  const valid = await crypto.subtle.verify(
    "HMAC",
    key,
    signature,
    enc.encode(token[0])
  );

  if (!valid) return false;

  try {
    const payload = JSON.parse(
      new TextDecoder().decode(fromB64url(token[0]))
    );

    return payload.exp > Math.floor(Date.now() / 1000) &&
      payload.sub === "portfolio-admin";
  } catch {
    return false;
  }
}

async function github(env, path, options = {}) {
  const url =
    `https://api.github.com/repos/${env.GITHUB_OWNER}/${env.GITHUB_REPO}/contents/` +
    path.split("/").map(encodeURIComponent).join("/");

  const res = await fetch(url, {
    ...options,
    headers: {
      "Authorization": `Bearer ${env.GITHUB_TOKEN}`,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Darsh-Portfolio-Admin",
      "Content-Type": "application/json",
      ...(options.headers || {})
    }
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || `GitHub API error ${res.status}`);
  }

  return data;
}

async function putFile(env, path, content, message) {
  let sha;

  try {
    sha = (await github(env, path)).sha;
  } catch (error) {
    if (!String(error.message).includes("Not Found")) throw error;
  }

  const body = {
    message,
    content,
    branch: env.GITHUB_BRANCH
  };

  if (sha) body.sha = sha;

  return github(env, path, {
    method: "PUT",
    body: JSON.stringify(body)
  });
}

async function deleteFile(env, path, message) {
  const old = await github(env, path);

  return github(env, path, {
    method: "DELETE",
    body: JSON.stringify({
      message,
      sha: old.sha,
      branch: env.GITHUB_BRANCH
    })
  });
}

function slugifyProject(value) {
  return String(value || "").toLowerCase().normalize("NFKD")
    .replace(/[\\u0300-\\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function decodeBase64(value) {
  const raw = atob(value);
  const output = new Uint8Array(raw.length);

  for (let i = 0; i < raw.length; i++) {
    output[i] = raw.charCodeAt(i);
  }

  return output;
}

function validSignature(ext, bytes) {
  const starts = (...values) =>
    values.every((value, index) => bytes[index] === value);

  if ([".jpg", ".jpeg"].includes(ext)) {
    return starts(255, 216, 255);
  }

  if (ext === ".png") {
    return starts(137, 80, 78, 71, 13, 10, 26, 10);
  }

  if (ext === ".gif") {
    return new TextDecoder().decode(bytes.slice(0, 6)).startsWith("GIF8");
  }

  if (ext === ".webp") {
    return new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" &&
      new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
  }

  if (ext === ".mp4") {
    return new TextDecoder().decode(bytes.slice(4, 8)) === "ftyp";
  }

  if (ext === ".webm") {
    return starts(26, 69, 223, 163);
  }

  if (ext === ".pdf") {
    return new TextDecoder().decode(bytes.slice(0, 5)) === "%PDF-";
  }

  if (ext === ".svg") {
    const text = new TextDecoder().decode(bytes).toLowerCase();

    return text.includes("<svg") &&
      ![
        "<script",
        "<foreignobject",
        "javascript:",
        "onload=",
        "onerror=",
        'href="http',
        "xlink:href="
      ].some(value => text.includes(value));
  }

  return false;
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");

    // Handle CORS preflight before normal API requests.
    if (request.method === "OPTIONS") {
      if (!origin || origin !== env.ALLOWED_ORIGIN) {
        return new Response(null, { status: 403 });
      }

      return new Response(null, {
        status: 204,
        headers: corsHeaders(origin)
      });
    }

    // Reject requests from other origins.
    if (!origin || origin !== env.ALLOWED_ORIGIN) {
      return response({ error: "Origin not allowed" }, 403);
    }

    const url = new URL(request.url);
    const path = url.pathname;

    try {
      // Login configuration
      if (path === "/api/login-config" && request.method === "GET") {
        if (!env.ADMIN_PASSWORD_SALT) {
          return response({
            error: "Authentication service is not configured."
          }, 503, origin);
        }

        return response({
          salt: env.ADMIN_PASSWORD_SALT
        }, 200, origin);
      }

      // Login
      if (path === "/api/login" && request.method === "POST") {
        const body = await request.json();

        if (!env.SESSION_SECRET || !env.ADMIN_PASSWORD_HASH) {
          return response({
            error: "Authentication secrets are not configured."
          }, 503, origin);
        }

        if (!verifyPasswordProof(body.proof, env)) {
          return response({
            error: "Incorrect password."
          }, 401, origin);
        }

        const now = Math.floor(Date.now() / 1000);

        const token = await sign({
          sub: "portfolio-admin",
          iat: now,
          exp: now + 28800
        }, env.SESSION_SECRET);

        return response({ ok: true, token }, 200, origin);
      }

      // Authentication status
      if (path === "/api/auth-status" && request.method === "GET") {
        return response({
          authenticated: await validToken(request, env)
        }, 200, origin);
      }

      // Logout
      if (path === "/api/logout" && request.method === "POST") {
        return response({ ok: true }, 200, origin);
      }

      // Protect remaining endpoints.
      if (!await validToken(request, env)) {
        return response({
          error: "Admin login required. Please sign in again."
        }, 401, origin);
      }

      // Update portfolio
      if (path === "/api/portfolio" && request.method === "POST") {
        const raw = await request.text();

        if (raw.length > 2000000) {
          return response({
            error: "Portfolio data is too large."
          }, 413, origin);
        }

        const parsed = JSON.parse(raw);

        if (!parsed || typeof parsed !== "object" ||
            !Array.isArray(parsed.projects)) {
          return response({
            error: "Invalid portfolio JSON structure."
          }, 400, origin);
        }

        const bytes = enc.encode(JSON.stringify(parsed, null, 2));
        let binary = "";

        for (let i = 0; i < bytes.length; i += 32768) {
          binary += String.fromCharCode(
            ...bytes.subarray(i, i + 32768)
          );
        }

        await putFile(
          env,
          "data/portfolio.json",
          btoa(binary),
          "Update portfolio content via Admin Panel"
        );

        return response({
          ok: true,
          projects: parsed.projects.length
        }, 200, origin);
      }


      // Markdown-first content API. Content paths are restricted to approved folders.
      if (path === "/api/content" && request.method === "GET") {
        const file = await github(env, "content-index.json");
        const decoded = new TextDecoder().decode(decodeBase64(file.content.replace(/\n/g, "")));
        return response(JSON.parse(decoded), 200, origin);
      }

      // Read one Markdown document through the authenticated API (avoids stale GitHub Pages cache).
      if (path === "/api/content/file" && request.method === "GET") {
        const type = String(url.searchParams.get("type") || "");
        const slug = String(url.searchParams.get("slug") || "").toLowerCase();
        const folders = { blog: "content/blog", study: "content/studies", project: "content/projects", research: "content/research" };
        if (!folders[type] || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
          return response({ error: "Invalid content identifier." }, 400, origin);
        }
        const pathName = `${folders[type]}/${slug}.md`;
        const file = await github(env, pathName);
        const markdown = new TextDecoder().decode(decodeBase64(file.content.replace(/\n/g, "")));
        return response({ ok: true, path: pathName, markdown }, 200, origin);
      }

      if (path === "/api/content" && request.method === "POST") {
        const body = await request.json();
        const type = String(body.type || "blog");
        const slug = String(body.slug || "").toLowerCase();
        const markdown = String(body.markdown || "");
        const meta = body.metadata && typeof body.metadata === "object" ? body.metadata : {};
        const folders = { blog: "content/blog", study: "content/studies", project: "content/projects", research: "content/research" };
        if (!folders[type] || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
          return response({ error: "Invalid content type or slug." }, 400, origin);
        }
        if (!markdown.trim() || markdown.length > 500000) {
          return response({ error: "Markdown must be non-empty and no larger than 500 KB." }, 413, origin);
        }
        const pathName = `${folders[type]}/${slug}.md`;
        const bytes = enc.encode(markdown);
        let binary = "";
        for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
        await putFile(env, pathName, btoa(binary), `Publish ${type} Markdown: ${slug}`);
        let index = { version: 1, items: [] };
        try {
          const current = await github(env, "content-index.json");
          index = JSON.parse(new TextDecoder().decode(decodeBase64(current.content.replace(/\n/g, ""))));
        } catch (error) { if (!String(error.message).includes("Not Found")) throw error; }
        index.items = Array.isArray(index.items) ? index.items : [];
        const item = { ...meta, slug, type, path: pathName, published: meta.status !== "draft" };
        const previousSlug = String(body.previousSlug || "").toLowerCase();
        if (previousSlug && previousSlug !== slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(previousSlug)) {
          index.items = index.items.filter(x => !(x.type === type && x.slug === previousSlug));
        }
        const at = index.items.findIndex(x => x.type === type && x.slug === slug);
        if (at >= 0) index.items[at] = item; else index.items.push(item);
        index.generated = new Date().toISOString();

        // Keep the legacy portfolio catalogue synchronized with Markdown project metadata.
        if (type === "project") {
          const portfolioFile = await github(env, "data/portfolio.json");
          const portfolio = JSON.parse(new TextDecoder().decode(decodeBase64(portfolioFile.content.replace(/\n/g, ""))));
          portfolio.projects = Array.isArray(portfolio.projects) ? portfolio.projects : [];
          // Match by stable normalized title slug and collapse historical duplicates.
          const matches = [];
          portfolio.projects = portfolio.projects.filter(candidate => {
            const candidateSlug = slugifyProject(candidate.title);
            const isMatch = candidateSlug === (previousSlug || slug) || candidateSlug === slug;
            if (isMatch) matches.push(candidate);
            return !isMatch;
          });
          let project = matches.shift() || null;
          if (!project) {
            project = { category: "embedded", title: meta.title || slug, description: "", technologies: "", url: "", media: [] };
          }
          // Preserve attachments from any duplicate records before removing them.
          project.media = Array.isArray(project.media) ? project.media : [];
          for (const duplicate of matches) {
            for (const media of (Array.isArray(duplicate.media) ? duplicate.media : [])) {
              if (!project.media.some(existing => existing.path && existing.path === media.path)) project.media.push(media);
            }
          }
          project.title = String(meta.title || project.title || slug);
          if (meta.excerpt) project.description = String(meta.excerpt);
          else if (meta.description) project.description = String(meta.description);
          if (meta.category) project.category = String(meta.category).toLowerCase();
          if (meta.technologies) project.technologies = String(meta.technologies);
          if (meta.projectUrl) project.url = String(meta.projectUrl);
          project.published = meta.status !== "draft";
          // Reinsert one canonical record at the original catalogue position (append if new).
          portfolio.projects.push(project);
          const portfolioBytes = enc.encode(JSON.stringify(portfolio, null, 2));
          let portfolioBinary = "";
          for (let i = 0; i < portfolioBytes.length; i += 32768) portfolioBinary += String.fromCharCode(...portfolioBytes.subarray(i, i + 32768));
          await putFile(env, "data/portfolio.json", btoa(portfolioBinary), `Sync project metadata from Markdown: ${slug}`);
        }
        if (previousSlug && previousSlug !== slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(previousSlug)) {
          try { await deleteFile(env, `${folders[type]}/${previousSlug}.md`, `Rename Markdown content: ${previousSlug}`); } catch (_) {}
        }
        const indexBytes = enc.encode(JSON.stringify(index, null, 2));
        let indexBinary = "";
        for (let i = 0; i < indexBytes.length; i += 32768) indexBinary += String.fromCharCode(...indexBytes.subarray(i, i + 32768));
        await putFile(env, "content-index.json", btoa(indexBinary), `Update Markdown content index: ${slug}`);
        return response({ ok: true, path: pathName, item }, 200, origin);
      }

      if (path === "/api/content/delete" && request.method === "POST") {
        const body = await request.json();
        const type = String(body.type || "blog"), slug = String(body.slug || "");
        const folders = { blog: "content/blog", study: "content/studies", project: "content/projects", research: "content/research" };
        if (!folders[type] || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return response({ error: "Invalid content identifier." }, 400, origin);
        const pathName = `${folders[type]}/${slug}.md`;
        await deleteFile(env, pathName, `Delete Markdown content: ${slug}`);
        const current = await github(env, "content-index.json");
        const index = JSON.parse(new TextDecoder().decode(decodeBase64(current.content.replace(/\n/g, ""))));
        index.items = (index.items || []).filter(x => !(x.type === type && x.slug === slug));
        if (type === "project") {
          const portfolioFile = await github(env, "data/portfolio.json");
          const portfolio = JSON.parse(new TextDecoder().decode(decodeBase64(portfolioFile.content.replace(/\n/g, ""))));
          portfolio.projects = (portfolio.projects || []).filter(project => slugifyProject(project.title) !== slug);
          const portfolioBytes = enc.encode(JSON.stringify(portfolio, null, 2)); let portfolioBinary = "";
          for (let i = 0; i < portfolioBytes.length; i += 32768) portfolioBinary += String.fromCharCode(...portfolioBytes.subarray(i, i + 32768));
          await putFile(env, "data/portfolio.json", btoa(portfolioBinary), `Delete project from portfolio: ${slug}`);
        }
        const bytes = enc.encode(JSON.stringify(index, null, 2)); let binary = "";
        for (let i = 0; i < bytes.length; i += 32768) binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
        await putFile(env, "content-index.json", btoa(binary), `Remove Markdown index entry: ${slug}`);
        return response({ ok: true, deleted: pathName }, 200, origin);
      }

      // Upload media
      if (path === "/api/media" && request.method === "POST") {
        const body = await request.json();

        const filename = String(body.filename || "upload")
          .split(/[\\/]/).pop();

        const ext = "." +
          (filename.split(".").pop() || "").toLowerCase();

        if (!ALLOWED_EXT.has(ext)) {
          return response({
            error: "Unsupported media format."
          }, 400, origin);
        }

        const bytes = decodeBase64(String(body.data || ""));

        if (!bytes.length || bytes.length > 40 * 1024 * 1024) {
          return response({
            error: "Media must be 40 MB or smaller."
          }, 413, origin);
        }

        if (!validSignature(ext, bytes)) {
          return response({
            error: "File content does not match its extension or contains unsafe SVG content."
          }, 400, origin);
        }

        const safe = crypto.randomUUID()
          .replace(/-/g, "").slice(0, 16) + ext;

        await putFile(
          env,
          `media/${safe}`,
          body.data,
          `Upload portfolio media ${safe}`
        );

        const type = [".mp4", ".webm"].includes(ext)
          ? "video"
          : ext === ".pdf"
            ? "document"
            : ext === ".svg"
              ? "svg"
              : ext === ".gif"
                ? "gif"
                : "photo";

        return response({
          ok: true,
          path: `media/${safe}`,
          type,
          filename,
          bytes: bytes.length
        }, 200, origin);
      }

      // Upload resume
      if (path === "/api/resume" && request.method === "POST") {
        const body = await request.json();
        const bytes = decodeBase64(String(body.data || ""));

        if (!bytes.length || bytes.length > 10 * 1024 * 1024 ||
            !validSignature(".pdf", bytes)) {
          return response({
            error: "Upload a valid PDF up to 10 MB."
          }, 400, origin);
        }

        await putFile(
          env,
          "files/Darsh_Patel_Resume.pdf",
          body.data,
          "Update portfolio CV"
        );

        return response({
          ok: true,
          path: "files/Darsh_Patel_Resume.pdf"
        }, 200, origin);
      }

      // Delete media
      if (path === "/api/media/delete" && request.method === "POST") {
        const body = await request.json();
        const target = String(body.path || "");

        if (!/^media\/[a-zA-Z0-9._-]+$/.test(target)) {
          return response({
            error: "Invalid media path."
          }, 400, origin);
        }

        await deleteFile(
          env,
          target,
          `Delete portfolio media ${target}`
        );

        return response({
          ok: true,
          deleted: target
        }, 200, origin);
      }

      return response({
        error: "Endpoint not found."
      }, 404, origin);

    } catch (error) {
      return response({
        error: error.message || "Request failed."
      }, 500, origin);
    }
  }
};
