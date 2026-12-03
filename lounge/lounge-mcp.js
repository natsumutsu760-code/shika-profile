// MONO LINK の スキルの 窓口（Skills over MCP。2026-12-03 鹿さんの カード「A 門番に 足す」「秘密の URL」。配る スキルは 鹿さんの 札の とおりで、名前は 暗号の 包みの 中）
//   ・URL は /mcp/<秘密 43 文字>。秘密が ちがえば 404（中身も 名前も 出さない）。読む だけで、書きこむ 道具は 持たない
//   ・スキルは tools/skills-pack.mjs が 暗号に した 包み（skills-pack.js）。鍵は URL の 秘密から 作る（門番は 秘密を 覚えない）
//   ・MCP の 受け答え（JSON-RPC・Streamable HTTP・JSON で 返す）：initialize（2025 の 版）・server/discover（2026-07-28 の 版）・ping・
//     resources/list・resources/read・resources/templates/list・skills/list・skills/get（SEP-2640）。tools/list・prompts/list は 空
//   ・ファイルは 1 つずつ 解く（ふつうの 呼び出しで 解くのは 目録と その ファイルだけ。まとめ送り〈配列〉は 4 こまで。無料の プランの 1 回 10 ミリ秒の 計算の 上限に かからない ように）〔C〕
// 決まりは stream-layouts/docs/mono-link-skills-mcp.md
import { SKILLS_PACK } from "./skills-pack.js";

const SKILLS_EXT = "io.modelcontextprotocol/skills";
const VERSIONS = ["2026-07-28", "2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const INFO = { name: "mono-link-skills", title: "MONO LINK の スキル", version: "1" };
// 説明文（スキルの 名前と リポジトリの 名前が 入る）は 暗号の 目録の 中（公開の リポジトリに 平文で 出さない。確かめ役の 指摘 2026-12-03）
const CAPS = { resources: {}, extensions: { [SKILLS_EXT]: {} } };
const CACHE = { ttlMs: 300000, cacheScope: "private" };   // 2026-07-28 の 版の 一覧の ため置きの 目安（5 分）〔C〕

const enc = new TextEncoder();
const b64 = (s) => { const t = atob(s), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return u; };   // ふつうの for で 解く（Uint8Array.from の 呼び返しより 軽い。確かめ役の 指摘）
const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");
const sha = async (s) => crypto.subtle.digest("SHA-256", enc.encode(s));
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
const none = () => new Response("", { status: 404, headers: { "Cache-Control": "no-store" } });

async function open(key, box) {
  const z = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64(box.iv) }, key, b64(box.ct));
  return new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer());
}

// 包みごとの 窓口を 作る（試験は 試しの 包みで よぶ）
export function makeMcp(pack) {
  let opened = null;   // 解けた 目録と 鍵（1 つの Worker の あいだ 覚える。秘密は 1 つ だけ）
  async function unlock(secret) {
    if (opened && opened.secret === secret) return opened;
    if (hex(await sha("mono-link-skills-mcp/check|" + secret)) !== pack.check) return null;   // 秘密の sha256 だけ くらべる（ちがえば 解きに 行かない）
    const key = await crypto.subtle.importKey("raw", await sha("mono-link-skills-mcp/key|" + secret), "AES-GCM", false, ["decrypt"]);
    const index = JSON.parse(new TextDecoder().decode(await open(key, pack.index)));
    const byUri = new Map();
    for (const s of index.skills) for (const f of s.files) byUri.set(f.uri, f);
    opened = { secret, key, skills: index.skills, byUri, instructions: index.instructions || "" };
    return opened;
  }
  const entry = (s) => ({ uri: s.uri, frontmatter: s.frontmatter, resources: s.files.map((f) => ({ uri: f.uri, digest: f.digest, size: f.size })) });
  const resource = (s, f) => f.uri === s.uri
    ? { uri: f.uri, name: s.name, title: "スキル：" + s.name, description: s.frontmatter.description, mimeType: f.mime, size: f.size }
    : { uri: f.uri, name: s.name + "/" + f.uri.slice(s.uri.length - "SKILL.md".length), description: "スキル " + s.name + " の 付属の ファイル（先に " + s.uri + " を 読む）", mimeType: f.mime, size: f.size };

  // 2026-07-28 の 版の 呼び出しか（呼び出しの _meta の 版、または 見出し MCP-Protocol-Version）。その 版の 返事には
  // resultType: "complete" と ため置きの 目安（ttlMs・cacheScope）が いる（公式の 部品 @modelcontextprotocol/client 2.4.0 で 確かめた）。古い 版には 付けない
  const modernOf = (msg, hdr) => {
    const v = (msg.params && msg.params._meta && msg.params._meta["io.modelcontextprotocol/protocolVersion"]) || hdr || "";
    return msg.method === "server/discover" || (typeof v === "string" && v >= "2026-07-28");
  };
  async function call(o, msg, modern) {
    const r = await call0(o, msg);
    return modern ? { resultType: "complete", ...(/^(resources|skills)\//.test(msg.method) ? CACHE : {}), ...r } : r;
  }
  async function call0(o, msg) {
    const p = msg.params || {};
    switch (msg.method) {
      case "initialize": {
        const want = typeof p.protocolVersion === "string" ? p.protocolVersion : "";
        return { protocolVersion: VERSIONS.includes(want) ? want : "2025-11-25", capabilities: CAPS, serverInfo: INFO, instructions: o.instructions };
      }
      case "server/discover":
        return { supportedVersions: VERSIONS, capabilities: CAPS, instructions: o.instructions, _meta: { "io.modelcontextprotocol/serverInfo": INFO } };
      case "ping": return {};
      case "resources/list": return { resources: o.skills.flatMap((s) => s.files.map((f) => resource(s, f))) };
      case "resources/templates/list": return { resourceTemplates: [] };
      case "resources/read": {
        const f = o.byUri.get(p.uri);
        if (!f) throw { code: -32602, message: "その リソースは ありません", data: { uri: p.uri } };
        const bytes = await open(o.key, pack.files[f.id]);
        let bin = ""; if (!f.text) for (let i = 0; i < bytes.length; i += 32768) bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
        return { contents: [f.text ? { uri: f.uri, mimeType: f.mime, text: new TextDecoder().decode(bytes) } : { uri: f.uri, mimeType: f.mime, blob: btoa(bin) }] };
      }
      case "skills/list": return { skills: o.skills.map(entry) };
      case "skills/get": {
        const s = o.skills.find((x) => x.uri === p.uri);
        if (!s) throw { code: -32602, message: "その スキルは ありません", data: { uri: p.uri } };
        return { skill: entry(s) };
      }
      case "tools/list": return { tools: [] };
      case "prompts/list": return { prompts: [] };
      default: throw { code: -32601, message: "Method not found" };
    }
  }

  return async function fetch(req, url) {
    const m = /^\/mcp\/([A-Za-z0-9_-]{43})\/?$/.exec(url.pathname);
    if (!m) return none();
    const o = await unlock(m[1]);
    if (!o) return none();
    if (req.method !== "POST") return new Response("", { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } });   // 知らせの 流れ（GET の SSE）は 持たない
    const hdr = req.headers.get("mcp-protocol-version") || "";
    let body;
    try { body = JSON.parse(await req.text()); } catch { return json({ jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" } }, 400); }
    const one = async (msg) => {
      if (!msg || typeof msg !== "object" || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return msg && msg.id != null ? { jsonrpc: "2.0", id: msg.id, error: { code: -32600, message: "Invalid Request" } } : null;
      if (msg.id === undefined || msg.id === null) return null;   // 知らせ（notifications/…）には 返事しない
      try { return { jsonrpc: "2.0", id: msg.id, result: await call(o, msg, modernOf(msg, hdr)) }; }
      catch (e) { return { jsonrpc: "2.0", id: msg.id, error: e && typeof e.code === "number" ? e : { code: -32603, message: "Internal error" } }; }
    };
    if (Array.isArray(body) && body.length > 4) return json({ jsonrpc: "2.0", id: null, error: { code: -32600, message: "Too many requests in one batch (max 4)" } }, 400);   // まとめ送りは 4 こまで（いまの MCP は まとめ送りを やめて いる。確かめ役の 指摘 2026-12-03）
    const out = Array.isArray(body) ? (await Promise.all(body.map(one))).filter(Boolean) : await one(body);
    if (!out || (Array.isArray(out) && !out.length)) return new Response(null, { status: 202, headers: { "Cache-Control": "no-store" } });
    return json(out);
  };
}

const mcp = makeMcp(SKILLS_PACK);
export const mcpFetch = (req, url) => mcp(req, url);
