"use strict";
const { createServer } = require("node:http");
const { join } = require("node:path");
const fs = require("node:fs");
const { createCipheriv, createDecipheriv, randomBytes } = require("node:crypto");
const { spawnSync } = require("node:child_process");
const { digest, readJSON, writeJSON } = require("./storage.cjs");

const RedirectMethod = {
  Web: "web", App: "app", AppURI: "appURI", ClientIdMetadataDocument: "clientIdMetadataDocument",
};
const clientIdMetadataDocument = "https://www.raycast.com/.well-known/oauth-client-metadata/raycast.json";

function authorizationURL(endpoint) {
  const url = new URL(endpoint);
  if (url.username || url.password || (url.protocol !== "https:" &&
      !(url.protocol === "http:" && ["127.0.0.1", "[::1]", "localhost"].includes(url.hostname)))) {
    throw new Error("OAuth requires an HTTPS endpoint or local development server");
  }
  return url;
}

// Keep the encryption key outside the extension's support directory. On macOS
// the key is stored in the user's Keychain and never passed on the command line.
function encryptionKey(home, account) {
  if (process.platform === "darwin") {
    // The login keychain may be locked in an SSH session. A caller can
    // select an unlocked file keychain without changing the system default.
    // Keep every argument to the interactive security command a single word.
    const file = process.env.ICHORCAST_OAUTH_KEYCHAIN;
    if (file && !/^\/[a-zA-Z0-9_./-]+$/.test(file)) throw new Error("Invalid OAuth keychain path");
    const identity = ["-s", "IchorCast.OAuth", "-a", account, "-w"];
    const keychain = file ? [file] : [];
    const read = spawnSync("/usr/bin/security", ["find-generic-password", ...identity, ...keychain], { encoding: "utf8" });
    if (read.status === 0) return Buffer.from(read.stdout.trim(), "base64");
    if (read.status !== 44) throw new Error("Cannot access IchorCast OAuth key in Keychain");
    const key = randomBytes(32);
    const write = spawnSync("/usr/bin/security", ["-i"], {
      input: ["add-generic-password", ...identity, key.toString("base64"), ...keychain].join(" ") + "\n",
    });
    if (write.status !== 0) throw new Error("Cannot save IchorCast OAuth key in Keychain");
    return key;
  }
  const dir = join(home, "private");
  fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
  const file = join(dir, account + ".key");
  try {
    fs.writeFileSync(file, randomBytes(32), { flag: "wx", mode: 0o600 });
  } catch (error) {
    if (error.code !== "EEXIST") throw error;
  }
  return fs.readFileSync(file);
}

function createOAuth({ environment, home, open, consent }) {
  const account = digest(home + "/" + environment.extensionName);
  class PKCEClient {
    constructor(options) {
      Object.assign(this, options);
      this.providerId = options.providerId || options.providerName;
      this.file = join(environment.supportPath, "oauth-" + digest(this.providerId) + ".json");
    }

    // Reserve an ephemeral loopback port before constructing the provider URL.
    // The provider must allow native loopback redirects (RFC 8252 section 7.3).
    async authorizationRequest({ endpoint, clientId, scope, extraParameters = {} }) {
      if (this.pending) throw new Error("Authorization already in progress");
      if (this.redirectMethod === RedirectMethod.ClientIdMetadataDocument) clientId ??= clientIdMetadataDocument;
      if (!clientId) throw new Error("Missing OAuth client ID");
      const url = authorizationURL(endpoint);
      this.clientId = clientId;
      const codeVerifier = randomBytes(48).toString("base64url");
      const codeChallenge = Buffer.from(digest(codeVerifier), "hex").toString("base64url");
      const state = randomBytes(32).toString("base64url");
      const server = createServer((req, res) => {
        if (!req.url?.startsWith("/callback?") || req.headers.host !== "127.0.0.1:" + server.address()?.port) {
          res.writeHead(400).end("Invalid OAuth callback");
          return;
        }
        const callback = new URL(req.url, "http://127.0.0.1");
        const params = callback.searchParams;
        if (req.method !== "GET" || callback.pathname !== "/callback" ||
            params.get("state") !== state || !this.pending?.resolve) {
          res.writeHead(400).end("Invalid OAuth callback");
          return;
        }
        const code = params.get("code");
        const error = params.get("error");
        res.writeHead(200, { "Content-Type": "text/plain", "Cache-Control": "no-store", Connection: "close" });
        if (error || !code) {
          res.end("Authorization failed. You may close this window.");
          this.pending.reject(new Error(error || "Missing authorization code"));
        } else {
          res.end("Authorization complete. You may close this window.");
          this.pending.resolve({ authorizationCode: code });
        }
        this.stop();
      });
      await new Promise((resolve, reject) => {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", resolve);
      });
      const redirectURI = "http://127.0.0.1:" + server.address().port + "/callback";
      const timer = setTimeout(() => {
        this.pending?.reject?.(new Error("OAuth timed out"));
        this.stop();
      }, 300000);
      timer.unref();
      server.unref();
      this.pending = { server, state, timer, redirectURI };
      const params = {
        ...extraParameters, response_type: "code", client_id: clientId, scope, state,
        redirect_uri: redirectURI, code_challenge: codeChallenge, code_challenge_method: "S256",
      };
      for (const [key, value] of Object.entries(params)) if (value != null) url.searchParams.set(key, value);
      return { clientId, codeVerifier, codeChallenge, state, redirectURI, toURL: () => url.href };
    }
    stop() {
      if (!this.pending) return;
      clearTimeout(this.pending.timer);
      this.pending.server.close();
      this.pending = undefined;
    }
    async authorize(options) {
      const pending = this.pending;
      if (!pending || pending.resolve) throw new Error("Create an authorization request first");
      try {
        const url = authorizationURL(options.url || options.toURL());
        if (!url.searchParams.has("state")) url.searchParams.set("state", pending.state);
        if (url.searchParams.get("state") !== pending.state) throw new Error("OAuth state mismatch");
        return await new Promise((resolve, reject) => {
          Object.assign(pending, { resolve, reject });
          // Bound the waiting time both while the user reviews consent
          // and after a successful handoff to the browser.
          (consent ? consent(this, url.href) : open(url.href)).then(() => {
            if (pending === this.pending) pending.timer.refresh();
          }, reject);
        });
      } finally {
        consent?.dismiss(this);
        if (pending === this.pending) this.stop();
      }
    }
    async setTokens(tokens) {
      const data = {
        accessToken: tokens.accessToken ?? tokens.access_token,
        refreshToken: tokens.refreshToken ?? tokens.refresh_token,
        idToken: tokens.idToken ?? tokens.id_token,
        expiresIn: tokens.expiresIn ?? tokens.expires_in,
        scope: Array.isArray(tokens.scope) ? tokens.scope.join(" ") : tokens.scope,
        updatedAt: new Date(),
      };
      if (!data.accessToken) throw new Error("Missing OAuth access token");
      const iv = randomBytes(12);
      const cipher = createCipheriv("aes-256-gcm", encryptionKey(home, account), iv);
      cipher.setAAD(Buffer.from(this.providerId));
      const raw = JSON.stringify({ data, revocationEndpoint: this.revocationEndpoint, clientId: this.clientId });
      const encrypted = Buffer.concat([cipher.update(raw), cipher.final()]);
      writeJSON(this.file, {
        iv: iv.toString("base64"), tag: cipher.getAuthTag().toString("base64"), encrypted: encrypted.toString("base64"),
      });
    }
    load() {
      const { iv, tag, encrypted } = readJSON(this.file);
      if (!encrypted) return {};
      const decipher = createDecipheriv("aes-256-gcm", encryptionKey(home, account), Buffer.from(iv, "base64"));
      decipher.setAAD(Buffer.from(this.providerId));
      decipher.setAuthTag(Buffer.from(tag, "base64"));
      return JSON.parse(Buffer.concat([decipher.update(Buffer.from(encrypted, "base64")), decipher.final()]).toString());
    }
    async getTokens() {
      const { data } = this.load();
      if (!data) return;
      data.updatedAt = new Date(data.updatedAt);
      data.isExpired = () => data.expiresIn != null && Date.now() >= data.updatedAt.getTime() + data.expiresIn * 1000;
      return data;
    }
    async removeTokens() {
      const { data, revocationEndpoint, clientId } = this.load();
      fs.rmSync(this.file, { force: true });
      if (data && revocationEndpoint && new URL(revocationEndpoint).protocol === "https:") {
        const body = new URLSearchParams({
          token: data.refreshToken || data.accessToken,
          token_type_hint: data.refreshToken ? "refresh_token" : "access_token",
        });
        if (clientId) body.set("client_id", clientId);
        fetch(revocationEndpoint, { method: "POST", body, redirect: "error" })
          .catch(() => console.warn("OAuth token revocation failed"));
      }
    }
  }
  return { RedirectMethod, PKCEClient, clientIdMetadataDocument };
}

module.exports = { createOAuth };
