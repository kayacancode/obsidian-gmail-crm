var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  default: () => GmailCrmPlugin
});
module.exports = __toCommonJS(main_exports);
var import_crypto2 = require("crypto");
var import_obsidian14 = require("obsidian");
var import_electron2 = require("electron");

// src/gmail-api.ts
var import_crypto = require("crypto");
var import_obsidian = require("obsidian");

// src/types.ts
var CONTACT_INDEX_SCHEMA_VERSION = 1;
var DEFAULT_SETTINGS = {
  clientId: "",
  clientSecret: "",
  useCustomOAuth: false,
  accessToken: "",
  refreshToken: "",
  tokenExpiry: 0,
  syncIntervalMinutes: 60,
  maxResults: 500,
  createContactNotes: false,
  contactNotesFolder: "People pages",
  vaultOwnerName: "",
  peopleFolder: "People pages",
  companiesFolder: "Companies",
  briefPath: "Pre-meeting brief.md",
  anthropicApiKey: "",
  harperModel: "claude-sonnet-4-6",
  enrichOnSync: false,
  blockedDomains: "",
  autoUpdateStaleness: true,
  stalenessUpdateInterval: 0,
  // 0 = only after sync, not on its own timer
  excludeCategories: "promotions,social",
  // skip promo and social by default
  excludeLabels: "",
  // user-configured labels to skip
  scorePushUrl: "",
  scorePushEmail: "",
  scorePushApiKey: "",
  autoPushScores: true,
  graphPushUrl: "",
  graphPushToken: "",
  graphPushSalt: "",
  // generated on first push
  debugScoring: false,
  lastSyncAt: 0,
  lastScoredAt: 0,
  fetchContactPhotos: false
};

// src/thread-metrics.ts
function applyThreadMetrics(target, computed, merge) {
  var _a, _b, _c, _d;
  if (!merge) {
    target.threadCount = computed.threadCount;
    target.maxThreadDepth = computed.maxThreadDepth;
    target.backAndForthThreads = computed.backAndForthThreads;
    target.rsvpOnlyThreads = computed.rsvpOnlyThreads;
    target.lastThreadDepth = computed.lastThreadDepth;
    return;
  }
  target.threadCount = Math.max((_a = target.threadCount) != null ? _a : 0, computed.threadCount);
  target.maxThreadDepth = Math.max((_b = target.maxThreadDepth) != null ? _b : 0, computed.maxThreadDepth);
  target.backAndForthThreads = Math.max(
    (_c = target.backAndForthThreads) != null ? _c : 0,
    computed.backAndForthThreads
  );
  target.rsvpOnlyThreads = Math.max((_d = target.rsvpOnlyThreads) != null ? _d : 0, computed.rsvpOnlyThreads);
  if (computed.lastThreadDepth > 0) {
    target.lastThreadDepth = computed.lastThreadDepth;
  }
}

// src/gmail-api.ts
var GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
var GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
var GMAIL_API_BASE = "https://gmail.googleapis.com/gmail/v1/users/me";
var SCOPES = [
  "https://www.googleapis.com/auth/gmail.readonly",
  "https://www.googleapis.com/auth/calendar.events.readonly",
  "https://www.googleapis.com/auth/contacts.readonly",
  "https://www.googleapis.com/auth/contacts.other.readonly"
].join(" ");
var REDIRECT_URI = "http://127.0.0.1:42813/callback";
var SHARED_CLIENT_ID = "726397126192-kuv4nprnrumuekateh37t3abne2r5893.apps.googleusercontent.com";
var SHARED_CLIENT_SECRET = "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";
var RSVP_SUBJECT_PATTERN = /\b(invitation|invited|rsvp|calendar invite|meeting invite|you're invited|save the date|event)\b/i;
var AUTOMATED_EMAIL_PATTERN = /^(noreply|no-reply|donotreply|do-not-reply|notifications?|updates?|support|info|hello|team|news|newsletter|mailer|digest|alerts?|billing|receipts?|feedback|marketing|sales|admin|system|automated|bounce|postmaster|webmaster)@/i;
var AUTOMATED_DOMAINS = /* @__PURE__ */ new Set([
  // Cloud / SaaS
  "dropbox.com",
  "dropboxmail.com",
  "google.com",
  "accounts.google.com",
  "docs.google.com",
  "amazonses.com",
  "amazonaws.com",
  "aws.amazon.com",
  "microsoft.com",
  "sharepointonline.com",
  // Dev tools
  "github.com",
  "gitlab.com",
  "bitbucket.org",
  "vercel.com",
  "netlify.com",
  "heroku.com",
  "circleci.com",
  "travis-ci.com",
  // Newsletters / content
  "substack.com",
  "substackmail.com",
  "readwise.io",
  "medium.com",
  "mailchimp.com",
  "sendgrid.net",
  "sendgrid.com",
  "mailgun.org",
  "mandrillapp.com",
  "constantcontact.com",
  "hubspot.com",
  "hubspotmail.com",
  // Productivity / signing
  "dropboxsign.com",
  "hellosign.com",
  "docusign.net",
  "docusign.com",
  "pandadoc.com",
  "adobesign.com",
  // Social
  "facebookmail.com",
  "linkedin.com",
  "twitter.com",
  "x.com",
  "instagrammail.com",
  "tiktok.com",
  // Payments / commerce
  "paypal.com",
  "stripe.com",
  "squareup.com",
  "shopify.com",
  "intuit.com",
  "quickbooks.intuit.com",
  // Scheduling / calendar
  "calendly.com",
  "savvycal.com",
  "cal.com",
  // Project management
  "notion.so",
  "asana.com",
  "trello.com",
  "monday.com",
  "clickup.com",
  "jira.atlassian.com",
  "atlassian.com",
  "atlassian.net",
  // Design
  "figma.com",
  "canva.com",
  // Other common services
  "zoom.us",
  "loom.com",
  "slack.com",
  "slackbot.com",
  "intercom.io",
  "intercom-mail.com",
  "zendesk.com",
  "eventbrite.com",
  "meetup.com"
]);
var GmailApi = class {
  // lock to prevent parallel refreshes
  constructor(settings, onSettingsUpdate) {
    this.refreshPromise = null;
    this.oauthVerifier = "";
    this.settings = settings;
    this.onSettingsUpdate = onSettingsUpdate;
  }
  updateSettings(settings) {
    this.settings = settings;
  }
  effectiveClientId() {
    if (this.settings.useCustomOAuth && this.settings.clientId) {
      return this.settings.clientId;
    }
    return SHARED_CLIENT_ID;
  }
  effectiveClientSecret() {
    if (this.settings.useCustomOAuth && this.settings.clientSecret) {
      return this.settings.clientSecret;
    }
    return SHARED_CLIENT_SECRET;
  }
  getAuthUrl(state) {
    this.oauthVerifier = (0, import_crypto.randomBytes)(32).toString("base64url");
    const params = new URLSearchParams({
      client_id: this.effectiveClientId(),
      redirect_uri: REDIRECT_URI,
      response_type: "code",
      state,
      code_challenge: (0, import_crypto.createHash)("sha256").update(this.oauthVerifier).digest("base64url"),
      code_challenge_method: "S256",
      scope: SCOPES,
      access_type: "offline",
      prompt: "consent"
    });
    return `${GOOGLE_AUTH_URL}?${params.toString()}`;
  }
  async exchangeCode(code) {
    var _a;
    if (!this.oauthVerifier) throw new Error("Start Google sign-in before exchanging a code");
    const verifier = this.oauthVerifier;
    this.oauthVerifier = "";
    const resp = await this.apiRequest({
      url: GOOGLE_TOKEN_URL,
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: this.effectiveClientId(),
        client_secret: this.effectiveClientSecret(),
        redirect_uri: REDIRECT_URI,
        grant_type: "authorization_code",
        code_verifier: verifier
      }).toString()
    });
    const data = resp.json;
    await this.onSettingsUpdate({
      accessToken: data.access_token,
      refreshToken: (_a = data.refresh_token) != null ? _a : this.settings.refreshToken,
      tokenExpiry: Date.now() + data.expires_in * 1e3
    });
  }
  async refreshAccessToken() {
    const resp = await this.apiRequest({
      url: GOOGLE_TOKEN_URL,
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: this.effectiveClientId(),
        client_secret: this.effectiveClientSecret(),
        refresh_token: this.settings.refreshToken,
        grant_type: "refresh_token"
      }).toString()
    });
    const data = resp.json;
    await this.onSettingsUpdate({
      accessToken: data.access_token,
      tokenExpiry: Date.now() + data.expires_in * 1e3
    });
  }
  async apiRequest(options, retries = 5) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const url = typeof options === "string" ? options : options.url;
    const reqOptions = typeof options === "string" ? { url: options, throw: false } : { ...options, throw: false };
    let resp;
    try {
      resp = await (0, import_obsidian.requestUrl)(reqOptions);
    } catch (e) {
      const err = e;
      console.error(`[People Data Sync] Network error`, { url, error: err });
      throw new Error(typeof (err == null ? void 0 : err.message) === "string" ? err.message : "Network request failed");
    }
    if (resp.status >= 200 && resp.status < 300) {
      return resp;
    }
    const isRateLimit = resp.status === 429 || resp.status === 403 && ((_a = resp.text) != null ? _a : "").includes("rateLimitExceeded");
    if (isRateLimit && retries > 0) {
      const attempt = 6 - retries;
      const backoff = Math.min(attempt * 15e3, 6e4);
      console.warn(`[People Data Sync] Rate limited, retrying in ${backoff / 1e3}s (${retries} retries left)`);
      await this.sleep(backoff);
      return this.apiRequest(options, retries - 1);
    }
    if (resp.status === 401 && retries > 0) {
      console.warn(`[People Data Sync] Token expired, refreshing and retrying...`);
      try {
        if (!this.refreshPromise) {
          this.refreshPromise = this.refreshAccessToken().finally(() => {
            this.refreshPromise = null;
          });
        }
        await this.refreshPromise;
        if (typeof options !== "string" && options.headers) {
          options.headers["Authorization"] = `Bearer ${this.settings.accessToken}`;
        }
        return this.apiRequest(options, retries - 1);
      } catch (refreshErr) {
        console.error(`[People Data Sync] Token refresh failed`, refreshErr);
      }
    }
    if ((resp.status === 500 || resp.status === 503) && retries > 0) {
      const backoff = Math.min((6 - retries) * 5e3, 3e4);
      console.warn(`[People Data Sync] Server error ${resp.status}, retrying in ${backoff / 1e3}s (${retries} retries left)`);
      await this.sleep(backoff);
      return this.apiRequest(options, retries - 1);
    }
    const status = resp.status;
    const rawBody = (_b = resp.text) != null ? _b : "";
    console.error(`[People Data Sync] API request failed`, {
      url,
      status,
      body: rawBody,
      headers: resp.headers
    });
    let detail = "";
    if (rawBody) {
      try {
        const parsed = JSON.parse(rawBody);
        detail = (_g = (_f = (_d = (_c = parsed == null ? void 0 : parsed.error) == null ? void 0 : _c.message) != null ? _d : parsed == null ? void 0 : parsed.error_description) != null ? _f : (_e = parsed == null ? void 0 : parsed.error) == null ? void 0 : _e.status) != null ? _g : JSON.stringify(parsed).slice(0, 300);
      } catch (e) {
        detail = rawBody.slice(0, 300);
      }
    }
    if (!detail) {
      const hints = {
        401: "Token expired or invalid. Try disconnecting and reconnecting.",
        403: "Access denied. Check that: (1) Gmail API is enabled in Google Cloud Console, (2) your OAuth consent screen has your email as a test user, (3) the gmail.metadata scope is approved.",
        404: "Endpoint not found. The Gmail API may not be enabled.",
        429: "Rate limited by Google. Wait a few minutes and try again."
      };
      detail = (_h = hints[status]) != null ? _h : `HTTP ${status}`;
    }
    throw new Error(`HTTP ${status}: ${detail}`);
  }
  sleep(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }
  async getHeaders() {
    if (Date.now() >= this.settings.tokenExpiry - 6e4) {
      if (!this.refreshPromise) {
        this.refreshPromise = this.refreshAccessToken().finally(() => {
          this.refreshPromise = null;
        });
      }
      await this.refreshPromise;
    }
    return { Authorization: `Bearer ${this.settings.accessToken}` };
  }
  /** Refresh the access token if it is about to expire. For callers that hit Google APIs directly. */
  async ensureFreshToken() {
    await this.getHeaders();
  }
  async getUserEmail() {
    const headers = await this.getHeaders();
    const resp = await this.apiRequest({
      url: `${GMAIL_API_BASE}/profile`,
      headers
    });
    return resp.json.emailAddress;
  }
  async fetchAllMessageIds(maxResults, afterDate) {
    var _a, _b;
    const headers = await this.getHeaders();
    const allMessages = [];
    let pageToken;
    const unlimited = maxResults <= 0;
    if (afterDate) {
      console.debug(
        "[People Data Sync] Incremental sync uses local message-cache filtering because gmail.metadata does not support server-side q=after filters.",
        { afterDate }
      );
    }
    while (unlimited || allMessages.length < maxResults) {
      const remaining = unlimited ? 100 : maxResults - allMessages.length;
      const params = new URLSearchParams({
        maxResults: String(Math.min(100, remaining))
      });
      if (pageToken) params.set("pageToken", pageToken);
      const excludes = [];
      const cats = ((_a = this.settings.excludeCategories) != null ? _a : "").split(",").map((c) => c.trim().toLowerCase()).filter(Boolean);
      for (const cat of cats) {
        excludes.push(`-category:${cat}`);
      }
      const labels = ((_b = this.settings.excludeLabels) != null ? _b : "").split(",").map((l) => l.trim()).filter(Boolean);
      for (const label of labels) {
        excludes.push(`-label:${label}`);
      }
      for (const domain of this.blockedDomains) {
        excludes.push(`-from:${domain}`);
      }
      const q = excludes.join(" ");
      if (q) params.set("q", q);
      const resp = await this.apiRequest({
        url: `${GMAIL_API_BASE}/messages?${params.toString()}`,
        headers
      });
      const data = resp.json;
      if (!data.messages) break;
      allMessages.push(...data.messages);
      pageToken = data.nextPageToken;
      if (!pageToken) break;
    }
    return allMessages;
  }
  async fetchMessageMetadata(messageId) {
    const headers = await this.getHeaders();
    const resp = await this.apiRequest({
      url: `${GMAIL_API_BASE}/messages/${messageId}?format=METADATA&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Subject&metadataHeaders=Date`,
      headers
    });
    return resp.json;
  }
  async buildContactIndex(maxResults, onProgress, existingIndex, messageCache, onCheckpoint, onInteractions) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
    const userEmail = await this.getUserEmail();
    const afterDate = (_a = messageCache == null ? void 0 : messageCache.lastSync) != null ? _a : void 0;
    const cachedIds = new Set((_b = messageCache == null ? void 0 : messageCache.processedIds) != null ? _b : []);
    const allMessageIds = await this.fetchAllMessageIds(maxResults, afterDate);
    const newMessageIds = allMessageIds.filter((m) => !cachedIds.has(m.id));
    const contacts = existingIndex ? structuredClone(existingIndex.contacts) : {};
    const edges = (_c = existingIndex == null ? void 0 : existingIndex.edges) != null ? _c : [];
    let interactions = [];
    const threadStates = /* @__PURE__ */ new Map();
    const incremental = Boolean(existingIndex) && Boolean(afterDate);
    const BATCH_SIZE = 10;
    const BATCH_DELAY_MS = 100;
    const CHECKPOINT_INTERVAL = 2e3;
    const processedIds = new Set((_d = messageCache == null ? void 0 : messageCache.processedIds) != null ? _d : []);
    let lastCheckpoint = 0;
    for (let i = 0; i < newMessageIds.length; i += BATCH_SIZE) {
      const batch = newMessageIds.slice(i, i + BATCH_SIZE);
      const results = await Promise.all(
        batch.map((m) => this.fetchMessageMetadata(m.id))
      );
      for (const msg of results) {
        const event = this.processMessage(msg, userEmail, contacts, threadStates);
        if (event) interactions.push(event);
      }
      for (const m of batch) processedIds.add(m.id);
      const done = Math.min(i + BATCH_SIZE, newMessageIds.length);
      onProgress == null ? void 0 : onProgress(done, newMessageIds.length);
      if (onCheckpoint && done - lastCheckpoint >= CHECKPOINT_INTERVAL) {
        lastCheckpoint = done;
        this.finalizeContactMetrics(contacts, threadStates, incremental);
        const checkpointIndex = {
          schemaVersion: 1,
          lastSync: (/* @__PURE__ */ new Date()).toISOString(),
          userEmail,
          contacts,
          edges: (_e = existingIndex == null ? void 0 : existingIndex.edges) != null ? _e : []
        };
        const checkpointCache = {
          lastSync: (/* @__PURE__ */ new Date()).toISOString(),
          processedIds: [...processedIds]
        };
        await (onInteractions == null ? void 0 : onInteractions(interactions));
        interactions = [];
        await onCheckpoint(checkpointIndex, checkpointCache);
      }
      if (i + BATCH_SIZE < newMessageIds.length) {
        await this.sleep(BATCH_DELAY_MS);
      }
    }
    if (newMessageIds.length > 0) {
      this.finalizeContactMetrics(contacts, threadStates, incremental);
    }
    console.debug(`[People Data Sync] Sync complete`, {
      mode: afterDate ? "incremental" : "full",
      afterDate: afterDate != null ? afterDate : "n/a",
      totalListed: allMessageIds.length,
      alreadyCached: allMessageIds.length - newMessageIds.length,
      newProcessed: newMessageIds.length,
      totalContacts: Object.keys(contacts).length
    });
    const sorted = Object.values(contacts).sort((a, b) => b.totalExchanges - a.totalExchanges);
    for (const c of sorted.slice(0, 20)) {
      console.debug(`[People Data Sync] Contact: ${c.name} <${c.email}>`, {
        exchanges: c.totalExchanges,
        sent: c.sentCount,
        received: c.receivedCount,
        threads: (_f = c.threadCount) != null ? _f : 0,
        backAndForth: (_g = c.backAndForthThreads) != null ? _g : 0,
        maxDepth: (_h = c.maxThreadDepth) != null ? _h : 0,
        lastDepth: (_i = c.lastThreadDepth) != null ? _i : 0,
        rsvpOnly: (_j = c.rsvpOnlyThreads) != null ? _j : 0,
        firstContact: c.firstContact,
        lastContact: c.lastContact,
        domain: c.domain
      });
    }
    for (const m of allMessageIds) {
      cachedIds.add(m.id);
    }
    const updatedCache = {
      processedIds: Array.from(cachedIds),
      lastSync: (/* @__PURE__ */ new Date()).toISOString()
    };
    await (onInteractions == null ? void 0 : onInteractions(interactions));
    return {
      index: {
        schemaVersion: CONTACT_INDEX_SCHEMA_VERSION,
        lastSync: (/* @__PURE__ */ new Date()).toISOString(),
        userEmail,
        contacts,
        edges
      },
      cache: updatedCache
    };
  }
  processMessage(msg, userEmail, contacts, threadStates) {
    var _a;
    const headers = msg.payload.headers;
    const from = this.getHeader(headers, "From");
    const to = this.getHeader(headers, "To");
    const subject = (_a = this.getHeader(headers, "Subject")) != null ? _a : "";
    const date = new Date(parseInt(msg.internalDate)).toISOString();
    const threadId = msg.threadId;
    const fromParsed = this.parseEmailAddress(from != null ? from : "");
    const toParsed = this.parseEmailAddress(to != null ? to : "");
    if (!fromParsed) return;
    const isSent = fromParsed.email.toLowerCase() === userEmail.toLowerCase();
    if (isSent && toParsed) {
      if (this.isFiltered(toParsed.email)) {
        console.debug(`[People Data Sync] Filtered out: ${toParsed.email}`);
        return;
      }
      this.upsertContact(contacts, threadStates, toParsed, date, subject, threadId, "sent");
      return { id: msg.id, email: toParsed.email, date, kind: "email", direction: "sent", title: subject, sourceId: threadId };
    } else if (!isSent) {
      if (this.isFiltered(fromParsed.email)) {
        console.debug(`[People Data Sync] Filtered out: ${fromParsed.email}`);
        return;
      }
      this.upsertContact(contacts, threadStates, fromParsed, date, subject, threadId, "received");
      return { id: msg.id, email: fromParsed.email, date, kind: "email", direction: "received", title: subject, sourceId: threadId };
    }
  }
  isFiltered(email) {
    var _a;
    const lower = email.toLowerCase();
    const domain = (_a = lower.split("@")[1]) != null ? _a : "";
    if (AUTOMATED_EMAIL_PATTERN.test(lower)) return true;
    if (AUTOMATED_DOMAINS.has(domain)) return true;
    if (this.blockedDomains.has(domain)) return true;
    return false;
  }
  get blockedDomains() {
    var _a;
    const raw = (_a = this.settings.blockedDomains) != null ? _a : "";
    return new Set(
      raw.split(",").map((d) => d.trim().toLowerCase()).filter(Boolean)
    );
  }
  upsertContact(contacts, threadStates, parsed, date, subject, threadId, direction) {
    var _a, _b;
    const key = parsed.email.toLowerCase();
    const domain = (_b = (_a = parsed.email.split("@")[1]) == null ? void 0 : _a.toLowerCase()) != null ? _b : "";
    if (!contacts[key]) {
      contacts[key] = {
        name: parsed.name || parsed.email,
        email: parsed.email,
        lastContact: date,
        firstContact: date,
        sentCount: 0,
        receivedCount: 0,
        totalExchanges: 0,
        subjects: [],
        lastSubject: "",
        domain
      };
    }
    const c = contacts[key];
    if (parsed.name && (!c.name || c.name === c.email)) {
      c.name = parsed.name;
    }
    if (date > c.lastContact) {
      c.lastContact = date;
      if (subject) c.lastSubject = subject;
    }
    if (date < c.firstContact) c.firstContact = date;
    if (direction === "sent") c.sentCount++;
    else c.receivedCount++;
    c.totalExchanges++;
    if (subject && c.subjects.length < 10) {
      c.subjects.push(subject);
    }
    let contactThreads = threadStates.get(key);
    if (!contactThreads) {
      contactThreads = /* @__PURE__ */ new Map();
      threadStates.set(key, contactThreads);
    }
    let thread = contactThreads.get(threadId);
    if (!thread) {
      thread = { sent: 0, received: 0, subject, lastDate: date };
      contactThreads.set(threadId, thread);
    }
    if (direction === "sent") thread.sent++;
    else thread.received++;
    if (date > thread.lastDate) {
      thread.lastDate = date;
      if (subject) thread.subject = subject;
    }
  }
  // Finalize metadata pattern signals (thread count, back-and-forth, RSVP-only)
  // into the persisted Contact records. See task #4 — metadata heuristics per
  // John Borthwick's feedback: focus on patterns, not email content.
  //
  // On an incremental run (`merge`), this run's view of a thread is partial —
  // only the messages newer than `afterDate` were fetched — so the computed
  // values are a floor, not the truth. Merge upward against what is already
  // persisted so a partial view can never shrink a correct value. A full
  // rebuild sees every message and overwrites exactly.
  finalizeContactMetrics(contacts, threadStates, merge = false) {
    for (const [key, threads] of threadStates) {
      const contact = contacts[key];
      if (!contact) continue;
      let maxDepth = 0;
      let backAndForth = 0;
      let rsvpOnly = 0;
      let lastThreadDepth = 0;
      let latestDate = "";
      for (const state of threads.values()) {
        const depth = state.sent + state.received;
        if (depth > maxDepth) maxDepth = depth;
        if (state.sent > 0 && state.received > 0 && depth >= 3) {
          backAndForth++;
        }
        if (depth === 1 && RSVP_SUBJECT_PATTERN.test(state.subject)) {
          rsvpOnly++;
        }
        if (state.lastDate > latestDate) {
          latestDate = state.lastDate;
          lastThreadDepth = depth;
        }
      }
      applyThreadMetrics(
        contact,
        {
          threadCount: threads.size,
          maxThreadDepth: maxDepth,
          backAndForthThreads: backAndForth,
          rsvpOnlyThreads: rsvpOnly,
          lastThreadDepth
        },
        merge
      );
    }
  }
  getHeader(headers, name) {
    var _a;
    return (_a = headers.find((h) => h.name.toLowerCase() === name.toLowerCase())) == null ? void 0 : _a.value;
  }
  parseEmailAddress(raw) {
    var _a;
    const trimmed = raw.trim();
    const bareEmail = trimmed.match(/^([^@\s<>"]+@[^@\s<>"]+)$/);
    if (bareEmail) {
      return {
        name: "",
        email: bareEmail[1].trim()
      };
    }
    const angleMatch = trimmed.match(/^(?:"?([^"<]*)"?\s*)<([^<>\s]+@[^<>\s]+)>$/);
    const match = angleMatch != null ? angleMatch : trimmed.match(/^"?([^"<]*)"?\s+([^@\s<>"]+@[^@\s<>"]+)$/);
    if (!match) return null;
    return {
      name: ((_a = match[1]) != null ? _a : "").trim(),
      email: match[2].trim()
    };
  }
};

// src/intelligence-model.ts
var emptyIntelligence = () => ({
  version: 1,
  events: [],
  goals: [],
  feedback: {}
});
var DAY = 864e5;
var normalizeEmail = (s) => s.trim().toLowerCase();
function mergeEvents(existing, incoming) {
  const map = /* @__PURE__ */ new Map();
  for (const event of [...existing, ...incoming]) {
    if (!event.id || !event.email || !Number.isFinite(Date.parse(event.date)))
      continue;
    const email = normalizeEmail(event.email);
    map.set(`${event.kind}:${event.id}:${email}`, { ...event, email });
  }
  return [...map.values()].sort(
    (a, b) => Date.parse(a.date) - Date.parse(b.date)
  );
}
function identityMap(people) {
  var _a, _b;
  const map = /* @__PURE__ */ new Map();
  const aliases = /* @__PURE__ */ new Map();
  for (const p of people) map.set(normalizeEmail(p.contact.email), p);
  for (const p of people)
    for (const raw of (_a = p.contact.aliases) != null ? _a : []) {
      const alias = normalizeEmail(raw);
      const owners = (_b = aliases.get(alias)) != null ? _b : /* @__PURE__ */ new Set();
      owners.add(p);
      aliases.set(alias, owners);
    }
  for (const [alias, owners] of aliases)
    if (!map.has(alias) && owners.size === 1) map.set(alias, [...owners][0]);
  return map;
}
function resolvePeople(index, notes, events) {
  var _a;
  const people = [];
  let byEmail = /* @__PURE__ */ new Map();
  for (const [key, contact] of Object.entries(index.contacts)) {
    const person = {
      contact: { ...contact, email: contact.email || key },
      notes: [],
      events: []
    };
    people.push(person);
    byEmail.set(normalizeEmail(key), person);
    byEmail.set(normalizeEmail(person.contact.email), person);
  }
  const primaries = byEmail;
  byEmail = identityMap(people);
  for (const [email, p] of primaries) byEmail.set(email, p);
  for (const note of notes) {
    const p = byEmail.get(normalizeEmail(note.email));
    if (p && !p.notes.some((n) => n.path === note.path))
      p.notes.push({ text: note.text, path: note.path });
  }
  for (const event of mergeEvents([], events))
    (_a = byEmail.get(event.email)) == null ? void 0 : _a.events.push(event);
  for (const p of people) {
    const unique = /* @__PURE__ */ new Map();
    for (const e of p.events) unique.set(`${e.kind}:${e.id}`, e);
    p.events = [...unique.values()];
  }
  return people;
}
function weeklyActivity(events, now = Date.now(), weeks = 12) {
  const today = new Date(now);
  today.setUTCHours(0, 0, 0, 0);
  const monday = today.getTime() - (today.getUTCDay() + 6) % 7 * DAY;
  const start = monday - (weeks - 1) * 7 * DAY;
  const buckets = Array.from({ length: weeks }, (_, i) => ({
    start: new Date(start + i * 7 * DAY).toISOString().slice(0, 10),
    emails: 0,
    meetings: 0,
    events: []
  }));
  for (const event of events) {
    const date = Date.parse(event.date);
    const slot = Math.floor((date - start) / (7 * DAY));
    if (date > now || slot < 0 || slot >= weeks || !Number.isFinite(date))
      continue;
    buckets[slot].events.push(event);
    if (event.kind === "email") buckets[slot].emails++;
    else buckets[slot].meetings++;
  }
  return buckets;
}
function containsTerm(text2, term) {
  const escaped = term.trim().toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return !!escaped && new RegExp(`(^|[^\\p{L}\\p{N}])${escaped}($|[^\\p{L}\\p{N}])`, "iu").test(
    text2
  );
}
function matchGoal(person, goal) {
  var _a;
  const terms = [...new Set(goal.terms.map((t) => t.trim()).filter(Boolean))];
  if (!terms.length) return { score: 0, evidence: [] };
  const evidence = [];
  const profile = [
    person.contact.role,
    person.contact.company,
    person.contact.orgTitle,
    person.contact.orgName
  ].filter(Boolean).join(" \xB7 ");
  if (terms.some((t) => containsTerm(profile, t)))
    evidence.push({ source: "profile", text: profile });
  for (const note of person.notes) {
    const lines = note.text.split("\n").filter((line) => terms.some((t) => containsTerm(line, t)));
    for (const text2 of lines.slice(0, 3))
      evidence.push({
        source: "note",
        text: text2.trim().slice(0, 500),
        path: note.path
      });
  }
  for (const subject of (_a = person.contact.subjects) != null ? _a : [])
    if (terms.some((t) => containsTerm(subject, t)))
      evidence.push({ source: "subject", text: subject });
  const score = evidence.some((e) => e.source !== "subject") ? Math.min(
    100,
    60 + evidence.filter((e) => e.source !== "subject").length * 10
  ) : evidence.length ? 20 : 0;
  return { score, evidence: evidence.slice(0, 8) };
}
function lastInteraction(person, now = Date.now()) {
  const dates = [
    person.contact.lastContact,
    ...person.events.map((e) => e.date)
  ].filter((s) => !!s).map(Date.parse).filter((n) => Number.isFinite(n) && n <= now);
  return dates.length ? Math.max(...dates) : null;
}
function attention(person, now = Date.now(), trackingSince) {
  var _a, _b;
  const last = lastInteraction(person, now);
  const days = last === null ? null : Math.floor((now - last) / DAY);
  const strong = person.contact.sentCount >= 2 && person.contact.receivedCount >= 2 || ((_a = person.contact.calendarAccepted) != null ? _a : 0) >= 2;
  if (days !== null && days >= 60 && strong)
    return {
      kind: "quiet",
      label: "Worth reconnecting",
      reason: `${days} days since recorded contact; ${person.contact.sentCount} sent, ${person.contact.receivedCount} received, ${(_b = person.contact.calendarAccepted) != null ? _b : 0} mutually accepted meetings.`,
      priority: 80
    };
  const since = trackingSince ? Date.parse(trackingSince) : NaN;
  if (!Number.isFinite(since) || now - since < 56 * DAY)
    return {
      kind: "history",
      label: "Building history",
      reason: days === null ? "No dated contact recorded." : `Last recorded contact ${days} days ago. More tracked history is needed to compare activity.`,
      priority: strong ? 40 : 20
    };
  const count = (min, max) => person.events.filter((e) => {
    const age = now - Date.parse(e.date);
    return age >= min * DAY && age < max * DAY;
  }).length;
  const recent = count(0, 28), previous = count(28, 56);
  if (recent >= 3 && recent >= previous * 2)
    return {
      kind: "growing",
      label: "Activity increasing",
      reason: `${recent} recorded events in 28 days, compared with ${previous} in the previous 28.`,
      priority: 70
    };
  if (previous >= 3 && recent <= previous / 2)
    return {
      kind: "slowing",
      label: "Activity slowing",
      reason: `${recent} recorded events in 28 days, compared with ${previous} in the previous 28.`,
      priority: 60
    };
  return {
    kind: "steady",
    label: "Steady",
    reason: `${recent} recorded events in 28 days; ${previous} in the previous 28.`,
    priority: 30
  };
}
function edgeLabel(edge) {
  return {
    introduced: "Documented introduction",
    introduced_by: "Documented introduction",
    shared_meeting: "Shared meeting",
    wiki_link: "Linked in notes",
    text_mention: "Mentioned in notes"
  }[edge.type];
}
function introductionPaths(people, edges, targetEmail) {
  const lookup = identityMap(people);
  const target = lookup.get(normalizeEmail(targetEmail));
  if (!target) return [];
  const paths = /* @__PURE__ */ new Map();
  for (const edge of edges) {
    if (!["introduced", "introduced_by", "shared_meeting"].includes(edge.type))
      continue;
    const source = lookup.get(normalizeEmail(edge.sourceEmail)), dest = lookup.get(normalizeEmail(edge.targetEmail));
    const connector = source === target ? dest : dest === target ? source : void 0;
    if (!connector || connector === target || connector.contact.sentCount < 2 || connector.contact.receivedCount < 2)
      continue;
    const old = paths.get(connector.contact.email);
    if (old && old.edge.type !== "shared_meeting") continue;
    paths.set(connector.contact.email, {
      connector,
      target,
      edge,
      reason: `You have exchanged messages in both directions with ${connector.contact.name}. ${edge.context}. Confirm they can make an introduction.`
    });
  }
  return [...paths.values()].sort(
    (a, b) => (a.edge.type === "shared_meeting" ? 1 : 0) - (b.edge.type === "shared_meeting" ? 1 : 0) || b.connector.contact.totalExchanges - a.connector.contact.totalExchanges
  );
}

// src/intelligence-store.ts
var IntelligenceStore = class {
  constructor(adapter, path) {
    this.adapter = adapter;
    this.path = path;
    this.state = emptyIntelligence();
    this.pending = Promise.resolve();
  }
  async load() {
    if (!await this.adapter.exists(this.path)) return;
    const value = JSON.parse(
      await this.adapter.read(this.path)
    );
    if (value.version !== 1 || !Array.isArray(value.events) || !Array.isArray(value.goals) || !value.feedback || typeof value.feedback !== "object")
      throw new Error(
        "Unrecognized people intelligence file; existing data was left untouched."
      );
    this.state = { ...value, events: mergeEvents([], value.events) };
  }
  /**
   * Saves are serialized, not staged through a temp file: Obsidian's
   * FileSystemAdapter.rename throws "Destination file already exists!" rather
   * than overwriting, so tmp+rename only ever works for the very first save.
   */
  save() {
    const content = JSON.stringify(this.state);
    const write = this.pending.catch(() => {
    }).then(() => this.adapter.write(this.path, content));
    this.pending = write;
    return write;
  }
  async record(events) {
    var _a, _b;
    this.state.events = mergeEvents(this.state.events, events);
    (_b = (_a = this.state).trackingSince) != null ? _b : _a.trackingSince = (/* @__PURE__ */ new Date()).toISOString();
    await this.save();
  }
  async replaceCalendar(events) {
    const cutoff = Date.now() - 365 * 864e5;
    this.state.events = mergeEvents(
      this.state.events.filter(
        (e) => e.kind !== "meeting" || e.source === "granola" || Date.parse(e.date) < cutoff
      ),
      events
    );
    await this.save();
  }
  /** Granola linking is rebuilt from the vault each run: its events replace the previous set. */
  async replaceGranola(events) {
    this.state.events = mergeEvents(
      this.state.events.filter((e) => e.source !== "granola"),
      events
    );
    await this.save();
  }
};

// src/intelligence-view.ts
var import_obsidian2 = require("obsidian");

// src/intelligence-workspace.ts
function el(tag, parent, text2, cls) {
  const node = parent.createEl(tag);
  if (text2 !== void 0) node.textContent = text2;
  if (cls) node.className = cls;
  return node;
}
function button(parent, text2, action, cls = "pi-button") {
  const b = el("button", parent, text2, cls);
  b.type = "button";
  b.addEventListener("click", action);
  return b;
}
function select(parent, label, options, value, change) {
  const wrap = el("label", parent, void 0, "pi-field");
  el("span", wrap, label);
  const input = el("select", wrap);
  for (const [id, name] of options) {
    const o = el("option", input, name);
    o.value = id;
  }
  input.value = value;
  input.onchange = () => change(input.value);
  return input;
}
function dateLabel(date) {
  const d = new Date(
    typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date + "T12:00:00" : date
  );
  return Number.isFinite(d.getTime()) ? d.toLocaleDateString(void 0, {
    month: "short",
    day: "numeric",
    year: "numeric"
  }) : "Unknown";
}
var PeopleWorkspace = class {
  constructor(root, data, actions) {
    this.root = root;
    this.data = data;
    this.actions = actions;
    this.tab = "Attention";
    this.query = "";
    this.company = "";
    this.goalId = "";
    this.health = "";
    this.edgeType = "";
    this.days = "";
    this.selected = "";
    this.limit = 40;
    this.people = [];
    this.goalCache = /* @__PURE__ */ new Map();
    this.update(data);
  }
  update(data) {
    this.data = data;
    this.people = resolvePeople(data.index, data.notes, data.state.events);
    this.goalCache.clear();
    this.render();
  }
  destroy() {
    this.root.replaceChildren();
  }
  match(p, g) {
    const key = p.contact.email + "\n" + g.id;
    let m = this.goalCache.get(key);
    if (!m) {
      m = matchGoal(p, g);
      this.goalCache.set(key, m);
    }
    return m;
  }
  async save() {
    try {
      await this.actions.save();
      this.status.textContent = "Saved locally";
    } catch (e) {
      this.status.textContent = `Could not save changes: ${e instanceof Error ? e.message : String(e)}. Retry saving before closing.`;
      button(this.status, "Retry save", () => void this.save());
    }
  }
  render() {
    this.root.replaceChildren();
    this.root.classList.add("pi-workspace");
    const header = el("header", this.root, void 0, "pi-header");
    const title = el("div", header);
    el("div", title, "PEOPLE / RELATIONSHIP INTELLIGENCE", "pi-eyebrow");
    el("h1", title, "Your people, in context.");
    el(
      "p",
      title,
      `${this.people.length.toLocaleString()} people \xB7 ${this.data.state.events.length.toLocaleString()} recorded interactions \xB7 Synced ${dateLabel(this.data.index.lastSync)}`,
      "pi-muted"
    );
    const refresh = button(header, "\u21BB Refresh", () => {
      refresh.disabled = true;
      void this.actions.refresh().catch((e) => {
        this.status.textContent = `Refresh failed: ${String(e)}`;
      }).finally(() => {
        refresh.disabled = false;
      });
    });
    this.status = el("div", this.root, void 0, "pi-status");
    this.status.setAttribute("role", "status");
    const nav = el("nav", this.root, void 0, "pi-tabs");
    nav.setAttribute("aria-label", "People views");
    for (const tab of [
      "Attention",
      "Timeline",
      "Goals",
      "Paths",
      "Graph"
    ]) {
      const b = button(
        nav,
        tab,
        () => {
          this.tab = tab;
          this.limit = 40;
          this.render();
        },
        `pi-tab ${this.tab === tab ? "is-active" : ""}`
      );
      b.setAttribute("aria-current", String(this.tab === tab));
    }
    const toolbar = el("div", this.root, void 0, "pi-toolbar");
    const search = el("input", toolbar);
    search.type = "search";
    search.placeholder = "Find a person, company or role\u2026";
    search.setAttribute("aria-label", "Search people");
    search.value = this.query;
    search.oninput = () => {
      this.query = search.value;
      this.limit = 40;
      this.renderResults();
    };
    const companies = [
      ...new Set(
        this.people.map(
          (p) => p.contact.company || p.contact.orgName || p.contact.domain
        ).filter(Boolean)
      )
    ].sort();
    select(
      toolbar,
      "Company",
      [
        ["", "All companies"],
        ...companies.map((c) => [c, c])
      ],
      this.company,
      (v) => {
        this.company = v;
        this.limit = 40;
        this.renderResults();
      }
    );
    select(
      toolbar,
      "Goal",
      [
        ["", "All goals"],
        ...this.data.state.goals.map(
          (g) => [g.id, g.title]
        )
      ],
      this.goalId,
      (v) => {
        this.goalId = v;
        this.limit = 40;
        this.renderResults();
        this.renderPanel();
      }
    );
    select(
      toolbar,
      "Relationship",
      [
        ["", "All activity"],
        ["quiet", "Worth reconnecting"],
        ["growing", "Activity increasing"],
        ["slowing", "Activity slowing"],
        ["important", "Marked important"],
        ["later", "Saved for later"]
      ],
      this.health,
      (v) => {
        this.health = v;
        this.renderResults();
      }
    );
    button(toolbar, "Reset filters", () => {
      this.query = "";
      this.company = "";
      this.goalId = "";
      this.health = "";
      this.days = "";
      this.edgeType = "";
      this.render();
    });
    const layout = el("div", this.root, void 0, "pi-layout");
    this.main = el("main", layout, void 0, "pi-main");
    this.panel = el("aside", layout, void 0, "pi-panel");
    this.panel.setAttribute("aria-label", "Person details");
    this.renderResults();
    this.renderPanel();
  }
  filtered() {
    const q = this.query.toLocaleLowerCase();
    const goal = this.data.state.goals.find((g) => g.id === this.goalId);
    return this.people.filter((p) => {
      const c = p.contact;
      const company = c.company || c.orgName || c.domain;
      if (this.company && company !== this.company) return false;
      if (q && ![c.name, c.email, company, c.role, c.orgTitle].filter(Boolean).join(" ").toLocaleLowerCase().includes(q))
        return false;
      if (goal && !this.match(p, goal).score) return false;
      if (this.health === "important" || this.health === "later")
        return this.data.state.feedback[c.email] === this.health;
      return !this.health || attention(p, Date.now(), this.data.state.trackingSince).kind === this.health;
    }).sort((a, b) => {
      const importance = (p) => this.data.state.feedback[p.contact.email] === "important" ? 100 : this.data.state.feedback[p.contact.email] === "later" ? -100 : 0;
      return (goal ? this.match(b, goal).score - this.match(a, goal).score : 0) || importance(b) - importance(a) || attention(b, Date.now(), this.data.state.trackingSince).priority - attention(a, Date.now(), this.data.state.trackingSince).priority || a.contact.name.localeCompare(b.contact.name);
    });
  }
  renderResults() {
    this.main.replaceChildren();
    const people = this.filtered();
    const descriptions = {
      Attention: [
        "Where to put your attention",
        "Evidence and context for your next conversation. Mark the relationships that matter to you."
      ],
      Timeline: [
        "Relationships over time",
        "12 weeks of recorded email and mutually accepted calendar events. Blank cells mean no recorded events, not proof of no contact."
      ],
      Goals: [
        "The right people for your work",
        "Match explicit keywords or phrases against profiles and sourced notes. Subject matches are hints, not established expertise."
      ],
      Paths: [
        "Find a way in",
        "Potential connectors supported by introductions or shared meetings. Every route needs a human check."
      ],
      Graph: [
        "Explore your connections",
        "A focused neighborhood around a selected person. Line styles distinguish documented connections from note references."
      ]
    };
    el("h2", this.main, descriptions[this.tab][0]);
    el("p", this.main, descriptions[this.tab][1], "pi-muted");
    if (this.tab === "Goals") this.goalEditor();
    if (this.tab === "Timeline")
      el(
        "p",
        this.main,
        this.data.state.trackingSince ? `Email tracking began ${dateLabel(this.data.state.trackingSince)}. Historical imports may be partial. Calendar sync supplies up to one year of accepted events.` : this.data.state.events.length ? "Imported interaction history is available. Run Gmail sync to start tracking email activity. Historical coverage may be partial." : "No interaction history yet. Run Gmail sync and calendar sync to begin recording. Existing totals are not plotted as historical events.",
        "pi-notice"
      );
    el(
      "p",
      this.main,
      `${people.length.toLocaleString()} matching people`,
      "pi-count"
    );
    this.results = el("div", this.main, void 0, "pi-results");
    if (!people.length) {
      el(
        "div",
        this.results,
        "No matching people. Try resetting filters, or sync contacts if your index is empty.",
        "pi-empty"
      );
      return;
    }
    if (this.tab === "Paths") {
      this.paths(people);
      return;
    }
    if (this.tab === "Graph") {
      this.graph(people);
      return;
    }
    const visible = people.slice(0, this.limit);
    if (this.tab === "Attention")
      for (const p of visible) this.attentionCard(p);
    if (this.tab === "Timeline") this.timeline(visible);
    if (this.tab === "Goals") this.matrix(visible);
    if (people.length > this.limit)
      button(
        this.main,
        `Show next ${Math.min(40, people.length - this.limit)} people`,
        () => {
          this.limit += 40;
          this.renderResults();
        }
      );
  }
  choose(p) {
    this.selected = p.contact.email;
    this.renderPanel();
    if (this.tab === "Paths" || this.tab === "Graph") this.renderResults();
    if (this.root.clientWidth < 740)
      this.panel.scrollIntoView({ block: "start" });
  }
  personButton(parent, p) {
    const b = button(
      parent,
      p.contact.name || p.contact.email,
      () => this.choose(p),
      "pi-person"
    );
    b.setAttribute("aria-label", `View ${p.contact.name || p.contact.email}`);
    return b;
  }
  attentionCard(p) {
    var _a, _b;
    const a = attention(p, Date.now(), this.data.state.trackingSince);
    const card = el("article", this.results, void 0, "pi-card");
    const identity = el("div", card, void 0, "pi-card-title");
    el(
      "span",
      identity,
      (p.contact.name || p.contact.email).split(/\s+/).map((s) => s[0]).slice(0, 2).join("").toUpperCase(),
      "pi-avatar"
    );
    const heading = el("div", identity);
    this.personButton(heading, p);
    el(
      "div",
      heading,
      p.contact.role || p.contact.orgTitle || p.contact.company || p.contact.orgName || p.contact.email,
      "pi-muted"
    );
    el("span", identity, a.label, `pi-badge pi-${a.kind}`);
    el("p", card, a.reason);
    const goal = this.data.state.goals.find((g) => g.id === this.goalId);
    if (goal) {
      const m = this.match(p, goal);
      el(
        "p",
        card,
        `${goal.title}: ${(_b = (_a = m.evidence[0]) == null ? void 0 : _a.text) != null ? _b : "No evidence"}`,
        "pi-context"
      );
    }
    const bottom = el("div", card, void 0, "pi-card-bottom");
    this.sparkline(bottom, p);
    el(
      "span",
      bottom,
      this.data.state.feedback[p.contact.email] === "important" ? "\u2605 Important" : this.data.state.feedback[p.contact.email] === "later" ? "Saved for later" : "12 weeks of recorded activity",
      "pi-muted"
    );
  }
  sparkline(parent, p) {
    const wrap = el("div", parent, void 0, "pi-sparkline");
    const weeks = weeklyActivity(p.events);
    const max = Math.max(1, ...weeks.map((w) => w.emails + w.meetings));
    wrap.setAttribute("role", "img");
    wrap.setAttribute(
      "aria-label",
      `Weekly recorded activity: ${weeks.map((w) => w.emails + w.meetings).join(", ")}`
    );
    for (const w of weeks) {
      const bar = el("span", wrap);
      bar.style.height = `${Math.max(2, (w.emails + w.meetings) / max * 28)}px`;
      bar.className = w.emails + w.meetings ? "has-events" : "";
      bar.title = `Week of ${w.start}: ${w.emails} emails, ${w.meetings} meetings`;
    }
  }
  timeline(people) {
    const scroll = el("div", this.results, void 0, "pi-table-scroll");
    const table = el("table", scroll, void 0, "pi-timeline");
    const head = el("tr", el("thead", table));
    el("th", head, "Person");
    for (const week of weeklyActivity([]))
      el("th", head, dateLabel(week.start).replace(/, \d{4}/, ""));
    const body = el("tbody", table);
    for (const p of people) {
      const row = el("tr", body);
      const name = el("th", row);
      name.scope = "row";
      this.personButton(name, p);
      for (const w of weeklyActivity(p.events)) {
        const cell = el("td", row);
        const n = w.emails + w.meetings;
        const b = button(
          cell,
          n ? String(n) : "\xB7",
          () => {
            this.choose(p);
            if (n) this.showWeek(p, w.start, w.events);
          },
          `pi-heat pi-heat-${n === 0 ? 0 : n < 3 ? 1 : n < 7 ? 2 : 3}`
        );
        b.title = `${p.contact.name}, week of ${w.start}: ${w.emails} emails and ${w.meetings} meetings`;
        b.setAttribute("aria-label", b.title);
      }
    }
    el(
      "p",
      this.results,
      "Lighter \u2192 darker = more recorded activity. Select a cell to inspect its events.",
      "pi-muted"
    );
  }
  showWeek(p, start, events) {
    const section = this.inspection();
    el("h3", section, `Week of ${dateLabel(start)}`);
    this.eventList(section, events);
  }
  inspection() {
    const section = this.panel.createEl("section");
    section.className = "pi-inspection";
    this.panel.insertBefore(section, this.panel.querySelector(".pi-stats"));
    return section;
  }
  goalEditor() {
    const details = el("details", this.main, void 0, "pi-goal-editor");
    details.open = this.data.state.goals.length === 0;
    el("summary", details, `Manage goals (${this.data.state.goals.length})`);
    for (const g of this.data.state.goals) {
      const row = el("div", details, void 0, "pi-goal-row");
      el("strong", row, g.title);
      el("span", row, g.terms.join(", "), "pi-muted");
      button(row, "Edit", () => {
        name.value = g.title;
        terms.value = g.terms.join(", ");
        editing = g.id;
        submit.textContent = "Save goal";
        name.focus();
      });
      button(row, "Remove", () => {
        this.data.state.goals = this.data.state.goals.filter(
          (x) => x.id !== g.id
        );
        if (this.goalId === g.id) this.goalId = "";
        this.goalCache.clear();
        this.render();
        void this.save();
      });
    }
    const form = el("form", details, void 0, "pi-goal-form");
    let editing = "";
    const nameLabel = el("label", form, "Goal name");
    const name = el("input", nameLabel);
    name.required = true;
    name.maxLength = 100;
    name.placeholder = "Find developer-tool design partners";
    const termsLabel = el(
      "label",
      form,
      "Keywords or phrases, separated by commas"
    );
    const terms = el("input", termsLabel);
    terms.required = true;
    terms.maxLength = 500;
    terms.placeholder = "Developer infrastructure, CTO, platform engineering";
    const submit = el("button", form, "Add goal", "pi-button");
    submit.type = "submit";
    form.onsubmit = (e) => {
      e.preventDefault();
      const title = name.value.trim();
      const values = [
        ...new Set(
          terms.value.split(",").map((t) => t.trim()).filter(Boolean)
        )
      ].slice(0, 20);
      if (!title || !values.length) {
        terms.setCustomValidity("Enter at least one keyword or phrase.");
        terms.reportValidity();
        return;
      }
      terms.setCustomValidity("");
      const goal = { id: editing || crypto.randomUUID(), title, terms: values };
      const old = this.data.state.goals.findIndex((g) => g.id === editing);
      if (old >= 0) this.data.state.goals[old] = goal;
      else this.data.state.goals.push(goal);
      this.goalCache.clear();
      this.render();
      void this.save();
    };
    terms.oninput = () => terms.setCustomValidity("");
  }
  matrix(people) {
    if (!this.data.state.goals.length) {
      el(
        "div",
        this.results,
        "Add your first goal above. Choose phrases you expect to find in your people notes or profiles.",
        "pi-empty"
      );
      return;
    }
    const table = el(
      "table",
      el("div", this.results, void 0, "pi-table-scroll"),
      void 0,
      "pi-matrix"
    );
    const head = el("tr", el("thead", table));
    el("th", head, "Person");
    for (const goal of this.data.state.goals) el("th", head, goal.title);
    for (const p of people) {
      const row = el("tr", elBody(table));
      const name = el("th", row);
      name.scope = "row";
      this.personButton(name, p);
      for (const goal of this.data.state.goals) {
        const m = this.match(p, goal);
        const td = el("td", row);
        const b = button(
          td,
          m.score >= 60 ? "\u25CF Evidence" : m.score ? "\u25CC Hint" : "\u2014",
          () => {
            this.selected = p.contact.email;
            this.renderPanel();
            const section = this.inspection();
            el("h3", section, goal.title);
            this.evidenceList(section, m.evidence);
          },
          `pi-match ${m.score >= 60 ? "pi-match-strong" : m.score ? "pi-match-hint" : ""}`
        );
        b.title = m.evidence.map((e) => e.text).join("\n") || "No matching evidence";
      }
    }
  }
  targetPicker(people) {
    var _a;
    const selected = (_a = people.find((p) => p.contact.email === this.selected)) != null ? _a : people[0];
    const changed = this.selected !== selected.contact.email;
    this.selected = selected.contact.email;
    if (changed) this.renderPanel();
    select(
      this.results,
      "Focus person",
      people.map((p) => [p.contact.email, p.contact.name || p.contact.email]),
      this.selected,
      (v) => {
        this.selected = v;
        this.renderResults();
        this.renderPanel();
      }
    );
    return selected;
  }
  paths(people) {
    const target = this.targetPicker(people);
    const routes = introductionPaths(
      this.people,
      this.data.index.edges,
      target.contact.email
    );
    el(
      "p",
      this.results,
      "These are potential routes through people you have exchanged messages with. Shared attendance does not establish a close relationship.",
      "pi-notice"
    );
    if (!routes.length) {
      el(
        "div",
        this.results,
        "No supported introduction paths for this person. Run relationship mapping or add a documented introduction to your notes. Incidental mentions are excluded.",
        "pi-empty"
      );
      return;
    }
    for (const route of routes.slice(0, this.limit)) {
      const card = el("article", this.results, void 0, "pi-path");
      const chain = el("div", card, void 0, "pi-path-chain");
      el("span", chain, "You", "pi-you");
      el("span", chain, "\u2192");
      this.personButton(chain, route.connector);
      el("span", chain, "\u2192");
      this.personButton(chain, target);
      el("span", card, edgeLabel(route.edge), "pi-badge");
      el("p", card, route.reason);
    }
    if (routes.length > this.limit)
      button(this.results, "Show more routes", () => {
        this.limit += 40;
        this.renderResults();
      });
  }
  graph(people) {
    var _a;
    const focus = this.targetPicker(people);
    const controls = el("div", this.results, void 0, "pi-toolbar");
    select(
      controls,
      "Connection",
      [
        ["", "All evidence"],
        ["introduced", "Introductions"],
        ["shared_meeting", "Shared meetings"],
        ["wiki_link", "Note links"],
        ["text_mention", "Mentions"]
      ],
      this.edgeType,
      (v) => {
        this.edgeType = v;
        this.renderResults();
      }
    );
    select(
      controls,
      "People active within",
      [
        ["", "Any time"],
        ["30", "30 days"],
        ["90", "90 days"],
        ["365", "One year"]
      ],
      this.days,
      (v) => {
        this.days = v;
        this.renderResults();
      }
    );
    const allowed = identityMap(people);
    const groups = /* @__PURE__ */ new Map();
    for (const edge of this.data.index.edges) {
      const a = allowed.get(edge.sourceEmail.toLowerCase()), b = allowed.get(edge.targetEmail.toLowerCase());
      const other = a === focus ? b : b === focus ? a : void 0;
      if (!other || other === focus) continue;
      if (this.edgeType && edge.type !== this.edgeType && !(this.edgeType === "introduced" && edge.type === "introduced_by"))
        continue;
      const last = lastInteraction(other);
      if (this.days && (last === null || Date.now() - last > Number(this.days) * 864e5))
        continue;
      const entry = (_a = groups.get(other.contact.email)) != null ? _a : {
        person: other,
        edges: []
      };
      entry.edges.push(edge);
      groups.set(other.contact.email, entry);
    }
    const neighbors = [...groups.values()].slice(0, 16);
    if (!neighbors.length) {
      el(
        "div",
        this.results,
        "No connections match these filters. Refresh after mapping relationships in Obsidian, or choose another person.",
        "pi-empty"
      );
      return;
    }
    const svg = this.results.createSvg("svg");
    svg.setAttribute("viewBox", "0 0 800 480");
    svg.setAttribute("class", "pi-graph");
    svg.setAttribute("role", "img");
    svg.setAttribute(
      "aria-label",
      `Connections around ${focus.contact.name}. Use the connection buttons below for details.`
    );
    const draw = (tag, attrs, text2) => {
      const n = svg.createSvg(tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
      if (text2) n.textContent = text2;
      return n;
    };
    const coords = neighbors.map((_, i) => ({
      x: 400 + 290 * Math.cos(2 * Math.PI * i / neighbors.length),
      y: 240 + 175 * Math.sin(2 * Math.PI * i / neighbors.length)
    }));
    neighbors.forEach((n, i) => {
      const { x, y } = coords[i];
      const strong = n.edges.some(
        (e) => ["introduced", "introduced_by", "shared_meeting"].includes(e.type)
      );
      draw("line", {
        x1: "400",
        y1: "240",
        x2: String(x),
        y2: String(y),
        class: strong ? "pi-edge" : "pi-edge pi-edge-weak"
      });
    });
    draw("circle", { cx: "400", cy: "240", r: "32", class: "pi-node-focus" });
    draw(
      "text",
      { x: "400", y: "289", "text-anchor": "middle", class: "pi-node-label" },
      focus.contact.name
    );
    neighbors.forEach((n, i) => {
      const { x, y } = coords[i];
      const node = draw("circle", {
        cx: String(x),
        cy: String(y),
        r: "18",
        class: "pi-node",
        role: "button",
        tabindex: "0",
        "aria-label": `Focus ${n.person.contact.name}`
      });
      node.addEventListener("click", () => this.choose(n.person));
      node.addEventListener("keydown", (event) => {
        const e = event;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          this.choose(n.person);
        }
      });
      draw(
        "text",
        {
          x: String(x),
          y: String(y + 34),
          "text-anchor": "middle",
          class: "pi-node-label"
        },
        n.person.contact.name.length > 24 ? n.person.contact.name.slice(0, 22) + "\u2026" : n.person.contact.name
      );
    });
    el(
      "p",
      this.results,
      `Solid: introductions / shared meetings \xB7 Dashed: note references. Showing ${neighbors.length} of ${groups.size} neighbors; narrow filters for larger networks.`,
      "pi-muted"
    );
    for (const n of neighbors) {
      const row = el("div", this.results, void 0, "pi-edge-row");
      this.personButton(row, n.person);
      for (const edge of n.edges) {
        const b = button(
          row,
          edgeLabel(edge),
          () => {
            this.selected = n.person.contact.email;
            this.renderPanel();
            const section = this.inspection();
            el("h3", section, "Connection evidence");
            el("p", section, edge.context);
          },
          "pi-evidence-button"
        );
        b.title = edge.context;
      }
    }
  }
  renderPanel() {
    var _a, _b;
    this.panel.replaceChildren();
    const p = this.people.find((p2) => p2.contact.email === this.selected);
    if (!p) {
      el(
        "div",
        this.panel,
        "A person, with the full picture.",
        "pi-panel-placeholder"
      );
      el(
        "p",
        this.panel,
        "Select someone in any view to see the relationship, evidence, and possible next step.",
        "pi-muted"
      );
      return;
    }
    button(this.panel, "Close details", () => {
      this.selected = "";
      this.renderPanel();
    });
    el("h2", this.panel, p.contact.name || p.contact.email);
    el(
      "p",
      this.panel,
      p.contact.role || p.contact.orgTitle || p.contact.company || p.contact.orgName || "",
      "pi-muted"
    );
    el("p", this.panel, p.contact.email, "pi-email");
    if ((_a = p.contact.aliases) == null ? void 0 : _a.length)
      el(
        "p",
        this.panel,
        `Other addresses: ${p.contact.aliases.join(", ")}`,
        "pi-muted"
      );
    const a = attention(p, Date.now(), this.data.state.trackingSince);
    el("span", this.panel, a.label, "pi-badge");
    el("p", this.panel, a.reason);
    const stats = el("div", this.panel, void 0, "pi-stats");
    for (const [label, value] of [
      ["Sent", p.contact.sentCount],
      ["Received", p.contact.receivedCount],
      ["Meetings", (_b = p.contact.calendarAccepted) != null ? _b : 0]
    ]) {
      const stat = el("div", stats);
      el("strong", stat, String(value));
      el("span", stat, String(label));
    }
    const feedback = el("div", this.panel, void 0, "pi-toolbar");
    for (const [value, label] of [
      ["important", "\u2605 Important"],
      ["later", "Later"]
    ]) {
      const b = button(feedback, label, () => {
        if (this.data.state.feedback[p.contact.email] === value)
          delete this.data.state.feedback[p.contact.email];
        else this.data.state.feedback[p.contact.email] = value;
        this.renderResults();
        this.renderPanel();
        void this.save();
      });
      b.setAttribute(
        "aria-pressed",
        String(this.data.state.feedback[p.contact.email] === value)
      );
    }
    el("h3", this.panel, "Possible next step");
    el(
      "p",
      this.panel,
      a.kind === "quiet" ? "Review your last conversation and choose a reason to reconnect." : this.goalId ? "Review the goal evidence below before deciding whether to reach out." : "Read the latest context, or explore a potential connector."
    );
    button(this.panel, "Explore introduction paths", () => {
      this.tab = "Paths";
      this.render();
    });
    for (const goal of this.data.state.goals) {
      const m = this.match(p, goal);
      if (!m.score) continue;
      el("h3", this.panel, goal.title);
      this.evidenceList(this.panel, m.evidence);
    }
    el("h3", this.panel, "Source notes");
    if (!p.notes.length)
      el(
        "p",
        this.panel,
        "No notes linked by an exact email or saved alias.",
        "pi-muted"
      );
    for (const note of p.notes) {
      button(
        this.panel,
        note.path,
        () => this.actions.openNote(note.path),
        "pi-note-link"
      );
      el(
        "p",
        this.panel,
        note.text.replace(/^---[\s\S]*?---\s*/, "").slice(0, 450),
        "pi-note-excerpt"
      );
    }
    el("h3", this.panel, "Recorded interactions");
    const history = el("div", this.panel);
    const sorted = [...p.events].sort(
      (a2, b) => Date.parse(b.date) - Date.parse(a2.date)
    );
    this.eventList(history, sorted.slice(0, 8));
    if (p.events.length > 8)
      button(
        this.panel,
        `Show ${Math.min(30, p.events.length)} recent events`,
        () => {
          history.replaceChildren();
          this.eventList(history, sorted.slice(0, 30));
        }
      );
  }
  evidenceList(parent, evidence) {
    if (!evidence.length) el("p", parent, "No matching evidence.", "pi-muted");
    for (const e of evidence) {
      const box = el("div", parent, void 0, "pi-evidence");
      el(
        "span",
        box,
        e.source === "subject" ? "Subject hint \xB7 verify relevance" : e.source === "note" ? "From your notes \xB7 verify currency" : "Contact profile",
        "pi-eyebrow"
      );
      el("p", box, e.text);
      if (e.path)
        button(
          box,
          "Open source note",
          () => this.actions.openNote(e.path),
          "pi-note-link"
        );
    }
  }
  eventList(parent, events) {
    if (!events.length)
      el(
        "p",
        parent,
        "No events recorded for this period. Sync to collect metadata; past totals cannot establish a timeline.",
        "pi-muted"
      );
    for (const event of events) {
      const item = el("div", parent, void 0, "pi-event");
      el(
        "span",
        item,
        `${dateLabel(event.date)} \xB7 ${event.kind === "meeting" ? "Mutually accepted meeting" : event.direction === "sent" ? "Sent email" : "Received email"}`,
        "pi-muted"
      );
      el("div", item, event.title || "(No subject)");
      if (event.kind === "email") {
        const link2 = el("a", item, "Open email thread");
        link2.href = `https://mail.google.com/mail/u/?authuser=${encodeURIComponent(this.data.index.userEmail)}#all/${encodeURIComponent(event.sourceId)}`;
        link2.target = "_blank";
        link2.rel = "noopener noreferrer";
      }
    }
  }
};
function elBody(table) {
  var _a;
  return (_a = table.tBodies[0]) != null ? _a : el("tbody", table);
}

// src/intelligence-view.ts
var PEOPLE_INTELLIGENCE_VIEW = "gmail-crm-intelligence";
var PeopleIntelligenceView = class extends import_obsidian2.ItemView {
  constructor(leaf, loadData, actions) {
    super(leaf);
    this.loadData = loadData;
    this.actions = actions;
    this.generation = 0;
  }
  getViewType() {
    return PEOPLE_INTELLIGENCE_VIEW;
  }
  getDisplayText() {
    return "People intelligence";
  }
  getIcon() {
    return "users";
  }
  async onOpen() {
    await this.refresh();
  }
  async refresh(refreshNotes = true) {
    const generation = ++this.generation;
    const root = this.contentEl;
    try {
      const data = await this.loadData(refreshNotes);
      if (generation !== this.generation) return;
      if (this.workspace) this.workspace.update(data);
      else
        this.workspace = new PeopleWorkspace(root, data, {
          ...this.actions,
          refresh: () => this.refresh()
        });
    } catch (e) {
      if (generation !== this.generation) return;
      root.replaceChildren();
      const error = root.createEl("p");
      error.textContent = `Could not load people intelligence: ${e instanceof Error ? e.message : String(e)}`;
      root.appendChild(error);
      const retry = root.createEl("button");
      retry.textContent = "Retry";
      retry.onclick = () => void this.refresh();
      root.appendChild(retry);
      this.workspace = void 0;
    }
  }
  async onClose() {
    var _a;
    this.generation++;
    (_a = this.workspace) == null ? void 0 : _a.destroy();
    this.workspace = void 0;
  }
};

// src/granola-links.ts
var NOT_A_PERSON = /@(group|resource)\.calendar\.google\.com$/;
var isAutomatedAddress = (email) => /^(no-?reply|do-?not-?reply|notifications?|calendar-notification|mailer-daemon|bounces?)([+._-][^@]*)?@/i.test(email);
var text = (value) => typeof value === "string" && value.trim() ? value.trim() : null;
var normalizeEventTitle = (value) => value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
var normalizeName = (value) => value.trim().toLowerCase().replace(/\s+/g, " ");
function ownerEmails(contacts, emails, ownerName) {
  var _a, _b, _c;
  const owner = /* @__PURE__ */ new Set();
  for (const raw of emails) {
    if (!(raw == null ? void 0 : raw.trim())) continue;
    const email = normalizeEmail(raw);
    owner.add(email);
    for (const alias of (_b = (_a = contacts[email]) == null ? void 0 : _a.aliases) != null ? _b : []) owner.add(normalizeEmail(alias));
  }
  const name = ownerName ? normalizeName(ownerName) : "";
  if (name) {
    for (const contact of Object.values(contacts))
      if (normalizeName(contact.name) === name) {
        owner.add(normalizeEmail(contact.email));
        for (const alias of (_c = contact.aliases) != null ? _c : []) owner.add(normalizeEmail(alias));
      }
  }
  return owner;
}
function granolaNote(path, frontmatter) {
  var _a, _b, _c;
  const granolaId = text(frontmatter == null ? void 0 : frontmatter.granola_id);
  const type = text(frontmatter == null ? void 0 : frontmatter.type);
  if (!frontmatter || !granolaId || type !== "note" && type !== "combined") return null;
  const emails = Array.isArray(frontmatter.attendee_emails) ? frontmatter.attendee_emails : [];
  const basename = (_b = (_a = path.split("/").pop()) == null ? void 0 : _a.replace(/\.md$/, "")) != null ? _b : path;
  return {
    path,
    granolaId,
    title: (_c = text(frontmatter.title)) != null ? _c : basename,
    created: text(frontmatter.created),
    calendarStart: text(frontmatter.calendar_start),
    calendarTitle: text(frontmatter.calendar_event_title),
    attendeeEmails: [...new Set(emails.flatMap((e) => typeof e === "string" && e.includes("@") ? [normalizeEmail(e)] : []))]
  };
}
function linkGranolaMeetings(notes, calendarEvents, identity, ownerEmails2) {
  var _a, _b, _c, _d, _e, _f, _g;
  const byStart = /* @__PURE__ */ new Map();
  for (const event of calendarEvents) {
    if (event.kind !== "meeting" || event.source === "granola") continue;
    const at = Date.parse(event.date);
    if (Number.isFinite(at)) byStart.set(at, [...(_a = byStart.get(at)) != null ? _a : [], event]);
  }
  const owner = new Set([...ownerEmails2].map(normalizeEmail));
  const result = { meetings: /* @__PURE__ */ new Map(), attendees: /* @__PURE__ */ new Map(), events: [], stats: { notes: notes.length, calendar: 0, email: 0, unlinked: 0 } };
  for (const note of notes) {
    const start = note.calendarStart ? Date.parse(note.calendarStart) : NaN;
    const title = note.calendarTitle ? normalizeEventTitle(note.calendarTitle) : "";
    const joined = Number.isFinite(start) && title ? ((_b = byStart.get(start)) != null ? _b : []).filter((e) => normalizeEventTitle(e.title) === title) : [];
    const method = joined.length ? "calendar" : "email";
    const candidates = joined.length ? joined.map((e) => {
      var _a2;
      return { email: normalizeEmail(e.email), ...((_a2 = e.name) == null ? void 0 : _a2.trim()) ? { name: e.name.trim() } : {} };
    }) : note.attendeeEmails.map((email) => ({ email }));
    const attendees = /* @__PURE__ */ new Map();
    for (const a of candidates)
      if (!owner.has(a.email) && !NOT_A_PERSON.test(a.email) && !isAutomatedAddress(a.email) && !((_c = attendees.get(a.email)) == null ? void 0 : _c.name))
        attendees.set(a.email, a);
    if (attendees.size) result.attendees.set(note.path, [...attendees.values()]);
    const people = /* @__PURE__ */ new Set();
    for (const { email } of attendees.values()) {
      const person = identity.get(email);
      const primary = person ? normalizeEmail(person.contact.email) : null;
      if (primary && !owner.has(primary)) people.add(primary);
    }
    if (!people.size) {
      result.stats.unlinked++;
      continue;
    }
    result.stats[method]++;
    const date = ((_e = (_d = note.calendarStart) != null ? _d : note.created) != null ? _e : "").slice(0, 10);
    const target = note.path.replace(/\.md$/, "");
    const line = `- ${date} \xB7 [[${target}|${note.title.replace(/[|\]]/g, " ")}]]`;
    for (const primary of people) {
      result.meetings.set(primary, [...(_f = result.meetings.get(primary)) != null ? _f : [], { date, line, path: note.path, title: note.title }]);
      const at = (_g = note.calendarStart) != null ? _g : note.created;
      if (method === "email" && at)
        result.events.push({
          id: `granola:${note.granolaId}`,
          email: primary,
          date: at,
          kind: "meeting",
          title: note.title,
          sourceId: note.granolaId,
          source: "granola"
        });
    }
  }
  return result;
}
var SECTION = /\n## Granola meetings\n[\s\S]*?(?=\n## (?!Granola meetings)|\n---\n|$)/;
function granolaSection(content, lines) {
  const sorted = [...new Set(lines)].sort((a, b) => b.localeCompare(a));
  const section = sorted.length ? `
## Granola meetings

${sorted.join("\n")}
` : "";
  if (SECTION.test(content)) return content.replace(SECTION, section);
  if (!section) return content;
  return (content.endsWith("\n") ? content : content + "\n") + section;
}
var yamlQuoted = (value) => `"${value.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
function withPeopleFrontmatter(content, pageNames, emails = []) {
  if (!content.startsWith("---\n")) return content;
  const end = content.indexOf("\n---", 3);
  if (end < 0) return content;
  const lines = end > 3 ? content.slice(4, end).split("\n") : [];
  const kept = [];
  for (let i = 0; i < lines.length; i++) {
    if (/^people:/.test(lines[i])) {
      while (i + 1 < lines.length && /^(\s+|-\s)/.test(lines[i + 1])) i++;
      continue;
    }
    kept.push(lines[i]);
  }
  const names = [...new Set(pageNames)].sort();
  const addresses = [...new Set(emails.map(normalizeEmail))].sort();
  if (names.length || addresses.length) {
    const block = ["people:", ...names.map((name) => `  - ${yamlQuoted(`[[${name}]]`)}`), ...addresses.map((email) => `  - ${yamlQuoted(email)}`)];
    let at = kept.findIndex((line) => /^attendees:/.test(line));
    if (at >= 0) while (at + 1 < kept.length && /^(\s+|-\s)/.test(kept[at + 1])) at++;
    kept.splice(at >= 0 ? at + 1 : kept.length, 0, ...block);
  }
  const next = `---
${kept.join("\n")}${content.slice(end)}`;
  return kept.length || end > 3 ? next : content;
}
function contactNoteContent(contact) {
  const frontmatter = [
    "---",
    `email: "${contact.email}"`,
    `last_contact: ${contact.lastContact.split("T")[0]}`,
    `first_contact: ${contact.firstContact.split("T")[0]}`,
    `total_exchanges: ${contact.totalExchanges}`,
    `sent: ${contact.sentCount}`,
    `received: ${contact.receivedCount}`,
    "---"
  ].join("\n");
  const body = [
    `# ${contact.name}`,
    "",
    "## Overview",
    `- **Email:** ${contact.email}`,
    `- **Last contact:** ${contact.lastContact.split("T")[0]}`,
    `- **Total exchanges:** ${contact.totalExchanges} (${contact.sentCount} sent, ${contact.receivedCount} received)`,
    "",
    "## Recent Subjects",
    ...contact.subjects.map((s) => `- ${s}`),
    "",
    "## Notes",
    ""
  ].join("\n");
  return `${frontmatter}

${body}`;
}
function pagesToCreate(attendeesByNote, identity, primariesWithPages, existingPaths, folder) {
  var _a, _b, _c, _d, _e;
  const people = /* @__PURE__ */ new Map();
  for (const attendees of attendeesByNote.values())
    for (const a of attendees) {
      const contact = (_a = identity.get(a.email)) == null ? void 0 : _a.contact;
      const primary = contact ? normalizeEmail(contact.email) : a.email;
      if (primariesWithPages.has(primary)) continue;
      const known = people.get(primary);
      people.set(primary, { email: primary, ...contact ? { contact } : {}, name: (_b = known == null ? void 0 : known.name) != null ? _b : a.name });
    }
  const taken = new Set([...existingPaths].map((p) => p.toLowerCase()));
  const dir = folder.replace(/\/+$/, "");
  const plans = [];
  for (const [primary, person] of [...people].sort(([a], [b]) => a.localeCompare(b))) {
    const contactName = (_d = (_c = person.contact) == null ? void 0 : _c.name) == null ? void 0 : _d.trim();
    const known = contactName && !contactName.includes("@") ? contactName : (_e = person.name) == null ? void 0 : _e.trim();
    if (!known || known.includes("@")) continue;
    const name = known;
    const path = `${dir ? `${dir}/` : ""}p- ${name.replace(/[\\/:*?"<>|]/g, "_")}.md`;
    if (taken.has(path.toLowerCase())) continue;
    taken.add(path.toLowerCase());
    const content = person.contact ? contactNoteContent({ ...person.contact, name }) : `---
email: "${primary}"
---

# ${name}

## Overview
- **Email:** ${primary}

## Notes
`;
    plans.push({ primary, path, content });
  }
  return plans.sort((a, b) => a.path.localeCompare(b.path));
}

// src/brief.ts
var DAY2 = 864e5;
var BRIEF_DAYS = 7;
var MAX_STEPS = 3;
function upcomingMeetings(events, ownerEmails2) {
  var _a, _b, _c, _d, _e;
  const meetings = [];
  for (const event of events) {
    const start = (_c = (_a = event.start) == null ? void 0 : _a.dateTime) != null ? _c : (_b = event.start) == null ? void 0 : _b.date;
    if (!event.id || event.status === "cancelled" || !start) continue;
    const attendees = (_d = event.attendees) != null ? _d : [];
    const self = attendees.find((a) => a.self || a.email && ownerEmails2.has(a.email.toLowerCase()));
    if ((self == null ? void 0 : self.responseStatus) === "declined") continue;
    const emails = attendees.flatMap((a) => {
      var _a2;
      const email = (_a2 = a.email) == null ? void 0 : _a2.trim().toLowerCase();
      return email && !a.self && !ownerEmails2.has(email) ? [email] : [];
    });
    const others = [...new Set(emails.filter((email) => !NOT_A_PERSON.test(email)))];
    const sharedInvite = !others.length && emails.some((email) => NOT_A_PERSON.test(email));
    if (!others.length && !sharedInvite) continue;
    meetings.push({ id: event.id, title: ((_e = event.summary) == null ? void 0 : _e.trim()) || "Untitled meeting", start, attendees: others, sharedInvite });
  }
  return meetings.sort((a, b) => Date.parse(a.start) - Date.parse(b.start));
}
function forSomeoneElse(title, ownerName) {
  var _a, _b;
  const named = (_b = (_a = /\(([^()]+)\)\s*$/.exec(title)) == null ? void 0 : _a[1]) == null ? void 0 : _b.trim().toLowerCase();
  if (!named) return false;
  const owner = ownerName.trim().toLowerCase();
  return !owner || named !== owner && named !== owner.split(/\s+/)[0];
}
function findNextSteps(markdown, ownerName) {
  var _a, _b, _c, _d;
  const lines = markdown.split("\n");
  const start = lines.findIndex((line) => /^#{1,6}\s+next steps\s*$/i.test(line));
  if (start < 0) return null;
  const level = ((_b = (_a = /^#+/.exec(lines[start])) == null ? void 0 : _a[0]) != null ? _b : "#").length;
  const steps = [];
  for (const line of lines.slice(start + 1)) {
    const heading = /^(#{1,6})\s/.exec(line);
    if (heading && heading[1].length <= level) break;
    if (heading) continue;
    const item = (_c = /^[-*]\s+(?:\[( |x|X)\]\s+)?(.+)$/.exec(line)) != null ? _c : /^\d+[.)]\s+()(.+)$/.exec(line);
    if (item) {
      steps.push({ title: item[2].replace(/\*\*|__/g, "").trim(), detail: "", done: ((_d = item[1]) == null ? void 0 : _d.toLowerCase()) === "x" });
      continue;
    }
    const last = steps[steps.length - 1];
    if (last && /^\s+\S/.test(line)) last.detail = `${last.detail} ${line.trim()}`.trim();
  }
  return steps.filter((s) => !s.done && s.title && !forSomeoneElse(s.title, ownerName)).slice(0, MAX_STEPS).map(({ title, detail }) => ({ title, detail }));
}
var CADENCE = { weekly: true, biweekly: true, monthly: true, daily: true, recurring: true };
function seriesTitle(title) {
  const words = normalizeEventTitle(title).split(" ").filter(Boolean);
  const kept = [];
  for (let i = 0; i < words.length; i++) {
    if (words[i] === "bi" && words[i + 1] === "weekly") {
      i++;
      continue;
    }
    if (words[i] !== "and" && !CADENCE[words[i]]) kept.push(words[i]);
  }
  return kept.join(" ");
}
async function relatedNextSteps(meeting, notes, read, ownerName) {
  const at = Date.parse(meeting.start);
  const earlier = notes.filter((n) => Date.parse(n.date) < at).sort((a, b) => Date.parse(b.date) - Date.parse(a.date));
  const title = normalizeEventTitle(meeting.title);
  const series = seriesTitle(meeting.title);
  const people = [...new Set(meeting.attendees)].sort().join(",");
  const groups = [
    earlier.filter((n) => n.calendarTitle && normalizeEventTitle(n.calendarTitle) === title),
    // Needs someone: notes nobody is linked to must not match a meeting with no listed attendees.
    people ? earlier.filter((n) => [...new Set(n.attendees)].sort().join(",") === people) : [],
    series ? earlier.filter((n) => n.calendarTitle && seriesTitle(n.calendarTitle) === series) : []
  ];
  for (const group of groups)
    for (const note of group) {
      const text2 = await read(note.path);
      const steps = text2 === null ? null : findNextSteps(text2, ownerName);
      if (steps) return { note, steps };
    }
  return null;
}
var when = (start) => {
  var _a;
  if (start.length <= 10) return `${start} (all day)`;
  const zone = (_a = /(Z|[+-]\d{2}:\d{2})$/.exec(start)) == null ? void 0 : _a[1];
  return `${start.slice(0, 10)} ${start.slice(11, 16)}${zone ? ` (UTC${zone === "Z" ? "" : zone})` : ""}`;
};
var link = (path, label) => `[[${path}|${label.replace(/[|\]]/g, " ")}]]`;
function renderBrief(entries, people, now) {
  const out = [
    "# Pre-meeting brief",
    "",
    `Updated ${now.toISOString().slice(0, 16).replace("T", " ")} UTC by People Data Sync. Rebuilt on every sync; edits here are overwritten.`,
    ""
  ];
  if (!entries.length) out.push(`No meetings with other people in the next ${BRIEF_DAYS} days.`, "");
  for (const { meeting, steps } of entries) {
    out.push(`## ${when(meeting.start)} \xB7 ${meeting.title}`, "");
    if (steps) {
      out.push(`Open next steps, from ${link(steps.path, steps.title)} on ${steps.date}:`, "");
      if (steps.steps.length) for (const step of steps.steps) out.push(`- [ ] ${step.title}${step.detail ? `: ${step.detail.slice(0, 200)}` : ""}`);
      else out.push("No open next steps.");
      out.push("");
      if (meeting.attendees.length || !meeting.sharedInvite) out.push("Attendees:", "");
    }
    if (!meeting.attendees.length && meeting.sharedInvite) out.push("Attendees: from a shared calendar invite");
    for (const email of meeting.attendees) {
      const person = people.get(email);
      if (!(person == null ? void 0 : person.page)) {
        out.push(`- ${email} \xB7 no people page`);
        continue;
      }
      const last = person.lastContact ? ` \xB7 last contact ${person.lastContact.slice(0, 10)} (${Math.max(0, Math.floor((now.getTime() - Date.parse(person.lastContact)) / DAY2))} days ago)` : "";
      out.push(`- ${link(person.page, person.name)}${last}`);
      if (person.nudge) out.push(`  - Nudge: ${person.nudge}`);
    }
    out.push("");
  }
  return out.join("\n");
}

// src/settings-tab.ts
var import_obsidian3 = require("obsidian");
var GmailCrmSettingTab = class extends import_obsidian3.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  getSettingDefinitions() {
    const definitions = [];
    let group = { type: "group", heading: "People Data Sync", items: [] };
    group = { type: "group", heading: "Authentication", items: [] };
    definitions.push(group);
    const isAuthenticated = !!this.plugin.settings.refreshToken;
    group.items.push({ name: "Connection status", desc: isAuthenticated ? "Connected" : "Not connected", render: (setting) => {
      setting.setName("Connection status").setDesc(isAuthenticated ? "Connected" : "Not connected").addButton((btn) => btn.setButtonText(isAuthenticated ? "Reconnect" : "Connect with Google").setCta().onClick(async () => {
        const clientId = this.plugin.getEffectiveClientId();
        const clientSecret = this.plugin.getEffectiveClientSecret();
        if (!clientId || !clientSecret) {
          new import_obsidian3.Notice("Enter your client ID and client secret in the advanced Google sign-in settings.");
          return;
        }
        await this.plugin.startOAuthFlow();
      }));
    } });
    if (isAuthenticated) {
      group.items.push({ name: "Disconnect", render: (setting) => {
        setting.setName("Disconnect").addButton((btn) => btn.setButtonText("Disconnect").setDestructive().onClick(async () => {
          this.plugin.settings.accessToken = "";
          this.plugin.settings.refreshToken = "";
          this.plugin.settings.tokenExpiry = 0;
          await this.plugin.saveSettings();
          new import_obsidian3.Notice("Disconnected");
          this.update();
        }));
      } });
    }
    group.items.push({ name: "Use custom Google credentials", desc: "For advanced users who want to use their own Google Cloud project instead of the shared credentials", render: (setting) => {
      setting.setName("Use custom Google credentials").setDesc("For advanced users who want to use their own Google Cloud project instead of the shared credentials").addToggle((toggle) => toggle.setValue(this.plugin.settings.useCustomOAuth).onChange(async (value) => {
        this.plugin.settings.useCustomOAuth = value;
        await this.plugin.saveSettings();
        this.update();
      }));
    } });
    if (this.plugin.settings.useCustomOAuth) {
      group.items.push({ name: "Client ID", desc: "From your Google Cloud Console API credentials", render: (setting) => {
        setting.setName("Client ID").setDesc("From your Google Cloud Console API credentials").addText((text2) => text2.setPlaceholder("Your client ID").setValue(this.plugin.settings.clientId).onChange(async (value) => {
          this.plugin.settings.clientId = value;
          await this.plugin.saveSettings();
        }));
      } });
      group.items.push({ name: "Client secret", desc: "From your Google Cloud Console API credentials", render: (setting) => {
        setting.setName("Client secret").setDesc("From your Google Cloud Console API credentials").addText((text2) => {
          text2.setPlaceholder("Your client secret").setValue(this.plugin.settings.clientSecret).onChange(async (value) => {
            this.plugin.settings.clientSecret = value;
            await this.plugin.saveSettings();
          });
          text2.inputEl.type = "password";
        });
      } });
    }
    group = { type: "group", heading: "Filtering", items: [] };
    definitions.push(group);
    group.items.push({ name: "Blocked domains", desc: "Domains to skip during sync, separated by commas. Automated senders are also filtered.", render: (setting) => {
      setting.setName("Blocked domains").setDesc("Domains to skip during sync, separated by commas. Automated senders are also filtered.").addTextArea((text2) => text2.setPlaceholder("Enter newsletter domains").setValue(this.plugin.settings.blockedDomains).onChange(async (value) => {
        this.plugin.settings.blockedDomains = value;
        await this.plugin.saveSettings();
      }));
    } });
    group.items.push({ name: "Exclude Gmail categories", desc: "Comma-separated Gmail categories to skip during sync. Options: promotions, social, updates, forums. Leave empty to sync all.", render: (setting) => {
      setting.setName("Exclude Gmail categories").setDesc("Comma-separated Gmail categories to skip during sync. Options: promotions, social, updates, forums. Leave empty to sync all.").addText((text2) => text2.setPlaceholder("Example: promotions, social").setValue(this.plugin.settings.excludeCategories).onChange(async (value) => {
        this.plugin.settings.excludeCategories = value;
        await this.plugin.saveSettings();
      }));
    } });
    group.items.push({ name: "Exclude Gmail labels", desc: "Comma-separated Gmail labels to skip during sync (for example: shop@, service@). These are custom labels in your Gmail.", render: (setting) => {
      setting.setName("Exclude Gmail labels").setDesc("Comma-separated Gmail labels to skip during sync (for example: shop@, service@). These are custom labels in your Gmail.").addText((text2) => text2.setPlaceholder("Example: shop@, service@").setValue(this.plugin.settings.excludeLabels).onChange(async (value) => {
        this.plugin.settings.excludeLabels = value;
        await this.plugin.saveSettings();
      }));
    } });
    group = { type: "group", heading: "Sync", items: [] };
    definitions.push(group);
    group.items.push({ name: "Sync interval", desc: 'How often to re-sync metadata. If a sync is overdue when Obsidian starts, it runs a minute after launch \u2014 so a long interval still happens on a machine that gets restarted. On daily or weekly, raise "max messages to scan" above the volume you receive in that window, or older messages fall outside it and are never scanned.', render: (setting) => {
      setting.setName("Sync interval").setDesc('How often to re-sync metadata. If a sync is overdue when Obsidian starts, it runs a minute after launch \u2014 so a long interval still happens on a machine that gets restarted. On daily or weekly, raise "max messages to scan" above the volume you receive in that window, or older messages fall outside it and are never scanned.').addDropdown((dd) => {
        const choices = [
          [15, "Every 15 minutes"],
          [30, "Every 30 minutes"],
          [60, "Hourly"],
          [240, "Every 4 hours"],
          [480, "Every 8 hours"],
          [1440, "Daily"],
          [10080, "Weekly"]
        ];
        for (const [minutes, label] of choices) {
          dd.addOption(String(minutes), label);
        }
        const current = this.plugin.settings.syncIntervalMinutes;
        if (!choices.some(([minutes]) => minutes === current)) {
          dd.addOption(String(current), `Every ${current} minutes`);
        }
        dd.setValue(String(current));
        dd.onChange(async (value) => {
          this.plugin.settings.syncIntervalMinutes = Number(value);
          await this.plugin.saveSettings();
          this.plugin.startAutoSync();
        });
      });
    } });
    group.items.push({ name: "Max messages to scan", desc: 'Number of recent messages to pull metadata from. "all" pulls your entire mailbox \u2014 slow on first run, but incremental syncs after that only fetch new messages.', render: (setting) => {
      setting.setName("Max messages to scan").setDesc('Number of recent messages to pull metadata from. "all" pulls your entire mailbox \u2014 slow on first run, but incremental syncs after that only fetch new messages.').addDropdown((dd) => {
        for (const n of [100, 250, 500, 1e3, 2e3, 5e3, 1e4, 25e3, 5e4]) {
          dd.addOption(String(n), String(n));
        }
        dd.addOption("0", "All messages");
        dd.setValue(String(this.plugin.settings.maxResults));
        dd.onChange(async (value) => {
          this.plugin.settings.maxResults = parseInt(value);
          await this.plugin.saveSettings();
        });
      });
    } });
    group.items.push({ name: "Sync now", desc: "Incremental sync \u2014 only fetches new messages since last sync", render: (setting) => {
      setting.setName("Sync now").setDesc("Incremental sync \u2014 only fetches new messages since last sync").addButton((btn) => btn.setButtonText("Sync").setCta().onClick(async () => {
        await this.plugin.syncContacts();
      }));
    } });
    group.items.push({ name: "Full re-sync", desc: "Clear local cache and re-fetch all messages from Gmail", render: (setting) => {
      setting.setName("Full re-sync").setDesc("Clear local cache and re-fetch all messages from Gmail").addButton((btn) => btn.setButtonText("Full re-sync").setDestructive().onClick(async () => {
        await this.plugin.fullResync();
      }));
    } });
    group.items.push({ name: "Fetch contact photos", desc: "After each sync, pull profile photos and job titles from Google Contacts. Adds a photo field to people pages and a logo to company pages. Needs a one-time reconnect to grant contacts access.", render: (setting) => {
      setting.setName("Fetch contact photos").setDesc("After each sync, pull profile photos and job titles from Google Contacts. Adds a photo field to people pages and a logo to company pages. Needs a one-time reconnect to grant contacts access.").addToggle((toggle) => toggle.setValue(this.plugin.settings.fetchContactPhotos).onChange(async (value) => {
        this.plugin.settings.fetchContactPhotos = value;
        await this.plugin.saveSettings();
      }));
    } });
    group = { type: "group", heading: "Score push", items: [] };
    definitions.push(group);
    group.items.push({ name: "Endpoint URL", desc: "Server that receives relationship scores. Leave empty to disable uploads.", render: (setting) => {
      setting.setName("Endpoint URL").setDesc("Server that receives relationship scores. Leave empty to disable uploads.").addText((text2) => text2.setValue(this.plugin.settings.scorePushUrl).onChange(async (value) => {
        this.plugin.settings.scorePushUrl = value.trim();
        await this.plugin.saveSettings();
      }));
    } });
    group.items.push({ name: "Your email", desc: "Identity sent with each push, for example: you@example.com.", render: (setting) => {
      setting.setName("Your email").setDesc("Identity sent with each push, for example: you@example.com.").addText((text2) => text2.setValue(this.plugin.settings.scorePushEmail).onChange(async (value) => {
        this.plugin.settings.scorePushEmail = value.trim();
        await this.plugin.saveSettings();
      }));
    } });
    group.items.push({ name: "API key", desc: "Sent as the X-Api-Key header to authenticate the push.", render: (setting) => {
      setting.setName("API key").setDesc("Sent as the X-Api-Key header to authenticate the push.").addText((text2) => {
        text2.inputEl.type = "password";
        text2.setValue(this.plugin.settings.scorePushApiKey).onChange(async (value) => {
          this.plugin.settings.scorePushApiKey = value.trim();
          await this.plugin.saveSettings();
        });
      });
    } });
    group.items.push({ name: "Auto-push after scoring", desc: "Push scores to the endpoint whenever staleness scores update.", render: (setting) => {
      setting.setName("Auto-push after scoring").setDesc("Push scores to the endpoint whenever staleness scores update.").addToggle((toggle) => toggle.setValue(this.plugin.settings.autoPushScores).onChange(async (value) => {
        this.plugin.settings.autoPushScores = value;
        await this.plugin.saveSettings();
      }));
    } });
    group = { type: "group", heading: "People graph web view", items: [] };
    definitions.push(group);
    group.items.push({ name: "Graph URL", desc: "Deployment to push your people graph to and open with the graph command. Empty opens the hosted graph and disables pushing.", render: (setting) => {
      setting.setName("Graph URL").setDesc("Deployment to push your people graph to and open with the graph command. Empty opens the hosted graph and disables pushing.").addText((text2) => text2.setValue(this.plugin.settings.graphPushUrl).onChange(async (value) => {
        this.plugin.settings.graphPushUrl = value.trim();
        await this.plugin.saveSettings();
      }));
    } });
    group.items.push({ name: "Graph push token", desc: "Mint it on the graph page after signing in \u2014 pushes are tied to your account.", render: (setting) => {
      setting.setName("Graph push token").setDesc("Mint it on the graph page after signing in \u2014 pushes are tied to your account.").addText((text2) => {
        text2.inputEl.type = "password";
        text2.setValue(this.plugin.settings.graphPushToken).onChange(async (value) => {
          this.plugin.settings.graphPushToken = value.trim();
          await this.plugin.saveSettings();
        });
      });
    } });
    group.items.push({ name: "Push people graph to web", desc: "Upload your current people and connections to the graph URL above, then refresh the web page.", render: (setting) => {
      setting.setName("Push people graph to web").setDesc("Upload your current people and connections to the graph URL above, then refresh the web page.").addButton((button2) => button2.setButtonText("Push graph").setCta().onClick(async () => {
        button2.setDisabled(true).setButtonText("Pushing\u2026");
        try {
          await this.plugin.pushPeopleGraph();
        } finally {
          button2.setDisabled(false).setButtonText("Push graph");
        }
      }));
    } });
    group = { type: "group", heading: "Contact notes", items: [] };
    definitions.push(group);
    group.items.push({ name: "Create contact notes", desc: "Auto-create a vault note for each contact in a people/ folder", render: (setting) => {
      setting.setName("Create contact notes").setDesc("Auto-create a vault note for each contact in a people/ folder").addToggle((toggle) => toggle.setValue(this.plugin.settings.createContactNotes).onChange(async (value) => {
        this.plugin.settings.createContactNotes = value;
        await this.plugin.saveSettings();
      }));
    } });
    group.items.push({ name: "Contact notes folder", desc: "Vault folder for contact notes", render: (setting) => {
      setting.setName("Contact notes folder").setDesc("Vault folder for contact notes").addText((text2) => text2.setValue(this.plugin.settings.contactNotesFolder).onChange(async (value) => {
        this.plugin.settings.contactNotesFolder = value;
        await this.plugin.saveSettings();
      }));
    } });
    group = { type: "group", heading: "Enrichment", items: [] };
    definitions.push(group);
    group.items.push({ name: "Relationship mapping and AI-powered people enrichment. Scans your people pages and builds a relationship graph." });
    group.items.push({ name: "Your name", desc: "Your name on enriched people pages. Leave blank to refer to you as the vault owner.", render: (setting) => {
      setting.setName("Your name").setDesc("Your name on enriched people pages. Leave blank to refer to you as the vault owner.").addText((text2) => text2.setPlaceholder("Your full name").setValue(this.plugin.settings.vaultOwnerName).onChange(async (value) => {
        this.plugin.settings.vaultOwnerName = value;
        await this.plugin.saveSettings();
      }));
    } });
    group.items.push({ name: "People pages folder", desc: "Vault folder containing your people notes (for example, 'people pages')", render: (setting) => {
      setting.setName("People pages folder").setDesc("Vault folder containing your people notes (for example, 'people pages')").addText((text2) => text2.setValue(this.plugin.settings.peopleFolder).onChange(async (value) => {
        this.plugin.settings.peopleFolder = value;
        await this.plugin.saveSettings();
      }));
    } });
    group.items.push({ name: "Companies folder", desc: "Vault folder for company pages. New companies are auto-created here.", render: (setting) => {
      setting.setName("Companies folder").setDesc("Vault folder for company pages. New companies are auto-created here.").addText((text2) => text2.setValue(this.plugin.settings.companiesFolder).onChange(async (value) => {
        this.plugin.settings.companiesFolder = value;
        await this.plugin.saveSettings();
      }));
    } });
    group.items.push({ name: "Pre-meeting brief note", desc: "Vault path of the brief note. It is rebuilt after each sync; edits there are overwritten.", render: (setting) => {
      setting.setName("Pre-meeting brief note").setDesc("Vault path of the brief note. It is rebuilt after each sync; edits there are overwritten.").addText((text2) => text2.setValue(this.plugin.settings.briefPath).onChange(async (value) => {
        this.plugin.settings.briefPath = value;
        await this.plugin.saveSettings();
      }));
    } });
    group.items.push({ name: "API key", desc: "Required for AI analysis. Relationship mapping works without it.", render: (setting) => {
      setting.setName("API key").setDesc("Required for AI analysis. Relationship mapping works without it.").addText((text2) => {
        text2.setPlaceholder("Your API key").setValue(this.plugin.settings.anthropicApiKey).onChange(async (value) => {
          this.plugin.settings.anthropicApiKey = value;
          await this.plugin.saveSettings();
        });
        text2.inputEl.type = "password";
      });
    } });
    group.items.push({ name: "Model", desc: "Model for analysis", render: (setting) => {
      setting.setName("Model").setDesc("Model for analysis").addDropdown((dd) => {
        dd.addOption("claude-sonnet-4-6", "Sonnet 4.6 (fast)");
        dd.addOption("claude-opus-4-6", "Opus 4.6 (thorough)");
        dd.addOption("claude-haiku-4-5-20251001", "Haiku 4.5 (cheap)");
        dd.setValue(this.plugin.settings.harperModel);
        dd.onChange(async (value) => {
          this.plugin.settings.harperModel = value;
          await this.plugin.saveSettings();
        });
      });
    } });
    group.items.push({ name: "AI enrichment on sync", desc: "Optional AI rewrite after sync. Local relationship mapping runs automatically without AI.", render: (setting) => {
      setting.setName("AI enrichment on sync").setDesc("Optional AI rewrite after sync. Local relationship mapping runs automatically without AI.").addToggle((toggle) => toggle.setValue(this.plugin.settings.enrichOnSync).onChange(async (value) => {
        this.plugin.settings.enrichOnSync = value;
        await this.plugin.saveSettings();
      }));
    } });
    group.items.push({ name: "Enrich all people", desc: "Run relationship mapping and AI enrichment on all people pages", render: (setting) => {
      setting.setName("Enrich all people").setDesc("Run relationship mapping and AI enrichment on all people pages").addButton((btn) => btn.setButtonText("Enrich all").setCta().onClick(async () => {
        await this.plugin.enrichAllPeople();
      }));
    } });
    group.items.push({ name: "Map relationships only", desc: "Build relationship graph without AI analysis (free, instant)", render: (setting) => {
      setting.setName("Map relationships only").setDesc("Build relationship graph without AI analysis (free, instant)").addButton((btn) => btn.setButtonText("Map only").onClick(async () => {
        await this.plugin.enrichAllPeople(true);
      }));
    } });
    group = { type: "group", heading: "Base view", items: [] };
    definitions.push(group);
    group.items.push({ name: "Staleness scoring tracks relationship freshness. The base view gives you a sortable table of all your contacts with status indicators." });
    group.items.push({ name: "Auto-update staleness after sync", desc: "Automatically recompute scores and update people pages after each Gmail sync", render: (setting) => {
      setting.setName("Auto-update staleness after sync").setDesc("Automatically recompute scores and update people pages after each Gmail sync").addToggle((toggle) => toggle.setValue(this.plugin.settings.autoUpdateStaleness).onChange(async (value) => {
        this.plugin.settings.autoUpdateStaleness = value;
        await this.plugin.saveSettings();
      }));
    } });
    group.items.push({ name: "Debug scoring", desc: "Log every contact's score inputs to the console. Useful for tuning; slow and memory-hungry on large vaults.", render: (setting) => {
      setting.setName("Debug scoring").setDesc("Log every contact's score inputs to the console. Useful for tuning; slow and memory-hungry on large vaults.").addToggle((toggle) => toggle.setValue(this.plugin.settings.debugScoring).onChange(async (value) => {
        this.plugin.settings.debugScoring = value;
        await this.plugin.saveSettings();
      }));
    } });
    group.items.push({ name: "Staleness update schedule", desc: "Run staleness updates on a timer (in addition to after-sync). Set to 0 to only update after syncs.", render: (setting) => {
      setting.setName("Staleness update schedule").setDesc("Run staleness updates on a timer (in addition to after-sync). Set to 0 to only update after syncs.").addDropdown((drop) => drop.addOption("0", "Only after sync").addOption("6", "Every 6 hours").addOption("12", "Every 12 hours").addOption("24", "Every day").addOption("48", "Every 2 days").addOption("168", "Every week").setValue(String(this.plugin.settings.stalenessUpdateInterval)).onChange(async (value) => {
        this.plugin.settings.stalenessUpdateInterval = parseInt(value);
        await this.plugin.saveSettings();
        this.plugin.resetStalenessTimer();
      }));
    } });
    group.items.push({ name: "Update staleness scores", desc: "Compute freshness scores and write to frontmatter on all people pages", render: (setting) => {
      setting.setName("Update staleness scores").setDesc("Compute freshness scores and write to frontmatter on all people pages").addButton((btn) => btn.setButtonText("Score all").setCta().onClick(async () => {
        await this.plugin.updateStaleness();
      }));
    } });
    group.items.push({ name: "Create base", desc: "Generate an Obsidian base file with contact table views sorted by staleness", render: (setting) => {
      setting.setName("Create base").setDesc("Generate an Obsidian base file with contact table views sorted by staleness").addButton((btn) => btn.setButtonText("Create base").setCta().onClick(async () => {
        await this.plugin.createBase();
      }));
    } });
    group.items.push({ name: "Create quadrant view", desc: "Generate a 2\xD72 quadrant map showing all contacts grouped by nurture / re-engage / developing / deprioritize", render: (setting) => {
      setting.setName("Create quadrant view").setDesc("Generate a 2\xD72 quadrant map showing all contacts grouped by nurture / re-engage / developing / deprioritize").addButton((btn) => btn.setButtonText("Create quadrants").setCta().onClick(async () => {
        await this.plugin.createQuadrantView();
      }));
    } });
    return definitions;
  }
};

// src/oauth-server.ts
var import_http = __toESM(require("http"));
var PORT = 42813;
var HOST = "127.0.0.1";
function startOAuthCallbackServer(expectedState) {
  return new Promise((resolve, reject) => {
    let settled = false;
    const server = import_http.default.createServer((req, res) => {
      var _a;
      const url = new URL((_a = req.url) != null ? _a : "/", `http://${HOST}:${PORT}`);
      if (url.pathname === "/callback") {
        if (req.method !== "GET" || url.searchParams.get("state") !== expectedState) {
          res.writeHead(400, { "Content-Type": "text/plain" });
          res.end("Invalid authorization state. Return to Obsidian and try again.");
          return;
        }
        const code = url.searchParams.get("code");
        const error = url.searchParams.get("error");
        res.writeHead(200, { "Content-Type": "text/html" });
        if (code) {
          res.end(
            "<html><body><h2>People Data Sync connected!</h2><p>You can close this tab and return to Obsidian.</p></body></html>"
          );
          settled = true;
          server.close();
          resolve(code);
        } else {
          res.end(
            "<html><body><h2>Authorization failed</h2><p>Return to Obsidian and try connecting again.</p></body></html>"
          );
          settled = true;
          server.close();
          reject(new Error(error != null ? error : "OAuth callback error"));
        }
      } else {
        res.writeHead(404);
        res.end();
      }
    });
    let timer;
    server.once("close", () => window.clearTimeout(timer));
    server.once("error", (error) => {
      window.clearTimeout(timer);
      if (!settled) {
        settled = true;
        reject(error);
      }
    });
    server.listen(PORT, HOST);
    timer = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        server.close();
        reject(new Error("OAuth callback timed out"));
      }
    }, 12e4);
  });
}

// src/relationships.ts
var import_obsidian4 = require("obsidian");
function sourceContentForMapping(content) {
  return content.replace(/\n## Relationships\n[\s\S]*?(?=\n## |\s*$)/, "");
}
function buildNameTrie(names) {
  const root = { children: /* @__PURE__ */ new Map() };
  for (const name of names) {
    let node = root;
    for (let position = 0; position < name.length; position++) {
      const char = name[position];
      let next = node.children.get(char);
      if (!next) {
        next = { children: /* @__PURE__ */ new Map() };
        node.children.set(char, next);
      }
      node = next;
    }
    node.name = name;
  }
  return root;
}
function findMentionedNames(content, root) {
  const found = /* @__PURE__ */ new Set();
  for (let start = 0; start < content.length; start++) {
    let node = root.children.get(content[start]);
    let cursor = start + 1;
    while (node) {
      if (node.name !== void 0) found.add(node.name);
      if (cursor >= content.length) break;
      node = node.children.get(content[cursor]);
      cursor++;
    }
  }
  return found;
}
var RelationshipEngine = class {
  constructor(vault, peopleFolder) {
    this.vault = vault;
    this.peopleFolder = peopleFolder;
  }
  async loadPeoplePages() {
    const folder = this.vault.getAbstractFileByPath(
      (0, import_obsidian4.normalizePath)(this.peopleFolder)
    );
    if (!(folder instanceof import_obsidian4.TFolder)) return {};
    const pages = {};
    for (const child of folder.children) {
      if (!(child instanceof import_obsidian4.TFile) || child.extension !== "md") continue;
      if (child.basename === "_Quadrants" || child.basename === "Quadrants") continue;
      const content = await this.vault.read(child);
      const sourceContent = sourceContentForMapping(content);
      const name = child.basename.replace(/^p-\s*/, "");
      const wikiLinks = [];
      const linkRegex = /\[\[p-\s*([^\]|]+?)(?:\|[^\]]*?)?\]\]/g;
      let match;
      while ((match = linkRegex.exec(sourceContent)) !== null) {
        wikiLinks.push(match[1].trim());
      }
      const emailMatch = sourceContent.match(/\*\*Email:\*\*\s*(.+)/);
      const emails = [];
      const addEmail = (value) => {
        const cleaned = value.replace(/[<>]/g, "").replace(/^["']|["']$/g, "").trim().toLowerCase();
        if (cleaned.includes("@") && !emails.includes(cleaned)) emails.push(cleaned);
      };
      if (emailMatch) {
        const raw = emailMatch[1].trim();
        for (const token of raw.split(/[,\s|]+/)) {
          addEmail(token);
        }
      }
      const fmMatch = sourceContent.match(/^---\n([\s\S]*?)\n---/);
      if (fmMatch) {
        for (const field of ["emails", "aliases"]) {
          const yamlList = fmMatch[1].match(new RegExp(`${field}:\\s*\\n((?:\\s+-\\s+\\S+@\\S+\\n?)+)`));
          if (yamlList) {
            for (const line of yamlList[1].split("\n")) {
              addEmail(line.replace(/^\s*-\s*/, ""));
            }
          }
        }
        const yamlEmailScalar = fmMatch[1].match(/^email:\s*(.+?)\s*$/m);
        if (yamlEmailScalar) {
          addEmail(yamlEmailScalar[1]);
        }
      }
      const roleMatch = sourceContent.match(/\*\*Role\/Company:\*\*\s*(.+)/);
      const introMatch = sourceContent.match(
        /(?:introduced by|via|through)\s+(?:\[\[p-\s*)?([A-Z][a-z]+ [A-Z][a-z]+)/i
      );
      const meetings = [];
      const meetingRegex = /###\s+(\d{4}-\d{2}-\d{2})\s*[—–-]\s*(.+)/g;
      while ((match = meetingRegex.exec(sourceContent)) !== null) {
        meetings.push({ date: match[1], title: match[2].trim() });
      }
      const howMatch = sourceContent.match(/\*\*How .+? knows them:\*\*\s*(.+)/);
      const ctxMatch = sourceContent.match(/\*\*Key context:\*\*\s*(.+)/);
      pages[name] = {
        name,
        path: child.path,
        content,
        wikiLinks,
        email: emails.length > 0 ? emails[0] : null,
        emails,
        role: roleMatch ? roleMatch[1].trim() : null,
        introducer: introMatch ? introMatch[1].trim() : null,
        meetings,
        howKnown: howMatch ? howMatch[1].trim() : null,
        keyContext: ctxMatch ? ctxMatch[1].trim() : null,
        gmailStats: null
      };
    }
    return pages;
  }
  buildGraph(pages, contactIndex) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x;
    const graph = {};
    const allNames = new Set(Object.keys(pages));
    for (const name of allNames) {
      graph[name] = [];
    }
    const multiWordNames = Array.from(allNames).filter((n) => n.includes(" "));
    const nameOrder = /* @__PURE__ */ new Map();
    multiWordNames.forEach((name, position) => nameOrder.set(name, position));
    const nameTrie = buildNameTrie(multiWordNames);
    for (const [name, page] of Object.entries(pages)) {
      for (const link2 of page.wikiLinks) {
        if (allNames.has(link2) && link2 !== name) {
          graph[name].push({
            target: link2,
            type: "wiki_link",
            context: "Referenced in notes"
          });
        }
      }
      if (page.introducer) {
        const matched = this.fuzzyMatch(page.introducer, allNames);
        if (matched && matched !== name) {
          graph[name].push({
            target: matched,
            type: "introduced_by",
            context: `Introduced by ${matched}`
          });
          graph[matched].push({
            target: name,
            type: "introduced",
            context: `Introduced ${name}`
          });
        }
      }
      const wikiLinks = new Set(page.wikiLinks);
      const mentioned = findMentionedNames(sourceContentForMapping(page.content), nameTrie);
      const ordered = Array.from(mentioned).sort(
        (a, b) => {
          var _a2, _b2;
          return ((_a2 = nameOrder.get(a)) != null ? _a2 : 0) - ((_b2 = nameOrder.get(b)) != null ? _b2 : 0);
        }
      );
      for (const otherName of ordered) {
        if (otherName === name) continue;
        if (wikiLinks.has(otherName)) continue;
        graph[name].push({
          target: otherName,
          type: "text_mention",
          context: "Mentioned in notes"
        });
      }
    }
    const meetingAttendees = {};
    for (const [name, page] of Object.entries(pages)) {
      for (const m of page.meetings) {
        const key = `${m.date}:${m.title}`;
        if (!meetingAttendees[key]) meetingAttendees[key] = /* @__PURE__ */ new Set();
        meetingAttendees[key].add(name);
      }
    }
    for (const [key, attendees] of Object.entries(meetingAttendees)) {
      if (attendees.size < 2) continue;
      const list = Array.from(attendees);
      const [date, title] = key.split(":", 2);
      for (let i = 0; i < list.length; i++) {
        for (let j = i + 1; j < list.length; j++) {
          graph[list[i]].push({
            target: list[j],
            type: "shared_meeting",
            context: `Both at: ${title} (${date})`
          });
          graph[list[j]].push({
            target: list[i],
            type: "shared_meeting",
            context: `Both at: ${title} (${date})`
          });
        }
      }
    }
    if (contactIndex) {
      const emailToName = {};
      for (const [name, page] of Object.entries(pages)) {
        for (const em of page.emails) {
          emailToName[em] = name;
        }
        if (page.emails.length === 0 && page.email) {
          emailToName[page.email.toLowerCase()] = name;
        }
      }
      const nameToPage = {};
      const lastNameToPage = {};
      for (const name of Object.keys(pages)) {
        const normalized = this.normalizeName(name);
        nameToPage[normalized] = name;
        const parts = normalized.split(/\s+/);
        if (parts.length >= 2) {
          const last = parts[parts.length - 1];
          ((_a = lastNameToPage[last]) != null ? _a : lastNameToPage[last] = []).push(name);
        }
      }
      let matched = 0;
      let attempted = 0;
      const unmatchedSamples = [];
      for (const [email, contact] of Object.entries(contactIndex.contacts)) {
        attempted++;
        let pageName = emailToName[email];
        if (!pageName && contact.name) {
          pageName = nameToPage[this.normalizeName(contact.name)];
        }
        if (!pageName && contact.name) {
          const parts = this.normalizeName(contact.name).split(/\s+/);
          if (parts.length >= 2) {
            const last = parts[parts.length - 1];
            const candidates = lastNameToPage[last];
            if (candidates && candidates.length === 1) {
              pageName = candidates[0];
            }
          }
        }
        if (!pageName) {
          const local = (_b = email.split("@")[0]) == null ? void 0 : _b.replace(/[._-]+/g, " ").trim();
          if (local) {
            const candidate = nameToPage[this.normalizeName(local)];
            if (candidate) pageName = candidate;
          }
        }
        if (!pageName || !pages[pageName]) {
          if (unmatchedSamples.length < 5) {
            unmatchedSamples.push(`${contact.name || "(no name)"} <${email}>`);
          }
          continue;
        }
        matched++;
        const profileEmail = this.contactEmail(email, contact);
        const preferredProfileSource = this.isPreferredProfileContact(pages[pageName], email, contact);
        if (!pages[pageName].emails.includes(profileEmail)) {
          pages[pageName].emails.push(profileEmail);
        }
        if (!pages[pageName].email || preferredProfileSource) {
          pages[pageName].email = profileEmail;
        }
        const existing = pages[pageName].gmailStats;
        if (existing) {
          existing.totalExchanges += contact.totalExchanges;
          existing.sentCount += contact.sentCount;
          existing.receivedCount += contact.receivedCount;
          if (contact.lastContact > existing.lastContact) {
            existing.lastContact = contact.lastContact;
            if (contact.lastSubject) existing.lastSubject = contact.lastSubject;
          }
          if (contact.firstContact && (!existing.firstContact || contact.firstContact < existing.firstContact)) {
            existing.firstContact = contact.firstContact;
          }
          for (const s of (_c = contact.subjects) != null ? _c : []) {
            if (existing.subjects.length < 10 && !existing.subjects.includes(s)) {
              existing.subjects.push(s);
            }
          }
          existing.threadCount = ((_d = existing.threadCount) != null ? _d : 0) + ((_e = contact.threadCount) != null ? _e : 0);
          existing.maxThreadDepth = Math.max((_f = existing.maxThreadDepth) != null ? _f : 0, (_g = contact.maxThreadDepth) != null ? _g : 0);
          existing.backAndForthThreads = ((_h = existing.backAndForthThreads) != null ? _h : 0) + ((_i = contact.backAndForthThreads) != null ? _i : 0);
          existing.rsvpOnlyThreads = ((_j = existing.rsvpOnlyThreads) != null ? _j : 0) + ((_k = contact.rsvpOnlyThreads) != null ? _k : 0);
          if (contact.lastThreadDepth !== void 0) {
            existing.lastThreadDepth = Math.max((_l = existing.lastThreadDepth) != null ? _l : 0, contact.lastThreadDepth);
          }
          existing.calendarMeetings = ((_m = existing.calendarMeetings) != null ? _m : 0) + ((_n = contact.calendarMeetings) != null ? _n : 0);
          existing.calendarAccepted = ((_o = existing.calendarAccepted) != null ? _o : 0) + ((_p = contact.calendarAccepted) != null ? _p : 0);
          existing.calendarOrganizedByThem = ((_q = existing.calendarOrganizedByThem) != null ? _q : 0) + ((_r = contact.calendarOrganizedByThem) != null ? _r : 0);
          existing.calendarMeetingsLast90d = ((_s = existing.calendarMeetingsLast90d) != null ? _s : 0) + ((_t = contact.calendarMeetingsLast90d) != null ? _t : 0);
          if (contact.calendarLastMeeting && (!existing.calendarLastMeeting || contact.calendarLastMeeting > existing.calendarLastMeeting)) {
            existing.calendarLastMeeting = contact.calendarLastMeeting;
          }
          if (!existing.photoUrl && contact.photoUrl) {
            existing.photoUrl = contact.photoUrl;
          }
          if (preferredProfileSource && !existing.profileSourcePreferred) {
            existing.domain = (_u = contact.domain) != null ? _u : existing.domain;
            existing.profileEmail = profileEmail;
            existing.profileSourcePreferred = true;
          } else if (!existing.domain && contact.domain) {
            existing.domain = contact.domain;
            existing.profileEmail = profileEmail;
          }
        } else {
          pages[pageName].gmailStats = {
            totalExchanges: contact.totalExchanges,
            sentCount: contact.sentCount,
            receivedCount: contact.receivedCount,
            lastContact: contact.lastContact,
            firstContact: contact.firstContact,
            subjects: (_v = contact.subjects) != null ? _v : [],
            lastSubject: (_w = contact.lastSubject) != null ? _w : "",
            domain: (_x = contact.domain) != null ? _x : "",
            photoUrl: contact.photoUrl,
            threadCount: contact.threadCount,
            maxThreadDepth: contact.maxThreadDepth,
            backAndForthThreads: contact.backAndForthThreads,
            rsvpOnlyThreads: contact.rsvpOnlyThreads,
            lastThreadDepth: contact.lastThreadDepth,
            profileEmail,
            profileSourcePreferred: preferredProfileSource,
            calendarMeetings: contact.calendarMeetings,
            calendarAccepted: contact.calendarAccepted,
            calendarLastMeeting: contact.calendarLastMeeting,
            calendarOrganizedByThem: contact.calendarOrganizedByThem,
            calendarMeetingsLast90d: contact.calendarMeetingsLast90d,
            openCount: contact.openCount,
            lastOpenAt: contact.lastOpenAt,
            openEngagement: contact.openEngagement
          };
        }
      }
      console.debug(`[People Data Sync] Page-to-contact match: ${matched}/${attempted}`, {
        totalPages: Object.keys(pages).length,
        unmatchedSample: unmatchedSamples
      });
    }
    for (const name of Object.keys(graph)) {
      const seen = /* @__PURE__ */ new Set();
      graph[name] = graph[name].filter((edge) => {
        const key = `${edge.target}:${edge.type}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }
    return graph;
  }
  contactEmail(key, contact) {
    return (contact.email || key).trim().toLowerCase();
  }
  isPreferredProfileContact(page, key, contact) {
    var _a, _b;
    const email = this.contactEmail(key, contact);
    const pageEmail = (_a = page.email) == null ? void 0 : _a.trim().toLowerCase();
    if (pageEmail && email === pageEmail) return true;
    const canonicalEmail = (_b = contact.canonicalId) == null ? void 0 : _b.trim().toLowerCase().replace(/^local:/, "");
    return !!canonicalEmail && email === canonicalEmail;
  }
  /**
   * Normalize a name for fuzzy matching: lowercased, common nicknames mapped,
   * so "Jonathan Chin" and "Jon Chin" produce the same key.
   */
  normalizeName(name) {
    var _a;
    const NICKNAMES = {
      jon: "jonathan",
      john: "jonathan",
      johnny: "jonathan",
      mike: "michael",
      mikey: "michael",
      rob: "robert",
      bob: "robert",
      bobby: "robert",
      will: "william",
      bill: "william",
      billy: "william",
      dan: "daniel",
      danny: "daniel",
      dave: "david",
      chris: "christopher",
      matt: "matthew",
      tom: "thomas",
      tommy: "thomas",
      jim: "james",
      jimmy: "james",
      jamie: "james",
      joe: "joseph",
      joey: "joseph",
      ben: "benjamin",
      benny: "benjamin",
      sam: "samuel",
      sammy: "samuel",
      alex: "alexander",
      nick: "nicholas",
      rick: "richard",
      dick: "richard",
      rich: "richard",
      steve: "steven",
      stephen: "steven",
      ed: "edward",
      eddie: "edward",
      tony: "anthony",
      charlie: "charles",
      chuck: "charles",
      pat: "patrick",
      greg: "gregory",
      jeff: "jeffrey",
      kate: "katherine",
      kathy: "katherine",
      kat: "katherine",
      liz: "elizabeth",
      beth: "elizabeth",
      betty: "elizabeth",
      jen: "jennifer",
      jenny: "jennifer",
      meg: "margaret",
      maggie: "margaret",
      peggy: "margaret",
      sue: "susan",
      susie: "susan"
    };
    const parts = name.toLowerCase().trim().split(/\s+/);
    if (parts.length > 0) {
      parts[0] = (_a = NICKNAMES[parts[0]]) != null ? _a : parts[0];
    }
    return parts.join(" ");
  }
  fuzzyMatch(query, candidates) {
    const q = query.toLowerCase();
    for (const c of candidates) {
      if (c.toLowerCase() === q) return c;
    }
    for (const c of candidates) {
      if (q.includes(c.toLowerCase()) || c.toLowerCase().includes(q)) return c;
    }
    const qParts = q.split(/\s+/);
    if (qParts.length >= 2) {
      for (const c of candidates) {
        const cParts = c.toLowerCase().split(/\s+/);
        if (cParts.length >= 2 && cParts[cParts.length - 1] === qParts[qParts.length - 1]) {
          return c;
        }
      }
    }
    return null;
  }
};

// src/harper-skill.ts
var import_obsidian5 = require("obsidian");
var ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";
var HarperSkill = class {
  constructor(apiKey, model, ownerName) {
    this.apiKey = apiKey;
    this.model = model;
    this.ownerName = ownerName;
  }
  async rewritePersonPage(name, page, relationships, allPages) {
    var _a, _b, _c;
    const relLines = relationships.map(
      (r) => `- [[p- ${r.target}]] (${r.type.replace(/_/g, " ")}): ${r.context}`
    );
    const relText = relLines.length > 0 ? relLines.join("\n") : "No mapped relationships yet.";
    const seen = /* @__PURE__ */ new Set();
    const connected = [];
    for (const r of relationships.slice(0, 15)) {
      if (seen.has(r.target) || !allPages[r.target]) continue;
      seen.add(r.target);
      const p = allPages[r.target];
      connected.push(
        `**${r.target}** \u2014 ${(_a = p.role) != null ? _a : "Unknown role"}. ${(_b = p.howKnown) != null ? _b : ""} ${(_c = p.keyContext) != null ? _c : ""}`
      );
    }
    const connectedText = connected.length > 0 ? connected.join("\n") : "None";
    let gmailText = "No Gmail data linked.";
    if (page.gmailStats) {
      const g = page.gmailStats;
      gmailText = [
        `Total emails: ${g.totalExchanges} (sent: ${g.sentCount}, received: ${g.receivedCount})`,
        `Last contact: ${g.lastContact.split("T")[0]}`,
        `Recent subjects: ${g.subjects.slice(0, 5).join(", ")}`
      ].join("\n");
    }
    const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
    const owner = this.ownerName.trim() || "the vault owner";
    const ownerPossessive = this.ownerName.trim() ? `${this.ownerName.trim()}'s` : "the vault owner's";
    const ownerPossessiveUpper = ownerPossessive.toUpperCase();
    const prompt = `You are Harper Skill \u2014 an AI relationship intelligence analyst. You are rewriting a people page in ${ownerPossessive} Obsidian vault.

Your job: take ALL the existing information about this person and produce a comprehensive, well-structured people page. Preserve every fact, meeting, action item, and detail from the original \u2014 lose nothing. Then enrich it with relationship mapping, strategic analysis, and suggested actions.

## Person: ${name}

## EXISTING PAGE CONTENT (preserve all facts, meetings, action items):
${page.content}

## MAPPED RELATIONSHIPS (from graph analysis):
${relText}

## CONNECTED PEOPLE IN ${ownerPossessiveUpper} NETWORK:
${connectedText}

## GMAIL COMMUNICATION STATS:
${gmailText}

---

Rewrite the full people page in this exact structure. Use Obsidian wiki links like [[p- Name]] when referencing other people. Preserve ALL meeting history entries verbatim \u2014 do not summarize or remove any meetings. Keep all action items, decisions, and details from the original.

Output the complete page in markdown (no code fences). Start with the h1 heading. Use this structure:

# ${name}

## Overview
- **Role/Company:** ...
- **Email:** ...
- **Connection:** how they connect to ${ownerPossessive} network
- **How ${owner} knows them:** ...
- **Key context:** ...

## Background
A 2-3 sentence bio synthesized from all available information.

## Relationship Map
For each key connection in ${ownerPossessive} network:
- [[p- Name]] \u2014 connection type, strength signal, thematic link

## Key Themes & Interests
3-5 bullets on what this person cares about.

## Strategic Context
1-2 sentences on why this person matters \u2014 opportunities, leverage, or risks.

## Communication Pattern
Email frequency, engagement level, responsiveness. Use Gmail stats if available.

## Meeting History
COPY ALL EXISTING MEETING ENTRIES EXACTLY AS THEY APPEAR. Do not summarize, merge, or remove any meeting. Each meeting should keep its original ### heading, summary, key topics, decisions, and action items.

## Suggested Actions
1-3 specific, concrete next steps for ${owner}.

---
*Harper Skill enriched: ${today}*`;
    const resp = await (0, import_obsidian5.requestUrl)({
      url: ANTHROPIC_API_URL,
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 8e3,
        messages: [{ role: "user", content: prompt }]
      })
    });
    const data = resp.json;
    return data.content[0].text;
  }
};

// src/staleness.ts
var scoringDebugEnabled = false;
function setScoringDebug(enabled) {
  scoringDebugEnabled = enabled;
}
function logScoring(name, details) {
  console.debug(`[People Data Sync] Scoring: ${name}`, details);
}
function computeStaleness(page, relationships) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i;
  const gmail = page.gmailStats;
  const now = Date.now();
  let daysSinceContact = null;
  let totalExchanges = 0;
  if (gmail) {
    const lastDate = new Date(gmail.lastContact).getTime();
    daysSinceContact = Math.floor((now - lastDate) / 864e5);
    totalExchanges = gmail.totalExchanges;
  } else {
    const meetingDates = page.meetings.map((m) => new Date(m.date).getTime()).filter((t) => !isNaN(t));
    if (meetingDates.length > 0) {
      const latest = Math.max(...meetingDates);
      daysSinceContact = Math.floor((now - latest) / 864e5);
    }
  }
  const relationshipStrength = computeStrength(totalExchanges, relationships.length);
  const relationshipRecency = computeRecency(daysSinceContact);
  const relationshipDepth = computeDepth(gmail, totalExchanges, relationships.length);
  let score;
  if (daysSinceContact === null) {
    score = 0;
  } else if (daysSinceContact <= 7) {
    score = 100;
  } else if (daysSinceContact <= 30) {
    score = 90 - (daysSinceContact - 7) * (20 / 23);
  } else if (daysSinceContact <= 90) {
    score = 70 - (daysSinceContact - 30) * (30 / 60);
  } else if (daysSinceContact <= 180) {
    score = 40 - (daysSinceContact - 90) * (25 / 90);
  } else {
    score = Math.max(0, 15 - (daysSinceContact - 180) * (15 / 180));
  }
  if (totalExchanges > 50) score = Math.min(100, score + 10);
  else if (totalExchanges > 20) score = Math.min(100, score + 5);
  if (relationships.length > 5) score = Math.min(100, score + 5);
  score = Math.round(score);
  const label = scoreToLabel(score);
  let nudge = null;
  if (label === "stale" || label === "dormant") {
    if (relationshipStrength === "strong" || relationshipStrength === "moderate") {
      nudge = generateNudge(page, daysSinceContact, totalExchanges);
    } else if (label === "dormant") {
      nudge = "No recent contact \u2014 consider if re-engagement is worthwhile";
    }
  } else if (label === "cooling" && relationshipStrength === "strong") {
    nudge = generateNudge(page, daysSinceContact, totalExchanges);
  }
  const strengthScore = computeStrengthScore(gmail, totalExchanges, relationships.length);
  const momentumScore = computeMomentumScore(gmail, daysSinceContact);
  const quadrant = assignQuadrant(strengthScore, momentumScore, gmail);
  const combinedScore = Math.round((strengthScore + momentumScore) / 2);
  if (scoringDebugEnabled) logScoring(page.name, {
    // Raw inputs
    totalExchanges,
    sent: (_a = gmail == null ? void 0 : gmail.sentCount) != null ? _a : 0,
    received: (_b = gmail == null ? void 0 : gmail.receivedCount) != null ? _b : 0,
    daysSinceContact,
    edgeCount: relationships.length,
    // Metadata signals
    threadCount: (_c = gmail == null ? void 0 : gmail.threadCount) != null ? _c : 0,
    backAndForthThreads: (_d = gmail == null ? void 0 : gmail.backAndForthThreads) != null ? _d : 0,
    maxThreadDepth: (_e = gmail == null ? void 0 : gmail.maxThreadDepth) != null ? _e : 0,
    lastThreadDepth: (_f = gmail == null ? void 0 : gmail.lastThreadDepth) != null ? _f : 0,
    rsvpOnlyThreads: (_g = gmail == null ? void 0 : gmail.rsvpOnlyThreads) != null ? _g : 0,
    firstContact: (_h = gmail == null ? void 0 : gmail.firstContact) != null ? _h : "n/a",
    lastContact: (_i = gmail == null ? void 0 : gmail.lastContact) != null ? _i : "n/a",
    // Computed scores
    staleness: score,
    label,
    depth: relationshipDepth,
    recency: relationshipRecency,
    strengthScore,
    momentumScore,
    combinedScore,
    quadrant
  });
  return {
    score,
    label,
    daysSinceContact,
    relationshipStrength,
    relationshipDepth,
    relationshipRecency,
    nudge,
    strengthScore,
    momentumScore,
    combinedScore,
    quadrant
  };
}
function computeRecency(daysSinceContact) {
  if (daysSinceContact === null) return 1;
  if (daysSinceContact <= 2) return 10;
  if (daysSinceContact <= 7) return 9;
  if (daysSinceContact <= 14) return 8;
  if (daysSinceContact <= 21) return 7;
  if (daysSinceContact <= 30) return 6;
  if (daysSinceContact <= 60) return 5;
  if (daysSinceContact <= 90) return 4;
  if (daysSinceContact <= 120) return 3;
  if (daysSinceContact <= 180) return 2;
  return 1;
}
function computeDepth(gmail, totalExchanges, edgeCount) {
  var _a, _b, _c, _d;
  if (!gmail) {
    if (edgeCount >= 5) return 3;
    if (edgeCount >= 2) return 2;
    return 1;
  }
  const backAndForth = (_a = gmail.backAndForthThreads) != null ? _a : 0;
  const maxThread = (_b = gmail.maxThreadDepth) != null ? _b : 0;
  const rsvpOnly = (_c = gmail.rsvpOnlyThreads) != null ? _c : 0;
  const threadCount = (_d = gmail.threadCount) != null ? _d : 0;
  if (threadCount === 0 && totalExchanges > 0) {
    if (totalExchanges >= 20) return 4;
    if (totalExchanges >= 8) return 3;
    if (totalExchanges >= 3) return 2;
    return 1;
  }
  if (backAndForth >= 3 && totalExchanges >= 20 && maxThread >= 5) return 5;
  if (backAndForth >= 1 && totalExchanges >= 8) return 4;
  if (totalExchanges >= 8 && maxThread >= 3) return 3;
  if (totalExchanges >= 3) {
    if (rsvpOnly > 0 && rsvpOnly >= threadCount / 2) return 1;
    return 2;
  }
  return 1;
}
function computeStrength(totalExchanges, edgeCount) {
  if (totalExchanges === 0 && edgeCount === 0) return "unknown";
  if (totalExchanges === 0) {
    if (edgeCount >= 5) return "moderate";
    if (edgeCount >= 2) return "weak";
    return "unknown";
  }
  if (totalExchanges >= 20) return "strong";
  if (totalExchanges >= 8) return "moderate";
  return "weak";
}
function scoreToLabel(score) {
  if (score >= 70) return "active";
  if (score >= 50) return "warm";
  if (score >= 30) return "cooling";
  if (score >= 10) return "stale";
  return "dormant";
}
function computeStrengthScore(gmail, totalExchanges, edgeCount) {
  var _a, _b, _c, _d;
  if (!gmail && totalExchanges === 0) return 0;
  const volumeScore = Math.min(25, Math.log2(totalExchanges + 1) * 4);
  let depthScore = 0;
  if (gmail) {
    const baf = (_a = gmail.backAndForthThreads) != null ? _a : 0;
    const maxThread = (_b = gmail.maxThreadDepth) != null ? _b : 0;
    depthScore = Math.min(20, baf * 5) + Math.min(10, maxThread * 2);
  } else {
    depthScore = Math.min(10, edgeCount * 2);
  }
  let initiationScore = 5;
  if (gmail && totalExchanges > 0) {
    const ratio = Math.min(gmail.sentCount, gmail.receivedCount) / Math.max(gmail.sentCount, gmail.receivedCount, 1);
    initiationScore = 5 + ratio * 20;
  }
  let spanScore = 0;
  if (gmail && gmail.firstContact) {
    const first = new Date(gmail.firstContact).getTime();
    const last = new Date(gmail.lastContact).getTime();
    const spanDays = Math.max(0, (last - first) / 864e5);
    spanScore = Math.min(15, spanDays / 365 * 7.5);
  }
  let calScore = 0;
  if (gmail) {
    const meetings90d = (_c = gmail.calendarMeetingsLast90d) != null ? _c : 0;
    const acceptedTotal = (_d = gmail.calendarAccepted) != null ? _d : 0;
    if (meetings90d >= 5) calScore = 20;
    else if (meetings90d >= 3) calScore = 16;
    else if (meetings90d >= 1) calScore = 12;
    else if (acceptedTotal >= 3) calScore = 8;
    else if (acceptedTotal >= 1) calScore = 4;
  }
  return Math.round(Math.min(100, volumeScore + depthScore + initiationScore + spanScore + calScore));
}
function computeMomentumScore(gmail, daysSinceContact) {
  var _a, _b;
  if (daysSinceContact === null) return 0;
  const lambda = 0.02;
  const decayScore = Math.exp(-lambda * daysSinceContact) * 80;
  let trendScore = 0;
  if (gmail) {
    const lastDepth = (_a = gmail.lastThreadDepth) != null ? _a : 0;
    trendScore += Math.min(10, lastDepth * 2);
    const baf = (_b = gmail.backAndForthThreads) != null ? _b : 0;
    trendScore += Math.min(10, baf * 2);
  }
  return Math.round(Math.min(100, decayScore + trendScore));
}
function assignQuadrant(strengthScore, momentumScore, gmail) {
  var _a, _b, _c;
  const strongThreshold = 40;
  const activeThreshold = 30;
  let isStrong = strengthScore >= strongThreshold;
  const isActive = momentumScore >= activeThreshold;
  if (!isStrong && gmail) {
    const baf = (_a = gmail.backAndForthThreads) != null ? _a : 0;
    const sent = (_b = gmail.sentCount) != null ? _b : 0;
    if (baf >= 1 && sent >= 2) {
      isStrong = true;
    }
  }
  if (!isStrong && gmail) {
    const calAccepted = (_c = gmail.calendarAccepted) != null ? _c : 0;
    if (calAccepted >= 2) {
      isStrong = true;
    }
  }
  if (isStrong && isActive) return "nurture";
  if (isStrong && !isActive) return "re-engage";
  if (!isStrong && isActive) return "developing";
  return "deprioritize";
}
function generateNudge(page, days, exchanges) {
  const parts = [];
  if (days !== null) {
    if (days > 180) parts.push(`No contact in ${Math.floor(days / 30)} months`);
    else parts.push(`Last contact ${days} days ago`);
  }
  if (exchanges > 20) {
    parts.push(`previously active (${exchanges} emails)`);
  }
  if (page.keyContext) {
    parts.push(`context: ${page.keyContext}`);
  } else if (page.role) {
    parts.push(`role: ${page.role}`);
  }
  return parts.join(" \u2014 ") || "Consider re-engaging";
}

// src/score-push.ts
var import_obsidian6 = require("obsidian");
async function pushScores(config, scored) {
  const contacts = scored.filter(({ page }) => page.email || page.emails.length > 0).map(({ page, staleness }) => {
    var _a, _b, _c;
    return {
      email: (_a = page.email) != null ? _a : page.emails[0],
      emails: page.emails,
      name: page.name,
      strengthScore: staleness.strengthScore,
      momentumScore: staleness.momentumScore,
      combinedScore: staleness.combinedScore,
      quadrant: staleness.quadrant,
      lastContact: (_c = (_b = page.gmailStats) == null ? void 0 : _b.lastContact) != null ? _c : null
    };
  });
  const res = await (0, import_obsidian6.requestUrl)({
    url: `${config.url.replace(/\/$/, "")}/api/scores/push`,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Api-Key": config.apiKey
    },
    body: JSON.stringify({
      partner: config.ownerEmail,
      pushedAt: (/* @__PURE__ */ new Date()).toISOString(),
      contacts
    }),
    throw: false
  });
  if (res.status < 200 || res.status >= 300) {
    throw new Error(`Score push failed (${res.status}): ${res.text}`);
  }
  return contacts.length;
}

// shared/measured-contact.ts
function measuredContact(value, now = Date.now()) {
  if (!value || typeof value !== "object") return null;
  const v = value;
  if (v.version !== 1) return null;
  const count = (n) => Number.isSafeInteger(n) && Number(n) >= 0 && Number(n) <= 1e7;
  if (!count(v.sent) || !count(v.received) || !count(v.meetings)) return null;
  const date = (d) => typeof d === "string" && Number.isFinite(Date.parse(d)) && Date.parse(d) > 0 && Date.parse(d) <= now;
  if (v.sent + v.received > 0 && !date(v.lastEmail) || v.meetings > 0 && !date(v.lastMeeting)) return null;
  if (!v.sent && !v.received && !v.meetings) return null;
  return { version: 1, sent: v.sent, received: v.received, lastEmail: v.sent + v.received ? new Date(v.lastEmail).toISOString() : null, meetings: v.meetings, lastMeeting: v.meetings ? new Date(v.lastMeeting).toISOString() : null };
}

// src/graph-push.ts
var import_obsidian7 = require("obsidian");

// shared/relevance-contract.ts
var MAX_PUSH_THEMES = 200;
var MAX_PUSH_THEME_SIGNALS = 5e3;

// src/graph-push.ts
var MAX_EDGE_CONTEXTS = 5;
var MAX_CONTEXT_CHARS = 120;
var MAX_NODES = 1e4;
var BYTE_BUDGET = 16e5;
var MIN_NODES = 200;
async function buildGraphPayload(contacts, edges, salt, themeInputs = [], workspaces = []) {
  var _a, _b, _c;
  const byEmail = /* @__PURE__ */ new Map();
  for (const c of contacts) {
    const email = c.email.toLowerCase();
    if (!byEmail.has(email)) byEmail.set(email, c);
  }
  const merged = /* @__PURE__ */ new Map();
  for (const e of edges) {
    const s = e.sourceEmail.toLowerCase();
    const t = e.targetEmail.toLowerCase();
    if (s === t || !byEmail.has(s) || !byEmail.has(t)) continue;
    const [a, b] = s < t ? [s, t] : [t, s];
    const key = `${a}|${b}`;
    let entry = merged.get(key);
    if (!entry) {
      entry = { a, b, weight: 0, typeSet: /* @__PURE__ */ new Set(), contextSet: /* @__PURE__ */ new Set() };
      merged.set(key, entry);
    }
    entry.weight += 1;
    entry.typeSet.add(e.type);
    if (e.context) entry.contextSet.add(e.context.slice(0, MAX_CONTEXT_CHARS));
  }
  const wdeg = /* @__PURE__ */ new Map();
  for (const m of merged.values()) {
    wdeg.set(m.a, ((_a = wdeg.get(m.a)) != null ? _a : 0) + m.weight);
    wdeg.set(m.b, ((_b = wdeg.get(m.b)) != null ? _b : 0) + m.weight);
  }
  const byConnectivity = [...byEmail.keys()].sort((x, y) => {
    var _a2, _b2;
    return ((_a2 = wdeg.get(y)) != null ? _a2 : 0) - ((_b2 = wdeg.get(x)) != null ? _b2 : 0);
  });
  const idByEmail = /* @__PURE__ */ new Map();
  async function idFor(email) {
    let id = idByEmail.get(email);
    if (!id) {
      id = await opaqueId(salt, email);
      idByEmail.set(email, id);
    }
    return id;
  }
  let cap = MAX_NODES;
  let themeCandidatesPerPerson = MAX_THEME_CANDIDATES_PER_PERSON;
  let ctxPerEdge = MAX_EDGE_CONTEXTS;
  for (; ; ) {
    const boundedThemes = limitThemesByPerson(themeInputs, byEmail, themeCandidatesPerPerson);
    const kept = byConnectivity.slice(0, cap);
    const keptSet = new Set(kept);
    const nodes = [];
    for (const email of kept) {
      const c = byEmail.get(email);
      nodes.push({
        id: await idFor(email),
        ...measuredContact(c.measuredContact) ? { measuredContact: measuredContact(c.measuredContact) } : {},
        ...workspaces.length ? { workspaceIdentities: Object.fromEntries(await Promise.all(workspaces.map(async (w) => [w.id, await workspaceIdentity(w.key, email)]))) } : {},
        name: c.name,
        role: (_c = c.role) == null ? void 0 : _c.slice(0, 200),
        photoUrl: safeGraphPhoto(c.photoUrl),
        company: c.company,
        quadrant: c.staleness.quadrant,
        combined: c.staleness.combinedScore,
        strength: c.staleness.strengthScore,
        momentum: c.staleness.momentumScore,
        label: c.staleness.label,
        lastContact: c.lastContact
      });
    }
    const edgesOut = [];
    for (const m of merged.values()) {
      if (!keptSet.has(m.a) || !keptSet.has(m.b)) continue;
      edgesOut.push({
        source: await idFor(m.a),
        target: await idFor(m.b),
        weight: m.weight,
        types: [...m.typeSet].sort(),
        contexts: [...m.contextSet].slice(0, ctxPerEdge)
      });
    }
    const pushedAt = (/* @__PURE__ */ new Date()).toISOString();
    const { themes, themeSignals } = await graphThemesFor(keptSet, boundedThemes, idFor, salt, pushedAt);
    const payload = {
      coverage: { totalContacts: byEmail.size, publishedContacts: nodes.length, excludedContacts: byEmail.size - nodes.length },
      pushedAt,
      nodes,
      edges: edgesOut,
      relevanceVersion: 1,
      themes,
      themeSignals
    };
    if (JSON.stringify(payload).length <= BYTE_BUDGET || cap <= MIN_NODES) return payload;
    if (themeCandidatesPerPerson > 1 && [...boundedThemes.values()].some((inputs) => inputs.length > 1)) {
      themeCandidatesPerPerson = Math.max(1, Math.floor(themeCandidatesPerPerson * 0.7));
      continue;
    }
    cap = Math.max(MIN_NODES, Math.floor(cap * 0.7));
    ctxPerEdge = 3;
  }
}
var MAX_THEME_CANDIDATES_PER_PERSON = 12;
function limitThemesByPerson(inputs, contacts, limit) {
  var _a;
  const byPerson = /* @__PURE__ */ new Map();
  for (const input of inputs) {
    const email = input.personEmail.trim().toLocaleLowerCase();
    if (!contacts.has(email) || !validThemeInput(input)) continue;
    const current = (_a = byPerson.get(email)) != null ? _a : [];
    if (current.length < limit) current.push(input);
    byPerson.set(email, current);
  }
  return byPerson;
}
async function graphThemesFor(kept, byPerson, idFor, salt, ingestedAt) {
  const themeByKey = /* @__PURE__ */ new Map();
  const themeSignals = [];
  for (const [email, inputs] of byPerson) {
    if (!kept.has(email)) continue;
    const personId = await idFor(email);
    for (const input of inputs) {
      if (themeSignals.length >= MAX_PUSH_THEME_SIGNALS) break;
      const canonicalName = compact(input.canonicalName, 80);
      const key = canonicalName.toLocaleLowerCase();
      let theme = themeByKey.get(key);
      if (!theme) {
        if (themeByKey.size >= MAX_PUSH_THEMES) continue;
        theme = {
          id: `theme-${(await opaqueId(salt, `theme:${key}`)).slice(0, 16)}`,
          canonicalName,
          aliases: uniqueCompact(input.aliases, 20, 80),
          description: `Local theme: ${canonicalName}`,
          status: "active"
        };
        themeByKey.set(key, theme);
      } else {
        theme.aliases = uniqueCompact([...theme.aliases, ...input.aliases], 20, 80);
      }
      themeSignals.push({
        id: `signal-${(await opaqueId(salt, `theme-signal:${email}:${theme.id}:${input.sourceType}:${input.observedAt}:${input.contentHash}`)).slice(0, 16)}`,
        personId,
        themeId: theme.id,
        sourceType: input.sourceType,
        visibility: input.visibility,
        observedAt: new Date(input.observedAt).toISOString(),
        ingestedAt,
        confidence: Math.max(0, Math.min(1, input.confidence)),
        summary: compact(input.summary, 240),
        evidenceRef: compact(input.evidenceRef, 500),
        contentHash: compact(input.contentHash, 128),
        extractorVersion: "local-theme-v1"
      });
    }
  }
  return { themes: [...themeByKey.values()], themeSignals };
}
function validThemeInput(input) {
  return Boolean(
    compact(input.canonicalName, 80) && Number.isFinite(Date.parse(input.observedAt)) && input.evidenceRef.startsWith("obsidian:") && input.contentHash
  ) && (input.sourceType === "calendar" || input.sourceType === "granola" || input.sourceType === "obsidian_note") && (input.visibility === "private" || input.visibility === "firm") && !containsEmail(input.canonicalName) && !containsEmail(input.summary) && !containsEmail(input.evidenceRef) && !containsEmail(input.contentHash);
}
function uniqueCompact(values, limit, charLimit) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const value of values) {
    const compacted = compact(value, charLimit);
    if (!compacted || containsEmail(compacted) || seen.has(compacted.toLocaleLowerCase())) continue;
    seen.add(compacted.toLocaleLowerCase());
    out.push(compacted);
    if (out.length === limit) break;
  }
  return out;
}
function compact(value, limit) {
  return value.replace(/\s+/g, " ").trim().slice(0, limit).trim();
}
function containsEmail(value) {
  return /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(value);
}
async function pushGraphToWeb(config, payload) {
  const res = await (0, import_obsidian7.requestUrl)({
    url: `${config.url.replace(/\/$/, "")}/api/push`,
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${config.token}`
    },
    body: JSON.stringify(payload),
    throw: false
  });
  if (res.status !== 200) {
    throw new Error(`people graph push failed (${res.status}): ${res.text}`);
  }
  return { nodes: payload.nodes.length, edges: payload.edges.length };
}
function generateGraphSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return hex(bytes);
}
async function opaqueId(salt, email) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${salt}:${email}`));
  return hex(new Uint8Array(digest)).slice(0, 16);
}
function hex(bytes) {
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function safeGraphPhoto(value) {
  if (!value) return void 0;
  try {
    const u = new URL(value);
    return u.protocol === "https:" && (u.hostname === "googleusercontent.com" || u.hostname.endsWith(".googleusercontent.com")) && !u.username && !u.password && !u.href.includes("@") ? u.href : void 0;
  } catch (e) {
    return void 0;
  }
}
async function fetchMatchingWorkspaces(config) {
  const res = await (0, import_obsidian7.requestUrl)({ url: `${config.url.replace(/\/$/, "")}/api/matching-workspaces`, method: "GET", headers: { Authorization: `Bearer ${config.token}` }, throw: false });
  if (res.status === 404) return [];
  if (res.status !== 200) throw new Error(`Could not prepare shared identity matching (${res.status}). Retry the push.`);
  const value = res.json;
  if (!value || !Array.isArray(value.workspaces) || value.workspaces.length > 8) throw new Error("Invalid shared matching configuration");
  const workspaces = [];
  for (const raw of value.workspaces) {
    if (!raw || typeof raw !== "object") throw new Error("Invalid shared matching configuration");
    const item = raw;
    if (typeof item.id !== "string" || !/^[a-zA-Z0-9-]{1,80}$/.test(item.id) || typeof item.key !== "string" || !item.key) throw new Error("Invalid shared matching configuration");
    workspaces.push({ id: item.id, key: item.key });
  }
  return workspaces;
}
async function workspaceIdentity(key, email) {
  const enc = new TextEncoder(), k = await crypto.subtle.importKey("raw", enc.encode(key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(new Uint8Array(await crypto.subtle.sign("HMAC", k, enc.encode(email.trim().toLowerCase()))));
}

// src/theme-candidates.ts
var DAY3 = 864e5;
var MAX_PER_PERSON = 12;
var MAX_PHRASE_CHARS = 80;
var MEETING_LOOKBACK_DAYS = 90;
var THEME_SECTIONS = /* @__PURE__ */ new Set([
  "key themes",
  "themes",
  "working on",
  "decisions",
  "action items"
]);
async function buildLocalThemeCandidates(pages, events, now = Date.now()) {
  var _a;
  const byPerson = /* @__PURE__ */ new Map();
  const add = (candidate) => {
    var _a2;
    const current = (_a2 = byPerson.get(candidate.personEmail)) != null ? _a2 : [];
    if (current.length < MAX_PER_PERSON) current.push(candidate);
    byPerson.set(candidate.personEmail, current);
  };
  for (const page of pages) {
    const email = validEmail((_a = page.email) != null ? _a : page.emails[0]);
    const frontmatter = frontmatterValues(page.content);
    const observedAt = noteObservedAt(frontmatter, page.modifiedAt);
    if (!email || !observedAt) continue;
    const sourceType = isGranola(frontmatter) ? "granola" : "obsidian_note";
    const visibility = frontmatter.scalar("relationship_visibility") === "firm" ? "firm" : "private";
    const sourceRef = `obsidian:${(await sha256Hex(page.path)).slice(0, 24)}`;
    const candidates = [
      ...frontmatter.list("themes"),
      ...frontmatter.list("topics"),
      ...frontmatter.list("working_on"),
      ...sectionPhrases(page.content)
    ];
    const seen = /* @__PURE__ */ new Set();
    for (const raw of candidates) {
      const canonicalName = phrase(raw);
      if (!canonicalName) continue;
      const key = canonicalName.toLocaleLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      const fragment = `${sourceType}:${observedAt}:${canonicalName}`;
      add({
        personEmail: email,
        canonicalName,
        aliases: [],
        sourceType,
        visibility,
        observedAt,
        confidence: 0.95,
        summary: `Local ${sourceType === "granola" ? "meeting note" : "note"}: ${canonicalName}`,
        evidenceRef: sourceRef,
        contentHash: await sha256Hex(fragment)
      });
    }
  }
  for (const event of events) {
    if (event.kind !== "meeting") continue;
    const email = validEmail(event.email);
    const observedAt = iso(event.date);
    if (!email || !observedAt || Date.parse(observedAt) > now || now - Date.parse(observedAt) > MEETING_LOOKBACK_DAYS * DAY3) continue;
    const canonicalName = phrase(event.title);
    if (!canonicalName) continue;
    const fragment = `calendar:${event.id}:${event.sourceId}:${observedAt}:${canonicalName}`;
    add({
      personEmail: email,
      canonicalName,
      aliases: [],
      sourceType: "calendar",
      visibility: "private",
      observedAt,
      confidence: 1,
      summary: `Meeting: ${canonicalName}`,
      evidenceRef: `obsidian:${(await sha256Hex(`calendar:${event.sourceId}`)).slice(0, 24)}`,
      contentHash: await sha256Hex(fragment)
    });
  }
  return [...byPerson.values()].flat();
}
function frontmatterValues(content) {
  var _a;
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  const block = (_a = match == null ? void 0 : match[1]) != null ? _a : "";
  const scalar = (key) => {
    var _a2;
    const value = (_a2 = block.match(new RegExp(`^${escapeRegExp(key)}:\\s*(.+?)\\s*$`, "mi"))) == null ? void 0 : _a2[1];
    if (!value || value === "|" || value === ">") return void 0;
    return value.replace(/^['"]|['"]$/g, "").trim();
  };
  const list = (key) => {
    var _a2;
    const inline = scalar(key);
    if (inline && !inline.startsWith("[")) return splitValues(inline);
    if (inline == null ? void 0 : inline.startsWith("[")) return splitValues(inline.slice(1, inline.endsWith("]") ? -1 : void 0));
    const lines = (_a2 = block.match(new RegExp(`^${escapeRegExp(key)}:\\s*\\r?\\n((?:[ \\t]+-.*(?:\\r?\\n|$))+)`, "mi"))) == null ? void 0 : _a2[1];
    return lines ? lines.split(/\r?\n/).map((line) => line.replace(/^\s*-\s*/, "")).filter(Boolean) : [];
  };
  return { scalar, list };
}
function sectionPhrases(content) {
  var _a;
  const body = content.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, "");
  const out = [];
  const headings = [...body.matchAll(/^#{1,6}\s+(.+?)\s*$/gm)];
  for (let index = 0; index < headings.length; index++) {
    if (!THEME_SECTIONS.has(headings[index][1].trim().toLocaleLowerCase())) continue;
    const start = ((_a = headings[index].index) != null ? _a : 0) + headings[index][0].length;
    const end = index + 1 < headings.length ? headings[index + 1].index : body.length;
    for (const line of body.slice(start, end).split(/\r?\n/)) {
      const value = line.replace(/^\s*(?:[-*+]\s+|\d+[.)]\s+)/, "").trim();
      if (value) out.push(value);
    }
  }
  return out;
}
function splitValues(value) {
  return value.split(",").map((item) => item.trim()).filter(Boolean);
}
function phrase(value) {
  const cleaned = value.replace(/!?\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/\[([^\]]+)\]\[[^\]]*\]/g, "$1").replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, "$1").replace(/[`*_~>#]/g, "").replace(/\s+/g, " ").trim().slice(0, MAX_PHRASE_CHARS).trim();
  return cleaned && !/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(cleaned) ? cleaned : void 0;
}
function validEmail(value) {
  const normalized = value == null ? void 0 : value.trim().toLocaleLowerCase();
  return normalized && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) ? normalized : void 0;
}
function iso(value) {
  if (!value || !Number.isFinite(Date.parse(value))) return void 0;
  return new Date(value).toISOString();
}
function noteObservedAt(frontmatter, modifiedAt) {
  var _a, _b, _c;
  return (_c = (_b = (_a = iso(frontmatter.scalar("updated"))) != null ? _a : iso(frontmatter.scalar("date"))) != null ? _b : iso(frontmatter.scalar("created"))) != null ? _c : iso(modifiedAt);
}
function isGranola(frontmatter) {
  var _a;
  return [frontmatter.scalar("source"), frontmatter.scalar("provider"), frontmatter.scalar("origin")].some((value) => (value == null ? void 0 : value.toLocaleLowerCase()) === "granola") || ((_a = frontmatter.scalar("granola")) == null ? void 0 : _a.toLocaleLowerCase()) === "true";
}
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
async function sha256Hex(value) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

// src/calendar-sync.ts
var import_obsidian8 = require("obsidian");
var CALENDAR_API_BASE = "https://www.googleapis.com/calendar/v3";
async function syncCalendarData(settings, contacts, userEmail, onInteractions) {
  if (!settings.accessToken) {
    console.warn("[People Data Sync] Calendar sync skipped \u2014 no access token");
    return;
  }
  let stats;
  try {
    stats = await fetchCalendarStats(settings, (userEmail != null ? userEmail : "").toLowerCase());
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    console.warn(`[People Data Sync] Calendar sync failed (non-fatal): ${msg}`);
    return;
  }
  await (onInteractions == null ? void 0 : onInteractions([...stats.values()].flatMap((s) => s.events)));
  mergeCalendarStats(contacts, stats);
  console.debug(`[People Data Sync] Calendar sync complete \u2014 updated ${stats.size} contacts`);
}
async function getHeaders(settings) {
  return { Authorization: `Bearer ${settings.accessToken}` };
}
async function fetchUpcomingInvites(settings, days) {
  var _a;
  const headers = await getHeaders(settings);
  const now = /* @__PURE__ */ new Date();
  const invites = [];
  let pageToken;
  do {
    const params = new URLSearchParams({
      timeMin: now.toISOString(),
      timeMax: new Date(now.getTime() + days * 864e5).toISOString(),
      maxResults: "250",
      singleEvents: "true",
      orderBy: "startTime",
      fields: "items(id,summary,start,attendees,status),nextPageToken"
    });
    if (pageToken) params.set("pageToken", pageToken);
    const resp = await (0, import_obsidian8.requestUrl)({ url: `${CALENDAR_API_BASE}/calendars/primary/events?${params.toString()}`, headers, throw: false });
    if (resp.status < 200 || resp.status >= 300) throw new Error(`Calendar API HTTP ${resp.status}`);
    const data = resp.json;
    invites.push(...(_a = data.items) != null ? _a : []);
    pageToken = data.nextPageToken;
  } while (pageToken);
  return invites;
}
async function fetchCalendarStats(settings, ownerEmail) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n;
  const headers = await getHeaders(settings);
  const now = /* @__PURE__ */ new Date();
  const yearAgo = new Date(now.getTime() - 365 * 864e5);
  const ninetyDaysAgo = new Date(now.getTime() - 90 * 864e5);
  const timeMin = yearAgo.toISOString();
  const timeMax = now.toISOString();
  const statsMap = /* @__PURE__ */ new Map();
  let pageToken;
  do {
    const params = new URLSearchParams({
      timeMin,
      timeMax,
      maxResults: "2500",
      singleEvents: "true",
      fields: "items(id,summary,start,end,attendees,organizer,status),nextPageToken"
    });
    if (pageToken) params.set("pageToken", pageToken);
    const url = `${CALENDAR_API_BASE}/calendars/primary/events?${params.toString()}`;
    const resp = await (0, import_obsidian8.requestUrl)({ url, headers, throw: false });
    if (resp.status === 401 || resp.status === 403) {
      throw new Error(
        `Calendar API returned ${resp.status}. You may need to re-authenticate to grant the calendar.events.readonly scope.`
      );
    }
    if (resp.status < 200 || resp.status >= 300) {
      throw new Error(`Calendar API HTTP ${resp.status}: ${((_a = resp.text) != null ? _a : "").slice(0, 300)}`);
    }
    const data = resp.json;
    const events = (_b = data.items) != null ? _b : [];
    for (const event of events) {
      if (event.status === "cancelled") continue;
      if (!event.attendees || event.attendees.length === 0) continue;
      const eventStart = (_f = (_e = (_c = event.start) == null ? void 0 : _c.dateTime) != null ? _e : (_d = event.start) == null ? void 0 : _d.date) != null ? _f : "";
      if (!eventStart) continue;
      const eventDate = new Date(eventStart);
      const isLast90d = eventDate >= ninetyDaysAgo;
      const ownerAttendee = event.attendees.find(
        (a) => {
          var _a2;
          return a.self || ((_a2 = a.email) == null ? void 0 : _a2.toLowerCase()) === ownerEmail;
        }
      );
      const ownerAccepted = (ownerAttendee == null ? void 0 : ownerAttendee.responseStatus) === "accepted";
      const organizerEmail = (_i = (_h = (_g = event.organizer) == null ? void 0 : _g.email) == null ? void 0 : _h.toLowerCase()) != null ? _i : "";
      const organizerIsSelf = (_k = (_j = event.organizer) == null ? void 0 : _j.self) != null ? _k : false;
      for (const attendee of event.attendees) {
        if (attendee.self) continue;
        const email = (_l = attendee.email) == null ? void 0 : _l.toLowerCase();
        if (!email) continue;
        if (email === ownerEmail) continue;
        let stat = statsMap.get(email);
        if (!stat) {
          stat = {
            events: [],
            meetings: 0,
            accepted: 0,
            organizedByThem: 0,
            meetingsLast90d: 0,
            lastMeeting: null
          };
          statsMap.set(email, stat);
        }
        if (event.id && ownerAccepted && attendee.responseStatus === "accepted") {
          stat.events.push({ id: event.id, email, date: eventDate.toISOString(), kind: "meeting", title: (_m = event.summary) != null ? _m : "Calendar meeting", sourceId: event.id, ...((_n = attendee.displayName) == null ? void 0 : _n.trim()) ? { name: attendee.displayName.trim() } : {} });
        }
        stat.meetings++;
        if (ownerAccepted && attendee.responseStatus === "accepted") {
          stat.accepted++;
        }
        if (!organizerIsSelf && organizerEmail === email) {
          stat.organizedByThem++;
        }
        if (isLast90d) {
          stat.meetingsLast90d++;
        }
        const eventIso = eventDate.toISOString();
        if (!stat.lastMeeting || eventIso > stat.lastMeeting) {
          stat.lastMeeting = eventIso;
        }
      }
    }
    pageToken = data.nextPageToken;
  } while (pageToken);
  return statsMap;
}
function mergeCalendarStats(contacts, stats) {
  for (const [email, stat] of stats) {
    const contact = contacts[email];
    if (!contact) continue;
    contact.calendarMeetings = stat.meetings;
    contact.calendarAccepted = stat.accepted;
    contact.calendarOrganizedByThem = stat.organizedByThem;
    contact.calendarMeetingsLast90d = stat.meetingsLast90d;
    if (stat.lastMeeting) {
      contact.calendarLastMeeting = stat.lastMeeting;
    }
  }
}

// src/people-photos.ts
var import_obsidian9 = require("obsidian");
var PEOPLE_API_BASE = "https://people.googleapis.com/v1";
var PAGE_SIZE = 1e3;
var SOURCES = "sources=READ_SOURCE_TYPE_CONTACT&sources=READ_SOURCE_TYPE_PROFILE";
function logoUrlForDomain(domain) {
  return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=128`;
}
var RATE_LIMIT_RETRIES = 3;
var RATE_LIMIT_PAUSE_MS = 15e3;
var defaultSleep = (ms) => new Promise((r) => window.setTimeout(r, ms));
async function syncContactPhotos(settings, contacts, onProgress, options = {}) {
  var _a, _b, _c;
  if (!settings.accessToken) {
    throw new Error("Not connected to Google");
  }
  const headers = { Authorization: `Bearer ${settings.accessToken}` };
  const byEmail = /* @__PURE__ */ new Map();
  onProgress == null ? void 0 : onProgress("Reading saved contacts...");
  await listPages(
    `${PEOPLE_API_BASE}/people/me/connections?personFields=emailAddresses,photos,organizations&pageSize=${PAGE_SIZE}&${SOURCES}`,
    headers,
    (resp) => {
      var _a2;
      return (_a2 = resp.connections) != null ? _a2 : [];
    },
    byEmail,
    (_a = options.sleep) != null ? _a : defaultSleep
  );
  onProgress == null ? void 0 : onProgress("Reading other contacts...");
  await listPages(
    `${PEOPLE_API_BASE}/otherContacts?readMask=emailAddresses,photos&pageSize=${PAGE_SIZE}&${SOURCES}`,
    headers,
    (resp) => {
      var _a2;
      return (_a2 = resp.otherContacts) != null ? _a2 : [];
    },
    byEmail,
    (_b = options.sleep) != null ? _b : defaultSleep
  );
  const checkedAt = (/* @__PURE__ */ new Date()).toISOString();
  const result = { checked: 0, withPhoto: 0, withOrg: 0 };
  for (const contact of Object.values(contacts)) {
    result.checked++;
    const emails = [contact.email, ...(_c = contact.aliases) != null ? _c : []].map((e) => e.toLowerCase());
    const rec = emails.map((e) => byEmail.get(e)).find((r) => r !== void 0);
    contact.photoCheckedAt = checkedAt;
    if ((rec == null ? void 0 : rec.photoUrl) && (rec.photoUrl !== contact.photoUrl || !contact.photoUpdatedAt)) {
      contact.photoUrl = rec.photoUrl;
      contact.photoUpdatedAt = Date.now();
    }
    if ((rec == null ? void 0 : rec.orgName) && !contact.company) contact.orgName = rec.orgName;
    if (rec == null ? void 0 : rec.orgTitle) contact.orgTitle = rec.orgTitle;
    if (contact.photoUrl) result.withPhoto++;
    if (contact.orgName || contact.orgTitle) result.withOrg++;
  }
  return result;
}
async function listPages(baseUrl, headers, pick, into, sleep) {
  var _a;
  let pageToken;
  let pages = 0;
  let retries = 0;
  while (pages < 200) {
    const url = pageToken ? `${baseUrl}&pageToken=${encodeURIComponent(pageToken)}` : baseUrl;
    const resp = await (0, import_obsidian9.requestUrl)({ url, headers, throw: false });
    if (resp.status === 401 || resp.status === 403) {
      throw new Error(`HTTP ${resp.status}: People API access denied. Reconnect your account to grant contacts access.`);
    }
    if (resp.status === 429 && retries < RATE_LIMIT_RETRIES) {
      retries++;
      await sleep(RATE_LIMIT_PAUSE_MS);
      continue;
    }
    if (resp.status < 200 || resp.status >= 300) {
      throw new Error(`HTTP ${resp.status}: ${((_a = resp.text) != null ? _a : "").slice(0, 200)}`);
    }
    retries = 0;
    const body = resp.json;
    for (const person of pick(body)) absorb(person, into);
    pages++;
    pageToken = body.nextPageToken;
    if (!pageToken) return;
  }
}
function absorb(person, into) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
  const photo = (_b = ((_a = person.photos) != null ? _a : []).find((p) => p.url && !p.default)) != null ? _b : void 0;
  const org = (_e = ((_c = person.organizations) != null ? _c : []).find((o) => {
    var _a2;
    return (_a2 = o.metadata) == null ? void 0 : _a2.primary;
  })) != null ? _e : (_d = person.organizations) == null ? void 0 : _d[0];
  const rec = {};
  if (photo == null ? void 0 : photo.url) rec.photoUrl = stripSizeSuffix(photo.url);
  if (org == null ? void 0 : org.name) rec.orgName = org.name;
  if (org == null ? void 0 : org.title) rec.orgTitle = org.title;
  if (!rec.photoUrl && !rec.orgName && !rec.orgTitle) return;
  for (const e of (_f = person.emailAddresses) != null ? _f : []) {
    const email = (_g = e.value) == null ? void 0 : _g.toLowerCase().trim();
    if (!email) continue;
    const existing = into.get(email);
    into.set(email, {
      photoUrl: (_h = existing == null ? void 0 : existing.photoUrl) != null ? _h : rec.photoUrl,
      orgName: (_i = existing == null ? void 0 : existing.orgName) != null ? _i : rec.orgName,
      orgTitle: (_j = existing == null ? void 0 : existing.orgTitle) != null ? _j : rec.orgTitle
    });
  }
}
function stripSizeSuffix(url) {
  return url.replace(/=s\d+(-c)?$/, "=s256-c");
}

// src/frontmatter.ts
var import_obsidian10 = require("obsidian");
var GENERIC_DOMAINS = /* @__PURE__ */ new Set(["gmail.com", "yahoo.com", "hotmail.com", "outlook.com", "icloud.com", "aol.com", "protonmail.com", "me.com", "live.com", "mail.com"]);
var FrontmatterManager = class {
  constructor(vault, companiesFolder = "Companies") {
    this.companyIndex = null;
    this.vault = vault;
    this.companiesFolder = companiesFolder;
  }
  loadCompanyIndex() {
    if (this.companyIndex) return this.companyIndex;
    this.companyIndex = /* @__PURE__ */ new Map();
    const folder = this.vault.getAbstractFileByPath(
      (0, import_obsidian10.normalizePath)(this.companiesFolder)
    );
    if (folder instanceof import_obsidian10.TFolder) {
      for (const child of folder.children) {
        if (child instanceof import_obsidian10.TFile && child.extension === "md") {
          this.companyIndex.set(child.basename.toLowerCase(), child.basename);
        }
      }
    }
    return this.companyIndex;
  }
  matchCompany(rawCompany) {
    const index = this.loadCompanyIndex();
    const lower = rawCompany.toLowerCase().trim();
    if (index.has(lower)) return index.get(lower);
    const stripped = lower.replace(/[,\s]*(inc\.?|llc|corp\.?|co\.?|ltd\.?)$/i, "").trim();
    if (index.has(stripped)) return index.get(stripped);
    for (const [key, name] of index) {
      if (key.includes(stripped) || stripped.includes(key)) {
        return name;
      }
    }
    return null;
  }
  async resolveCompany(rawCompany, domain) {
    const matched = this.matchCompany(rawCompany);
    if (matched) {
      return `"[[${this.companiesFolder}/${matched}|${matched}]]"`;
    }
    const safeName = rawCompany.replace(/[\\/:*?"<>|]/g, "_").trim();
    const stubPath = (0, import_obsidian10.normalizePath)(`${this.companiesFolder}/${safeName}.md`);
    const existing = this.vault.getAbstractFileByPath(stubPath);
    if (!existing) {
      const today = (/* @__PURE__ */ new Date()).toISOString().split("T")[0];
      const content = [
        "---",
        `title: "${safeName}"`,
        `date: ${today}`,
        "tags: [company]",
        "type: company",
        "status: active",
        ...domain ? [`domain: ${domain}`, `logo: "${logoUrlForDomain(domain)}"`] : [],
        "---",
        "",
        `# ${safeName}`,
        "",
        "## Company Overview",
        "",
        "## People",
        ""
      ].join("\n");
      try {
        const folder = this.vault.getAbstractFileByPath(
          (0, import_obsidian10.normalizePath)(this.companiesFolder)
        );
        if (!folder) {
          await this.vault.createFolder((0, import_obsidian10.normalizePath)(this.companiesFolder));
        }
        await this.vault.create(stubPath, content);
      } catch (e) {
      }
      this.loadCompanyIndex().set(safeName.toLowerCase(), safeName);
    } else if (domain && existing instanceof import_obsidian10.TFile) {
      await this.ensureCompanyLogo(existing, domain);
    }
    return `"[[${this.companiesFolder}/${safeName}|${safeName}]]"`;
  }
  /** Add domain + logo to a company page that predates logo support. Leaves pages that already have a logo alone. */
  async ensureCompanyLogo(file, domain) {
    const content = await this.vault.read(file);
    const fm = content.match(/^---\n([\s\S]*?)\n---/);
    if (!fm || /^logo:/m.test(fm[1])) return;
    const lines = fm[1].split("\n");
    if (!/^domain:/m.test(fm[1])) lines.push(`domain: ${domain}`);
    lines.push(`logo: "${logoUrlForDomain(domain)}"`);
    await this.vault.modify(file, content.replace(/^---\n[\s\S]*?\n---/, `---
${lines.join("\n")}
---`));
  }
  /**
   * Pass `cachedContent` when the caller already has the file text — scoring
   * reads every page up front, so re-reading here doubles the I/O for nothing.
   * Returns the resulting content so a follow-up edit can chain off it rather
   * than reading the file a third time.
   */
  async updateFrontmatter(file, page, staleness, relationships, cachedContent) {
    var _a, _b, _c, _d;
    const content = cachedContent != null ? cachedContent : await this.vault.read(file);
    const crm = {
      staleness_score: staleness.score,
      staleness_label: staleness.label,
      relationship_strength: staleness.relationshipStrength,
      relationship_depth: staleness.relationshipDepth,
      relationship_recency: staleness.relationshipRecency,
      strength_score: staleness.strengthScore,
      momentum_score: staleness.momentumScore,
      combined_score: staleness.combinedScore,
      quadrant: staleness.quadrant,
      connections: relationships.length
    };
    if (page.email) crm.email = page.email;
    if ((_a = page.gmailStats) == null ? void 0 : _a.photoUrl) crm.photo = page.gmailStats.photoUrl;
    let rawCompany = null;
    if (page.role) {
      const parsed = this.parseRoleCompany(page.role);
      crm.role = parsed.role;
      rawCompany = parsed.company;
    }
    if (!rawCompany && ((_b = page.gmailStats) == null ? void 0 : _b.domain)) {
      const d = page.gmailStats.domain;
      if (!GENERIC_DOMAINS.has(d)) {
        rawCompany = d.split(".")[0];
        rawCompany = rawCompany.charAt(0).toUpperCase() + rawCompany.slice(1);
      }
    }
    if (rawCompany) {
      const d = (_c = page.gmailStats) == null ? void 0 : _c.domain;
      crm.company = await this.resolveCompany(rawCompany, d && !GENERIC_DOMAINS.has(d) ? d : void 0);
    }
    if (page.gmailStats) {
      if (page.gmailStats.lastContact) {
        crm.last_contact = page.gmailStats.lastContact.split("T")[0];
      }
      if (page.gmailStats.firstContact) {
        crm.first_contact = page.gmailStats.firstContact.split("T")[0];
      }
      crm.total_exchanges = page.gmailStats.totalExchanges;
      crm.sent = page.gmailStats.sentCount;
      crm.received = page.gmailStats.receivedCount;
      if (page.gmailStats.lastSubject) {
        crm.last_subject = page.gmailStats.lastSubject;
      }
      if (page.gmailStats.subjects && page.gmailStats.subjects.length > 0) {
        crm.recent_subjects = page.gmailStats.subjects;
      }
      if (page.gmailStats.domain) {
        crm.domain = page.gmailStats.domain;
      }
      if (page.gmailStats.maxThreadDepth !== void 0) {
        crm.max_thread_depth = page.gmailStats.maxThreadDepth;
      }
      if (page.gmailStats.backAndForthThreads !== void 0) {
        crm.back_and_forth_threads = page.gmailStats.backAndForthThreads;
      }
      if (page.gmailStats.lastThreadDepth !== void 0) {
        crm.last_thread_depth = page.gmailStats.lastThreadDepth;
      }
      if (page.gmailStats.openCount !== void 0 && page.gmailStats.openCount > 0) {
        crm.open_count = page.gmailStats.openCount;
        const eng = (_d = page.gmailStats.openEngagement) != null ? _d : "none";
        const label = eng === "replied" ? "\u{1F4AC} Replied" : eng === "multi_opened" ? "\u{1F4EC} Opened multiple times" : eng === "opened" ? "\u{1F4EC} Opened" : eng === "sent_no_open" ? "\u{1F4ED} No opens" : "\u{1F4ED} No opens";
        crm.open_engagement = label;
      }
    }
    if (staleness.daysSinceContact !== null) {
      crm.days_since_contact = staleness.daysSinceContact;
    }
    if (staleness.nudge) {
      crm.nudge = staleness.nudge;
    } else {
      crm.nudge = "";
    }
    const updated = this.mergeFrontmatter(content, crm);
    const withStatus = this.updateRelationshipStatus(updated, page, staleness, relationships);
    if (withStatus !== content) {
      await this.vault.modify(file, withStatus);
    }
    return withStatus;
  }
  updateRelationshipStatus(content, page, staleness, relationships) {
    var _a, _b, _c, _d, _e, _f, _g, _h;
    const lines = [];
    const quadrantEmoji = {
      "nurture": "\u{1F7E2}",
      "re-engage": "\u{1F7E1}",
      "developing": "\u{1F535}",
      "deprioritize": "\u26AA"
    };
    const emoji = (_a = quadrantEmoji[staleness.quadrant]) != null ? _a : "\u26AA";
    lines.push(`${emoji} **${staleness.quadrant.charAt(0).toUpperCase() + staleness.quadrant.slice(1)}** \xB7 ${staleness.label}`);
    lines.push("");
    lines.push(`| Metric | Score |`);
    lines.push(`|--------|-------|`);
    lines.push(`| Strength | ${staleness.strengthScore}/100 ${this.scoreBar(staleness.strengthScore)} |`);
    lines.push(`| Momentum | ${staleness.momentumScore}/100 ${this.scoreBar(staleness.momentumScore)} |`);
    lines.push(`| Combined | ${staleness.combinedScore}/100 ${this.scoreBar(staleness.combinedScore)} |`);
    lines.push(`| Depth | ${staleness.relationshipDepth}/5 |`);
    lines.push(`| Recency | ${staleness.relationshipRecency}/10 |`);
    lines.push("");
    if (page.gmailStats) {
      const g = page.gmailStats;
      const sent = (_b = g.sentCount) != null ? _b : 0;
      const received = (_c = g.receivedCount) != null ? _c : 0;
      const total = (_d = g.totalExchanges) != null ? _d : 0;
      const threads = (_e = g.threadCount) != null ? _e : 0;
      const baf = (_f = g.backAndForthThreads) != null ? _f : 0;
      lines.push(`**${total} emails** (${sent} sent \xB7 ${received} received) across ${threads} threads \xB7 ${baf} back-and-forth`);
      if (g.firstContact && g.lastContact) {
        const first = g.firstContact.split("T")[0];
        const last = g.lastContact.split("T")[0];
        if (first === last) {
          lines.push(`Only contact: ${last}`);
        } else {
          lines.push(`First contact: ${first} \xB7 Last contact: ${last}`);
        }
      }
      const meetings90d = (_g = g.calendarMeetingsLast90d) != null ? _g : 0;
      const meetingsTotal = (_h = g.calendarMeetings) != null ? _h : 0;
      if (meetingsTotal > 0) {
        lines.push(`\u{1F4C5} ${meetingsTotal} calendar meetings (${meetings90d} in last 90 days)`);
      }
      lines.push("");
    }
    if (relationships.length > 0) {
      const named = relationships.filter((r) => r == null ? void 0 : r.target);
      if (named.length > 0) {
        const names = named.slice(0, 5).map((r) => `[[${r.target}]]`).join(", ");
        const suffix = named.length > 5 ? ` + ${named.length - 5} more` : "";
        lines.push(`**${named.length} connections:** ${names}${suffix}`);
      } else {
        lines.push(`**${relationships.length} connections**`);
      }
      lines.push("");
    }
    if (staleness.nudge) {
      lines.push(`> [!tip] Nudge`);
      lines.push(`> ${staleness.nudge}`);
      lines.push("");
    }
    const section = `## Relationship Status

${lines.join("\n")}`;
    const sectionRegex = /## Relationship Status\n[\s\S]*?(?=\n## (?!Relationship Status)|\n---\n|$)/;
    if (sectionRegex.test(content)) {
      return content.replace(sectionRegex, section);
    } else {
      const fmEnd = content.indexOf("---", content.indexOf("---") + 3);
      if (fmEnd !== -1) {
        const insertPos = fmEnd + 3;
        const before = content.slice(0, insertPos);
        const after = content.slice(insertPos);
        return `${before}

${section}
${after}`;
      }
      return `${section}

${content}`;
    }
  }
  scoreBar(score) {
    const filled = Math.round(score / 10);
    return "\u2588".repeat(filled) + "\u2591".repeat(10 - filled);
  }
  parseRoleCompany(role) {
    const roleParts = role.split(/\s+at\s+|\s+@\s+/i);
    if (roleParts.length === 2) {
      return {
        role: roleParts[0].trim(),
        company: roleParts[1].trim()
      };
    }
    const ofMatch = role.match(/^(founder|co[-\s]?founder|owner|principal|partner|managing partner|ceo|cto|cpo|coo|president)\s+of\s+(.+)$/i);
    if (ofMatch) {
      return {
        role: ofMatch[1].trim(),
        company: ofMatch[2].trim()
      };
    }
    return { role, company: null };
  }
  async setCanonicalLink(file, link2, cachedContent) {
    var _a;
    const content = cachedContent != null ? cachedContent : await this.vault.read(file);
    const fields = {
      canonical_id: link2.canonicalId,
      last_canonical_sync: (_a = link2.syncedAt) != null ? _a : (/* @__PURE__ */ new Date()).toISOString()
    };
    if (link2.aliases && link2.aliases.length > 0) fields.aliases = link2.aliases;
    const updated = this.mergeFrontmatter(content, fields);
    if (updated !== content) {
      await this.vault.modify(file, updated);
    }
    return updated;
  }
  mergeFrontmatter(content, fields) {
    const fmMatch = content.match(/^---\n([\s\S]*?)\n---/);
    if (fmMatch) {
      const existingLines = fmMatch[1].split("\n");
      const existingKeys = /* @__PURE__ */ new Set();
      const updatedLines = [];
      let skipContinuation = false;
      for (const line of existingLines) {
        const keyMatch = line.match(/^(\w[\w_-]*):/);
        if (keyMatch) {
          skipContinuation = false;
          const key = keyMatch[1];
          existingKeys.add(key);
          if (key in fields) {
            const val = fields[key];
            if (val !== void 0 && val !== "") {
              updatedLines.push(this.formatField(key, val));
              if (Array.isArray(val)) {
                skipContinuation = true;
              }
            } else if (val === "") {
              skipContinuation = true;
            } else {
              updatedLines.push(line);
            }
          } else {
            updatedLines.push(line);
          }
        } else if (skipContinuation && (line.match(/^\s+-\s/) || line.match(/^\s+/))) {
          continue;
        } else {
          skipContinuation = false;
          updatedLines.push(line);
        }
      }
      for (const [key, val] of Object.entries(fields)) {
        if (!existingKeys.has(key) && val !== void 0) {
          updatedLines.push(this.formatField(key, val));
        }
      }
      const newFm = `---
${updatedLines.join("\n")}
---`;
      return content.replace(/^---\n[\s\S]*?\n---/, newFm);
    } else {
      const lines = [];
      for (const [key, val] of Object.entries(fields)) {
        if (val !== void 0) {
          lines.push(this.formatField(key, val));
        }
      }
      return `---
${lines.join("\n")}
---

${content}`;
    }
  }
  formatField(key, val) {
    if (Array.isArray(val)) {
      if (val.length === 0) return `${key}: []`;
      const items = val.map((v) => `  - "${v.replace(/"/g, '\\"')}"`);
      return `${key}:
${items.join("\n")}`;
    }
    if (typeof val === "number" || typeof val === "boolean") {
      return `${key}: ${val}`;
    }
    if (val.startsWith('"') && val.endsWith('"')) {
      return `${key}: ${val}`;
    }
    if (val.includes(":") || val.includes("#") || val.includes("'") || val.includes('"') || val.includes("\n") || val.includes("[")) {
      return `${key}: "${val.replace(/"/g, '\\"')}"`;
    }
    return `${key}: ${val}`;
  }
};

// src/base-view.ts
var import_obsidian11 = require("obsidian");
var BASE_CONTENT = `filters:
  and:
    - file.inFolder("__PEOPLE_FOLDER__")
    - staleness_label != null
properties:
  note.email:
    displayName: Email
  note.role:
    displayName: Role
  note.company:
    displayName: Company
  note.canonical_id:
    displayName: Canonical ID
  note.aliases:
    displayName: Aliases
  note.last_canonical_sync:
    displayName: Canonical Sync
  note.last_contact:
    displayName: Last Emailed
  note.total_exchanges:
    displayName: "# Emails"
  note.staleness_score:
    displayName: Freshness
  note.staleness_label:
    displayName: Status
  note.relationship_strength:
    displayName: Strength
  note.relationship_depth:
    displayName: Depth
  note.relationship_recency:
    displayName: Recency
  note.days_since_contact:
    displayName: Days Ago
  note.connections:
    displayName: Connections
  note.nudge:
    displayName: Nudge
  note.sent:
    displayName: Sent
  note.received:
    displayName: Received
  note.last_subject:
    displayName: Last Subject
  note.recent_subjects:
    displayName: Recent Subjects
  note.last_thread_depth:
    displayName: Thread Msgs
  note.max_thread_depth:
    displayName: Deepest Thread
  note.back_and_forth_threads:
    displayName: Conversations
  note.domain:
    displayName: Domain
  note.strength_score:
    displayName: Strength
  note.momentum_score:
    displayName: Momentum
  note.quadrant:
    displayName: Quadrant
  note.combined_score:
    displayName: Score
  note.open_engagement:
    displayName: Opens
  note.override:
    displayName: Swipe
  note.override_at:
    displayName: Swiped On
views:
  - type: table
    name: CRM
    order:
      - file.name
      - company
      - canonical_id
      - aliases
      - last_contact
      - recent_subjects
      - last_thread_depth
      - total_exchanges
      - relationship_depth
      - relationship_recency
      - staleness_label
      - quadrant
      - combined_score
      - open_engagement
      - override
      - nudge
    filters:
      and:
        - override != suppress
        - override != delete
    sort:
      - property: combined_score
        direction: DESC
    columns:
      - file.name
      - company
      - canonical_id
      - aliases
      - last_contact
      - recent_subjects
      - last_thread_depth
      - total_exchanges
      - strength_score
      - momentum_score
      - quadrant
      - combined_score
      - override
      - nudge
    columnSize:
      file.name: 200
      company: 160
      canonical_id: 220
      aliases: 260
      recent_subjects: 350
      nudge: 300
    summaries:
      total_exchanges: Sum
  - type: table
    name: Boosted
    order:
      - file.name
      - company
      - last_contact
      - total_exchanges
      - strength_score
      - momentum_score
      - quadrant
      - combined_score
      - override_at
      - nudge
    filters:
      and:
        - override = boost
    sort:
      - property: combined_score
        direction: DESC
    columns:
      - file.name
      - company
      - last_contact
      - total_exchanges
      - strength_score
      - momentum_score
      - quadrant
      - combined_score
      - override_at
      - nudge
    columnSize:
      file.name: 200
      company: 160
      nudge: 350
  - type: table
    name: Re-engage
    order:
      - file.name
      - company
      - recent_subjects
      - days_since_contact
      - strength_score
      - momentum_score
      - combined_score
      - back_and_forth_threads
      - total_exchanges
      - nudge
    filters:
      and:
        - quadrant = re-engage
    sort:
      - property: combined_score
        direction: DESC
    columns:
      - file.name
      - company
      - recent_subjects
      - days_since_contact
      - strength_score
      - momentum_score
      - combined_score
      - back_and_forth_threads
      - total_exchanges
      - nudge
    columnSize:
      file.name: 200
      company: 160
      recent_subjects: 350
      nudge: 350
  - type: table
    name: By Company
    order:
      - company
      - file.name
      - staleness_label
      - last_contact
      - total_exchanges
      - relationship_depth
    sort:
      - property: company
        direction: ASC
      - property: relationship_depth
        direction: DESC
    columns:
      - company
      - file.name
      - staleness_label
      - last_contact
      - total_exchanges
      - relationship_depth
    columnSize:
      file.name: 200
      company: 180
  - type: table
    name: Nurture
    order:
      - file.name
      - company
      - role
      - last_contact
      - total_exchanges
      - strength_score
      - momentum_score
      - combined_score
      - back_and_forth_threads
    filters:
      and:
        - quadrant = nurture
    sort:
      - property: combined_score
        direction: DESC
    columns:
      - file.name
      - company
      - role
      - last_contact
      - total_exchanges
      - strength_score
      - momentum_score
      - combined_score
      - back_and_forth_threads
    columnSize:
      file.name: 200
      company: 160
  - type: table
    name: Developing
    order:
      - file.name
      - company
      - last_contact
      - total_exchanges
      - strength_score
      - momentum_score
      - combined_score
      - quadrant
    filters:
      and:
        - quadrant = developing
    sort:
      - property: combined_score
        direction: DESC
    columns:
      - file.name
      - company
      - last_contact
      - total_exchanges
      - strength_score
      - momentum_score
      - combined_score
    columnSize:
      file.name: 200
      company: 160
  - type: table
    name: Quadrants
    order:
      - quadrant
      - file.name
      - company
      - combined_score
      - strength_score
      - momentum_score
      - last_contact
      - back_and_forth_threads
    sort:
      - property: quadrant
        direction: ASC
      - property: combined_score
        direction: DESC
    columns:
      - quadrant
      - file.name
      - company
      - combined_score
      - strength_score
      - momentum_score
      - last_contact
      - back_and_forth_threads
    columnSize:
      file.name: 200
      company: 160
      quadrant: 130
`;
async function createBaseView(vault, peopleFolder) {
  const basePath = (0, import_obsidian11.normalizePath)(`${peopleFolder}/CRM.base`);
  const content = BASE_CONTENT.replace(/__PEOPLE_FOLDER__/g, peopleFolder.replace(/"/g, ""));
  const existing = vault.getAbstractFileByPath(basePath);
  if (existing instanceof import_obsidian11.TFile) {
    await vault.modify(existing, content);
  } else {
    try {
      await vault.create(basePath, content);
    } catch (e) {
      await vault.adapter.write(basePath, content);
    }
  }
  return basePath;
}

// src/graph-view.ts
var HOSTED_PEOPLE_GRAPH_URL = "https://people-graph.kayarjones901.workers.dev/";
function graphViewUrl(configuredUrl) {
  const value = configuredUrl.trim();
  if (!value) return HOSTED_PEOPLE_GRAPH_URL;
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch (e) {
    return null;
  }
}

// src/people-graph-view.ts
var import_electron = require("electron");
var import_obsidian12 = require("obsidian");
var PEOPLE_GRAPH_VIEW = "gmail-crm-people-graph";
var PeopleGraphView = class extends import_obsidian12.ItemView {
  constructor(leaf, getUrl) {
    super(leaf);
    this.getUrl = getUrl;
  }
  getViewType() {
    return PEOPLE_GRAPH_VIEW;
  }
  getDisplayText() {
    return "People graph";
  }
  getIcon() {
    return "git-fork";
  }
  async onOpen() {
    this.render();
  }
  render() {
    var _a;
    (_a = this.stopListening) == null ? void 0 : _a.call(this);
    const root = this.contentEl;
    root.empty();
    root.addClass("gmail-crm-people-graph");
    const toolbar = root.createDiv({ cls: "gmail-crm-people-graph-toolbar" });
    const refresh = toolbar.createEl("button", { text: "Refresh" });
    refresh.onclick = () => this.render();
    const browser = toolbar.createEl("button", { text: "Open in browser" });
    browser.onclick = () => {
      const url2 = this.getUrl();
      if (url2) void import_electron.shell.openExternal(url2);
    };
    root.createEl("p", {
      cls: "gmail-crm-people-graph-help",
      text: "Online people workspace. Choose your shared network in the app. Sign in using your browser, approve the connection, then return here."
    });
    const url = this.getUrl();
    browser.disabled = !url;
    if (!url) {
      root.createEl("p", { text: "Set a valid HTTP or HTTPS graph URL in plugin settings, then refresh." });
      return;
    }
    const frame = root.createEl("iframe", { cls: "gmail-crm-people-graph-frame" });
    frame.title = "People personal and shared networks";
    frame.setAttribute("sandbox", "allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-downloads");
    frame.referrerPolicy = "no-referrer";
    const embedded = new URL(url);
    embedded.searchParams.set("obsidian", "1");
    const receive = (event) => {
      const data = event.data;
      if (!data || typeof data !== "object" || !("type" in data) || !("url" in data) || typeof data.url !== "string") return;
      if (event.source !== frame.contentWindow || event.origin !== embedded.origin || data.type !== "people:browser-signin") return;
      try {
        const target = new URL(data.url);
        if (target.origin !== embedded.origin || target.pathname !== "/desktop-signin.html" || !/^#[a-f0-9]{64}$/.test(target.hash)) return;
        void import_electron.shell.openExternal(target.href);
      } catch (e) {
      }
    };
    window.addEventListener("message", receive);
    this.stopListening = () => window.removeEventListener("message", receive);
    frame.src = embedded.href;
  }
  async onClose() {
    var _a;
    (_a = this.stopListening) == null ? void 0 : _a.call(this);
    this.stopListening = void 0;
    this.contentEl.empty();
  }
};

// src/quadrant-view.ts
var import_obsidian13 = require("obsidian");
var QUADRANT_ORDER = ["nurture", "re-engage", "developing", "deprioritize", "suppressed"];
var QUADRANT_LABELS = {
  nurture: { title: "NURTURE", subtitle: "strong + active" },
  "re-engage": { title: "RE-ENGAGE", subtitle: "strong + dormant" },
  developing: { title: "DEVELOPING", subtitle: "weak + active" },
  deprioritize: { title: "DEPRIORITIZE", subtitle: "weak + dormant" },
  suppressed: { title: "SUPPRESSED", subtitle: "human-overridden (suppress / delete)" }
};
async function writeQuadrantView(vault, peopleFolder, fileManager) {
  var _a, _b, _c;
  const folder = vault.getAbstractFileByPath((0, import_obsidian13.normalizePath)(peopleFolder));
  if (!(folder instanceof import_obsidian13.TFolder)) {
    throw new Error(`People folder not found: ${peopleFolder}`);
  }
  const buckets = {
    nurture: [],
    "re-engage": [],
    developing: [],
    deprioritize: [],
    suppressed: []
  };
  for (const child of folder.children) {
    if (!(child instanceof import_obsidian13.TFile) || child.extension !== "md") continue;
    const content = await vault.read(child);
    const fmMatch = content.match(/^---\n([\s\S]*?)\n---/);
    if (!fmMatch) continue;
    const yaml = fmMatch[1];
    const quadrant = readField(yaml, "quadrant");
    const override = readField(yaml, "override");
    const row = {
      name: child.basename,
      combinedScore: (_a = readNumber(yaml, "combined_score")) != null ? _a : 0,
      strengthScore: (_b = readNumber(yaml, "strength_score")) != null ? _b : 0,
      momentumScore: (_c = readNumber(yaml, "momentum_score")) != null ? _c : 0,
      quadrant: quadrant != null ? quadrant : "",
      boosted: override === "boost"
    };
    if (override === "suppress" || override === "delete") {
      buckets.suppressed.push({ ...row, quadrant: "suppressed" });
      continue;
    }
    if (!quadrant || !buckets[quadrant]) continue;
    buckets[quadrant].push(row);
  }
  for (const q of QUADRANT_ORDER) {
    buckets[q].sort((a, b) => {
      if (a.boosted !== b.boosted) return a.boosted ? -1 : 1;
      return b.combinedScore - a.combinedScore;
    });
  }
  const html = renderGrid(buckets, peopleFolder);
  const path = (0, import_obsidian13.normalizePath)(`${peopleFolder}/_Quadrants.md`);
  const existing = vault.getAbstractFileByPath(path);
  if (existing instanceof import_obsidian13.TFile) {
    await vault.modify(existing, html);
  } else {
    try {
      await vault.create(path, html);
    } catch (e) {
      await vault.adapter.write(path, html);
    }
  }
  const legacyPath = (0, import_obsidian13.normalizePath)(`${peopleFolder}/Quadrants.md`);
  const legacy = vault.getAbstractFileByPath(legacyPath);
  if (legacy instanceof import_obsidian13.TFile) {
    try {
      await fileManager.trashFile(legacy);
    } catch (e) {
    }
  }
  return path;
}
function readField(yaml, key) {
  const re = new RegExp(`^${key}:\\s*(.+?)\\s*$`, "m");
  const m = yaml.match(re);
  if (!m) return null;
  return m[1].replace(/^["']|["']$/g, "").trim();
}
function readNumber(yaml, key) {
  const v = readField(yaml, key);
  if (v === null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}
function renderGrid(buckets, peopleFolder) {
  const cell = (q) => {
    const rows = buckets[q];
    const items = rows.slice(0, 50).map(
      (r) => `<li><a class="internal-link" href="${escapeHtml(peopleFolder)}/${escapeHtml(r.name)}.md" data-href="${escapeHtml(peopleFolder)}/${escapeHtml(r.name)}.md">${escapeHtml(r.name)}</a> <span class="gmail-crm-q-score">${r.combinedScore}</span>${r.boosted ? ' <span class="gmail-crm-q-boost">\u2605</span>' : ""}</li>`
    ).join("");
    const overflow = rows.length > 50 ? `<div class="gmail-crm-q-overflow">+${rows.length - 50} more</div>` : "";
    const label = QUADRANT_LABELS[q];
    return `<div class="gmail-crm-q gmail-crm-q-${q}">
  <div class="gmail-crm-q-header">
    <h3>${label.title}</h3>
    <span class="gmail-crm-q-sub">${label.subtitle}</span>
    <span class="gmail-crm-q-count">${rows.length}</span>
  </div>
  <ul class="gmail-crm-q-list">${items}</ul>
  ${overflow}
</div>`;
  };
  return `# Quadrants

<div class="gmail-crm-q-grid">
  <div class="gmail-crm-q-axis-y-top">ACTIVE</div>
  <div class="gmail-crm-q-axis-y-bottom">DORMANT</div>
  <div class="gmail-crm-q-axis-x-left">STRONG</div>
  <div class="gmail-crm-q-axis-x-right">WEAK</div>
${cell("nurture")}
${cell("developing")}
${cell("re-engage")}
${cell("deprioritize")}
</div>

${buckets.suppressed.length > 0 ? `
<details><summary>Suppressed \u2014 ${buckets.suppressed.length} (human override)</summary>

${cell("suppressed")}
</details>
` : ""}

> Sorted by combined score within each quadrant. Top 50 per cell. \u2605 = boosted by swipe.
`;
}
function escapeHtml(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// src/main.ts
var STARTUP_SYNC_DELAY_MS = 6e4;
var SCORING_BATCH_SIZE = 50;
var INCREMENTAL_BATCH_SIZE = 500;
var SCORE_DRIFT_THRESHOLD = 3;
var GmailCrmPlugin = class extends import_obsidian14.Plugin {
  constructor() {
    super(...arguments);
    this.settings = DEFAULT_SETTINGS;
    this.contactIndex = null;
    this.messageCache = null;
    /** Address -> contact map for getContactByEmail; rebuilt when the index is replaced. */
    this.contactLookup = null;
    this.contactLookupSource = null;
    this.intelligenceReady = false;
    this.intelligenceNotes = null;
    this.intelligenceNotesLoad = null;
    this.syncInterval = null;
    this.stalenessInterval = null;
    this.oauthInProgress = false;
    /** Scored snapshot from the last staleness update, reused by the manual push command. */
    this.lastScoredPages = null;
  }
  async onload() {
    this.registerView(PEOPLE_GRAPH_VIEW, (leaf) => new PeopleGraphView(leaf, () => graphViewUrl(this.settings.graphPushUrl)));
    await this.loadSettings();
    this.intelligence = new IntelligenceStore(this.app.vault.adapter, (0, import_obsidian14.normalizePath)(`${this.app.vault.configDir}/plugins/gmail-crm/people-intelligence.json`));
    try {
      await this.intelligence.load();
      this.intelligenceReady = true;
    } catch (error) {
      new import_obsidian14.Notice(`People intelligence: ${String(error)}`);
    }
    this.registerView(PEOPLE_INTELLIGENCE_VIEW, (leaf) => new PeopleIntelligenceView(leaf, (refreshNotes) => this.loadIntelligenceWorkspace(refreshNotes), {
      save: () => this.intelligence.save(),
      openNote: (path) => {
        void this.app.workspace.openLinkText(path, "", true);
      }
    }));
    this.addCommand({ id: "people-intelligence", name: "Open people intelligence", callback: () => {
      void this.openIntelligence();
    } });
    this.addRibbonIcon("users", "People intelligence", () => {
      void this.openIntelligence();
    });
    this.addCommand({ id: "link-granola-meetings", name: "Link Granola meetings to people", callback: () => {
      void this.linkGranolaMeetings(true);
    } });
    this.addCommand({ id: "open-pre-meeting-brief", name: "Open pre-meeting brief", callback: () => {
      void this.buildPreMeetingBrief(true);
    } });
    const relink = (0, import_obsidian14.debounce)(() => {
      void this.linkGranolaMeetings(false);
    }, 3e3, true);
    this.registerEvent(this.app.metadataCache.on("changed", (_file, _data, cache) => {
      var _a;
      if ((_a = cache.frontmatter) == null ? void 0 : _a.granola_id) relink();
    }));
    this.gmailApi = new GmailApi(this.settings, async (patch) => {
      Object.assign(this.settings, patch);
      await this.saveSettings();
    });
    this.addCommand({
      id: "open",
      name: "Open contact base",
      callback: () => {
        void this.createBase();
      }
    });
    this.addCommand({
      id: "sync",
      name: "Sync contacts",
      callback: () => {
        void this.syncContacts();
      }
    });
    this.addCommand({
      id: "full-sync",
      name: "Full re-sync (clear cache)",
      callback: () => {
        void this.fullResync();
      }
    });
    this.addCommand({
      id: "enrich-all-people",
      name: "Enrich all people",
      callback: () => {
        void this.enrichAllPeople();
      }
    });
    this.addCommand({
      id: "enrich-current-person",
      name: "Enrich current person",
      checkCallback: (checking) => {
        const file = this.app.workspace.getActiveFile();
        if (!file || !file.path.startsWith((0, import_obsidian14.normalizePath)(this.settings.peopleFolder))) {
          return false;
        }
        if (!checking) {
          const name = file.basename.replace(/^p-\s*/, "");
          void this.enrichSinglePerson(name);
        }
        return true;
      }
    });
    this.addCommand({
      id: "map-relationships",
      name: "Map relationships only (no AI)",
      callback: () => {
        void this.enrichAllPeople(true);
      }
    });
    this.addCommand({
      id: "fetch-contact-photos",
      name: "Fetch contact photos from Google Contacts",
      callback: () => {
        void this.fetchContactPhotos();
      }
    });
    this.addCommand({
      id: "sync-calendar",
      name: "Sync calendar meeting data",
      callback: () => {
        void this.syncCalendar();
      }
    });
    this.addCommand({
      id: "update-staleness",
      name: "Update staleness scores",
      callback: () => {
        void this.updateStaleness();
      }
    });
    this.addCommand({
      id: "push-scores",
      name: "Push scores to endpoint",
      callback: () => {
        void this.pushScoresToEndpoint();
      }
    });
    this.addCommand({
      id: "push-people-graph",
      name: "Push people graph to web",
      callback: () => {
        void this.pushPeopleGraph();
      }
    });
    this.addCommand({
      id: "view-people-graph",
      name: "View people graph",
      callback: () => {
        void this.viewPeopleGraph();
      }
    });
    this.addCommand({
      id: "rescore-all",
      name: "Rescore all contacts (full rebuild)",
      callback: () => {
        void this.rescoreAllContacts();
      }
    });
    this.addCommand({
      id: "review-merge-queue",
      name: "Review merge queue",
      callback: () => {
        void this.reviewMergeQueue();
      }
    });
    this.addCommand({
      id: "create-base-view",
      name: "Create contact base view",
      callback: () => {
        void this.createBase();
      }
    });
    this.addSettingTab(new GmailCrmSettingTab(this.app, this));
    await this.loadContactIndex();
    await this.loadMessageCache();
    if (this.settings.refreshToken) {
      this.startAutoSync();
      this.resetStalenessTimer();
      this.scheduleOverdueSync();
    }
  }
  /**
   * The interval timer only fires after a full interval of continuous uptime and
   * restarts from zero on every load, so on a machine that is restarted — or
   * where Obsidian is opened briefly — a long cadence never fires at all. Catch
   * up on startup instead, using the persisted completion time.
   */
  scheduleOverdueSync() {
    const intervalMs = this.settings.syncIntervalMinutes * 6e4;
    const elapsed = Date.now() - this.settings.lastSyncAt;
    if (elapsed < intervalMs) return;
    const timer = window.setTimeout(() => {
      void this.syncContacts();
    }, STARTUP_SYNC_DELAY_MS);
    this.registerInterval(timer);
  }
  onunload() {
    if (this.syncInterval !== null) {
      window.clearInterval(this.syncInterval);
    }
    if (this.stalenessInterval !== null) {
      window.clearInterval(this.stalenessInterval);
    }
  }
  async loadSettings() {
    var _a;
    const data = (_a = await this.loadData()) != null ? _a : {};
    const legacy = [
      ["betaworksOsUrl", "scorePushUrl"],
      ["betaworksPartnerEmail", "scorePushEmail"],
      ["betaworksSalienceKey", "scorePushApiKey"]
    ];
    let migrated = false;
    for (const [oldKey, newKey] of legacy) {
      if (oldKey in data) {
        if (!(newKey in data)) data[newKey] = data[oldKey];
        delete data[oldKey];
        migrated = true;
      }
    }
    this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
    if (migrated) await this.saveSettings();
    setScoringDebug(this.settings.debugScoring);
  }
  async saveSettings() {
    var _a;
    await this.saveData(this.settings);
    (_a = this.gmailApi) == null ? void 0 : _a.updateSettings(this.settings);
    setScoringDebug(this.settings.debugScoring);
  }
  getEffectiveClientId() {
    if (this.settings.useCustomOAuth && this.settings.clientId) {
      return this.settings.clientId;
    }
    return SHARED_CLIENT_ID;
  }
  getEffectiveClientSecret() {
    if (this.settings.useCustomOAuth && this.settings.clientSecret) {
      return this.settings.clientSecret;
    }
    return SHARED_CLIENT_SECRET;
  }
  async startOAuthFlow() {
    if (this.oauthInProgress) {
      new import_obsidian14.Notice("Google sign-in is already in progress.");
      return;
    }
    this.oauthInProgress = true;
    try {
      const state = (0, import_crypto2.randomBytes)(32).toString("hex");
      const authUrl = this.gmailApi.getAuthUrl(state);
      const codePromise = startOAuthCallbackServer(state);
      void import_electron2.shell.openExternal(authUrl);
      new import_obsidian14.Notice("Opening browser for authorization...");
      const code = await codePromise;
      await this.gmailApi.exchangeCode(code);
      new import_obsidian14.Notice("Gmail connected successfully!");
      this.startAutoSync();
      await this.syncContacts();
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      new import_obsidian14.Notice(`Gmail auth failed: ${msg}`);
    } finally {
      this.oauthInProgress = false;
    }
  }
  startAutoSync() {
    if (this.syncInterval !== null) {
      window.clearInterval(this.syncInterval);
    }
    this.syncInterval = window.setInterval(
      () => {
        void this.syncContacts();
      },
      this.settings.syncIntervalMinutes * 6e4
    );
    this.registerInterval(this.syncInterval);
  }
  resetStalenessTimer() {
    if (this.stalenessInterval !== null) {
      window.clearInterval(this.stalenessInterval);
      this.stalenessInterval = null;
    }
    const hours = this.settings.stalenessUpdateInterval;
    if (hours > 0) {
      this.stalenessInterval = window.setInterval(
        () => {
          void this.updateStaleness();
        },
        hours * 36e5
      );
      this.registerInterval(this.stalenessInterval);
    }
  }
  async syncContacts() {
    if (!this.settings.refreshToken) {
      new import_obsidian14.Notice("Connect your account first in plugin settings");
      return;
    }
    const notice = new import_obsidian14.Notice("Syncing contacts...", 0);
    try {
      const isIncremental = !!(this.contactIndex && this.messageCache);
      const result = await this.gmailApi.buildContactIndex(
        this.settings.maxResults,
        (done, total) => {
          const prefix = isIncremental ? "Incremental sync" : "Full sync";
          notice.setMessage(`${prefix}... ${done}/${total} new messages`);
        },
        this.contactIndex,
        this.messageCache,
        // Progressive checkpoint every 2000 messages: flush to disk only, so a
        // crash mid-sync doesn't lose progress. Page writing and scoring are
        // derived from the index and run once after the sync instead — doing
        // them per checkpoint meant a large mailbox triggered dozens of full
        // scoring passes over every contact.
        async (checkpointIndex, checkpointCache) => {
          this.contactIndex = checkpointIndex;
          this.messageCache = checkpointCache;
          await this.saveContactIndex();
          await this.saveMessageCache();
          const count = Object.keys(checkpointIndex.contacts).length;
          console.debug(`[People Data Sync] Checkpoint: ${count} contacts saved to disk`);
        },
        async (events) => {
          if (this.intelligenceReady) await this.intelligence.record(events);
        }
      );
      this.contactIndex = result.index;
      this.messageCache = result.cache;
      await this.saveContactIndex();
      await this.saveMessageCache();
      if (this.settings.createContactNotes) {
        await this.writeContactNotes();
      }
      const contactCount = Object.keys(this.contactIndex.contacts).length;
      notice.setMessage(`Synced ${contactCount} contacts \u2014 syncing calendar...`);
      try {
        await syncCalendarData(
          this.settings,
          this.contactIndex.contacts,
          this.contactIndex.userEmail,
          async (events) => {
            if (this.intelligenceReady) await this.intelligence.replaceCalendar(events);
          }
        );
        await this.saveContactIndex();
      } catch (e) {
        const calMsg = e instanceof Error ? e.message : String(e);
        if (calMsg.includes("401") || calMsg.includes("403")) {
          new import_obsidian14.Notice("Calendar sync needs re-authentication. Disconnect and reconnect in settings to grant calendar access.");
        } else {
          console.warn(`[People Data Sync] Calendar sync skipped: ${calMsg}`);
        }
      }
      this.settings.lastSyncAt = Date.now();
      await this.saveSettings();
      if (this.settings.fetchContactPhotos) {
        notice.setMessage(`Synced ${contactCount} contacts \u2014 fetching photos...`);
        try {
          const r = await syncContactPhotos(this.settings, this.contactIndex.contacts, (m) => notice.setMessage(m));
          await this.saveContactIndex();
          console.debug(`[People Data Sync] Photos: ${r.withPhoto} of ${r.checked} contacts have a photo`);
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          if (msg.includes("401") || msg.includes("403")) {
            new import_obsidian14.Notice("Contact photos need re-authentication. Disconnect and reconnect in settings to grant contacts access.");
          } else {
            console.warn(`[People Data Sync] Photo sync skipped: ${msg}`);
          }
        }
      }
      await this.enrichAllPeople(true);
      notice.setMessage(`Synced ${contactCount} contacts \u2014 updating scores...`);
      if (this.settings.autoUpdateStaleness) {
        await this.updateStaleness();
        await this.refreshBaseView();
        await this.refreshQuadrantView();
        notice.setMessage(`Synced ${contactCount} contacts \u2014 scores updated`);
      } else {
        notice.setMessage(`Synced ${contactCount} contacts`);
      }
      await this.linkGranolaMeetings(false);
      await this.buildPreMeetingBrief(false);
      window.setTimeout(() => notice.hide(), 3e3);
      if (this.settings.enrichOnSync) {
        await this.enrichAllPeople();
      }
    } catch (e) {
      notice.hide();
      const msg = e instanceof Error ? e.message : String(e);
      new import_obsidian14.Notice(`Sync failed: ${msg}`);
    }
  }
  async fullResync() {
    this.messageCache = null;
    this.contactIndex = null;
    new import_obsidian14.Notice("Cache cleared \u2014 running full re-sync...");
    await this.syncContacts();
  }
  async syncCalendar() {
    if (!this.settings.refreshToken) {
      new import_obsidian14.Notice("Connect your account first in plugin settings");
      return;
    }
    if (!this.contactIndex) {
      new import_obsidian14.Notice("No contact index found. Run a contact sync first.");
      return;
    }
    const notice = new import_obsidian14.Notice("Syncing calendar meeting data...", 0);
    try {
      await syncCalendarData(
        this.settings,
        this.contactIndex.contacts,
        this.contactIndex.userEmail,
        async (events) => {
          if (this.intelligenceReady) await this.intelligence.replaceCalendar(events);
        }
      );
      await this.saveContactIndex();
      await this.linkGranolaMeetings(false);
      await this.buildPreMeetingBrief(false);
      const withCal = Object.values(this.contactIndex.contacts).filter((c) => {
        var _a;
        return ((_a = c.calendarMeetings) != null ? _a : 0) > 0;
      }).length;
      notice.setMessage(`Calendar sync complete \u2014 ${withCal} contacts have meeting data`);
      window.setTimeout(() => notice.hide(), 3e3);
    } catch (e) {
      notice.hide();
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes("401") || msg.includes("403")) {
        new import_obsidian14.Notice("Calendar sync needs re-authentication. Disconnect and reconnect in settings to grant calendar access.");
      } else {
        new import_obsidian14.Notice(`Calendar sync failed: ${msg}`);
      }
    }
  }
  async fetchContactPhotos() {
    var _a;
    if (!this.settings.refreshToken) {
      new import_obsidian14.Notice("Connect your account first in plugin settings");
      return;
    }
    if (!this.contactIndex) {
      new import_obsidian14.Notice("No contact index found. Run a contact sync first.");
      return;
    }
    const notice = new import_obsidian14.Notice("Fetching contact photos...", 0);
    try {
      await ((_a = this.gmailApi) == null ? void 0 : _a.ensureFreshToken());
      const r = await syncContactPhotos(this.settings, this.contactIndex.contacts, (m) => notice.setMessage(m));
      await this.saveContactIndex();
      notice.setMessage(`Photos: ${r.withPhoto} of ${r.checked} contacts have one, ${r.withOrg} have a title or company. Writing to pages...`);
      await this.updateStaleness();
      window.setTimeout(() => notice.hide(), 6e3);
    } catch (e) {
      notice.hide();
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.includes("401") || msg.includes("403")) {
        new import_obsidian14.Notice("Contact photos need re-authentication. Disconnect and reconnect in settings to grant contacts access.");
      } else {
        new import_obsidian14.Notice(`Photo sync failed: ${msg}`);
      }
    }
  }
  async openIntelligence() {
    const existing = this.app.workspace.getLeavesOfType(PEOPLE_INTELLIGENCE_VIEW)[0];
    const leaf = existing != null ? existing : this.app.workspace.getLeaf("tab");
    if (!existing) await leaf.setViewState({ type: PEOPLE_INTELLIGENCE_VIEW, active: true });
    await this.app.workspace.revealLeaf(leaf);
  }
  async loadIntelligenceWorkspace(refreshNotes = true) {
    var _a, _b, _c, _d;
    if (!this.intelligenceReady) throw new Error("The local intelligence file could not be read. Existing data has been preserved; repair it and reload the plugin.");
    if (!this.intelligenceNotes || refreshNotes) {
      (_a = this.intelligenceNotesLoad) != null ? _a : this.intelligenceNotesLoad = (async () => {
        const engine = new RelationshipEngine(this.app.vault, this.settings.peopleFolder);
        const pages = await engine.loadPeoplePages();
        const notes2 = [];
        for (const page of Object.values(pages)) {
          for (const email of page.emails) notes2.push({ email, text: page.content, path: page.path });
        }
        this.intelligenceNotes = notes2;
        return notes2;
      })().finally(() => {
        this.intelligenceNotesLoad = null;
      });
      await this.intelligenceNotesLoad;
    }
    const notes = (_b = this.intelligenceNotes) != null ? _b : [];
    const indexPath = this.getIndexPath();
    const index = await this.app.vault.adapter.exists(indexPath) ? JSON.parse(await this.app.vault.adapter.read(indexPath)) : (_c = this.contactIndex) != null ? _c : { schemaVersion: 1, userEmail: "", lastSync: "", contacts: {}, edges: [] };
    (_d = index.edges) != null ? _d : index.edges = [];
    return { index, notes, state: this.intelligence.state };
  }
  async loadContactIndex() {
    var _a, _b, _c;
    const path = this.getIndexPath();
    try {
      if (!await this.app.vault.adapter.exists(path)) return;
      const content = await this.app.vault.adapter.read(path);
      const parsed = JSON.parse(content);
      this.contactIndex = {
        ...parsed,
        schemaVersion: (_a = parsed.schemaVersion) != null ? _a : CONTACT_INDEX_SCHEMA_VERSION,
        contacts: (_b = parsed.contacts) != null ? _b : {},
        edges: (_c = parsed.edges) != null ? _c : []
      };
    } catch (e) {
    }
  }
  async saveContactIndex() {
    var _a, _b;
    if (!this.contactIndex) return;
    this.contactIndex.schemaVersion = CONTACT_INDEX_SCHEMA_VERSION;
    (_b = (_a = this.contactIndex).edges) != null ? _b : _a.edges = [];
    const path = this.getIndexPath();
    const content = JSON.stringify(this.contactIndex);
    await this.app.vault.adapter.write((0, import_obsidian14.normalizePath)(path), content);
    for (const leaf of this.app.workspace.getLeavesOfType(PEOPLE_INTELLIGENCE_VIEW)) {
      if (leaf.view instanceof PeopleIntelligenceView) void leaf.view.refresh(false);
    }
  }
  getIndexPath() {
    return (0, import_obsidian14.normalizePath)(
      `${this.app.vault.configDir}/plugins/gmail-crm/contact-index.json`
    );
  }
  getCachePath() {
    return (0, import_obsidian14.normalizePath)(
      `${this.app.vault.configDir}/plugins/gmail-crm/message-cache.json`
    );
  }
  getMergeQueuePath() {
    return (0, import_obsidian14.normalizePath)(
      `${this.app.vault.configDir}/plugins/gmail-crm/merge-queue.json`
    );
  }
  async loadMergeQueue() {
    const path = this.getMergeQueuePath();
    try {
      if (!await this.app.vault.adapter.exists(path)) {
        return { schemaVersion: 1, candidates: [] };
      }
      const content = await this.app.vault.adapter.read(path);
      return JSON.parse(content);
    } catch (e) {
      return { schemaVersion: 1, candidates: [] };
    }
  }
  async loadMessageCache() {
    const path = this.getCachePath();
    try {
      if (!await this.app.vault.adapter.exists(path)) return;
      const content = await this.app.vault.adapter.read(path);
      this.messageCache = JSON.parse(content);
    } catch (e) {
    }
  }
  async saveMessageCache() {
    if (!this.messageCache) return;
    const path = this.getCachePath();
    const content = JSON.stringify(this.messageCache);
    await this.app.vault.adapter.write((0, import_obsidian14.normalizePath)(path), content);
  }
  async writeContactNotes() {
    if (!this.contactIndex) return;
    const folder = (0, import_obsidian14.normalizePath)(this.settings.contactNotesFolder);
    if (!this.app.vault.getAbstractFileByPath(folder)) {
      try {
        await this.app.vault.createFolder(folder);
      } catch (e) {
      }
    }
    const existingPages = /* @__PURE__ */ new Map();
    const folderObj = this.app.vault.getAbstractFileByPath(folder);
    if (folderObj instanceof import_obsidian14.TFolder) {
      for (const child of folderObj.children) {
        if (child instanceof import_obsidian14.TFile && child.extension === "md") {
          const pageName = child.basename.replace(/^p-\s*/, "").toLowerCase();
          existingPages.set(pageName, child);
        }
      }
    }
    for (const contact of Object.values(this.contactIndex.contacts)) {
      const safeName = contact.name.replace(/[\\/:*?"<>|]/g, "_");
      const notePath = (0, import_obsidian14.normalizePath)(`${folder}/p- ${safeName}.md`);
      const existingFile = existingPages.get(contact.name.toLowerCase());
      const content = contactNoteContent(contact);
      if (existingFile) {
        continue;
      }
      const noteFile = this.app.vault.getAbstractFileByPath(notePath);
      if (noteFile instanceof import_obsidian14.TFile) {
        continue;
      }
      try {
        await this.app.vault.create(notePath, content);
      } catch (e) {
      }
    }
  }
  extractUserNotes(content) {
    const marker = "## Notes";
    const idx = content.indexOf(marker);
    if (idx === -1) return "";
    const afterMarker = content.slice(idx + marker.length);
    return afterMarker.trimStart();
  }
  async openContactNote(contact) {
    const safeName = contact.name.replace(/[\\/:*?"<>|]/g, "_");
    const notePath = (0, import_obsidian14.normalizePath)(
      `${this.settings.contactNotesFolder}/${safeName}.md`
    );
    const file = this.app.vault.getAbstractFileByPath(notePath);
    if (file instanceof import_obsidian14.TFile) {
      await this.app.workspace.getLeaf().openFile(file);
    } else {
      new import_obsidian14.Notice(`No note found for ${contact.name}. Run sync first.`);
    }
  }
  async enrichAllPeople(skipAi = false) {
    var _a, _b, _c;
    const engine = new RelationshipEngine(this.app.vault, this.settings.peopleFolder);
    const notice = new import_obsidian14.Notice("Loading people pages...", 0);
    try {
      const pages = await engine.loadPeoplePages();
      const count = Object.keys(pages).length;
      notice.setMessage(`Found ${count} people. Building relationship graph...`);
      const graph = engine.buildGraph(pages, this.contactIndex);
      const connected = Object.values(graph).filter((edges) => edges.length > 0).length;
      notice.setMessage(`Graph: ${connected}/${count} connected. Enriching...`);
      if (skipAi && this.contactIndex) {
        for (const [name, page] of Object.entries(pages)) {
          const contact = this.getContactForPage(page);
          if (contact) contact.connections = (_b = (_a = graph[name]) == null ? void 0 : _a.length) != null ? _b : 0;
        }
        this.contactIndex.edges = this.buildContactEdges(pages, graph);
        await this.saveContactIndex();
      }
      let harper = null;
      if (!skipAi) {
        if (!this.settings.anthropicApiKey) {
          notice.hide();
          new import_obsidian14.Notice("Set your API key in plugin settings first.");
          return;
        }
        harper = new HarperSkill(
          this.settings.anthropicApiKey,
          this.settings.harperModel,
          this.settings.vaultOwnerName
        );
      }
      let done = 0;
      for (const [name, page] of Object.entries(pages)) {
        done++;
        notice.setMessage(`Enriching ${done}/${count}: ${name}...`);
        const relationships = (_c = graph[name]) != null ? _c : [];
        const file = this.app.vault.getAbstractFileByPath(page.path);
        if (!(file instanceof import_obsidian14.TFile)) continue;
        if (harper) {
          try {
            const rewritten = await harper.rewritePersonPage(name, page, relationships, pages);
            await this.app.vault.modify(file, rewritten);
          } catch (e) {
            const msg = e instanceof Error ? e.message : String(e);
            console.error(`Harper skill failed for ${name}: ${msg}`);
            new import_obsidian14.Notice(`Failed on ${name}: ${msg}`);
          }
        } else {
          const relLines = relationships.map(
            (r) => `- [[p- ${r.target}]] \u2014 ${r.type.replace(/_/g, " ")}: ${r.context}`
          );
          const relSection = relLines.length > 0 ? relLines.join("\n") : "- No mapped relationships yet.";
          const currentContent = await this.app.vault.read(file);
          const content = currentContent.replace(
            /\n## Relationships\n[\s\S]*?(?=\n## |\s*$)/,
            ""
          );
          const updated = content.trimEnd() + `

## Relationships
${relSection}
`;
          if (updated !== currentContent) await this.app.vault.modify(file, updated);
        }
      }
      notice.setMessage(`Enriched ${count} people pages!`);
      window.setTimeout(() => notice.hide(), 3e3);
    } catch (e) {
      notice.hide();
      const msg = e instanceof Error ? e.message : String(e);
      new import_obsidian14.Notice(`Enrichment failed: ${msg}`);
    }
  }
  async enrichSinglePerson(name) {
    var _a;
    const engine = new RelationshipEngine(this.app.vault, this.settings.peopleFolder);
    const notice = new import_obsidian14.Notice(`Enriching ${name}...`, 0);
    try {
      const pages = await engine.loadPeoplePages();
      if (!pages[name]) {
        notice.hide();
        new import_obsidian14.Notice(`Person "${name}" not found in people pages.`);
        return;
      }
      const graph = engine.buildGraph(pages, this.contactIndex);
      const relationships = (_a = graph[name]) != null ? _a : [];
      if (!this.settings.anthropicApiKey) {
        notice.hide();
        new import_obsidian14.Notice("Set your API key in plugin settings first.");
        return;
      }
      const harper = new HarperSkill(
        this.settings.anthropicApiKey,
        this.settings.harperModel,
        this.settings.vaultOwnerName
      );
      const rewritten = await harper.rewritePersonPage(name, pages[name], relationships, pages);
      const file = this.app.vault.getAbstractFileByPath(pages[name].path);
      if (file instanceof import_obsidian14.TFile) {
        await this.app.vault.modify(file, rewritten);
      }
      notice.setMessage(`Enriched ${name}!`);
      window.setTimeout(() => notice.hide(), 3e3);
    } catch (e) {
      notice.hide();
      const msg = e instanceof Error ? e.message : String(e);
      new import_obsidian14.Notice(`Enrichment failed: ${msg}`);
    }
  }
  /** Load people pages, build the graph, and score every page without writing anything. */
  async computeScoredPages() {
    const engine = new RelationshipEngine(this.app.vault, this.settings.peopleFolder);
    const pages = await engine.loadPeoplePages();
    const graph = engine.buildGraph(pages, this.contactIndex);
    return Object.entries(pages).map(([name, page]) => {
      var _a;
      return {
        page,
        staleness: computeStaleness(page, (_a = graph[name]) != null ? _a : [])
      };
    });
  }
  async rescoreAllContacts(options = {}) {
    var _a;
    const { push = true } = options;
    const engine = new RelationshipEngine(this.app.vault, this.settings.peopleFolder);
    const fm = new FrontmatterManager(this.app.vault, this.settings.companiesFolder);
    const notice = new import_obsidian14.Notice("Computing staleness scores...", 0);
    try {
      const pages = await engine.loadPeoplePages();
      const count = Object.keys(pages).length;
      const graph = engine.buildGraph(pages, this.contactIndex);
      const scoreUpdatedAt = (/* @__PURE__ */ new Date()).toISOString();
      let done = 0;
      let staleCount = 0;
      const scoredPages = [];
      for (const [name, page] of Object.entries(pages)) {
        done++;
        const relationships = (_a = graph[name]) != null ? _a : [];
        const staleness = computeStaleness(page, relationships);
        scoredPages.push({ page, staleness });
        this.updateContactScore(page, staleness, scoreUpdatedAt, relationships);
        if (staleness.label === "stale" || staleness.label === "dormant") {
          staleCount++;
        }
        const file = this.app.vault.getAbstractFileByPath(page.path);
        if (file instanceof import_obsidian14.TFile) {
          const updated = await fm.updateFrontmatter(
            file,
            page,
            staleness,
            relationships,
            page.content
          );
          const contact = this.getContactForPage(page);
          if (contact == null ? void 0 : contact.canonicalId) {
            await fm.setCanonicalLink(
              file,
              {
                canonicalId: contact.canonicalId,
                aliases: contact.aliases,
                syncedAt: contact.lastCanonicalSync
              },
              updated
            );
          }
        }
        if (done % SCORING_BATCH_SIZE === 0) {
          notice.setMessage(`Scoring ${done}/${count}...`);
          await new Promise((resolve) => window.setTimeout(resolve, 0));
        }
      }
      if (this.contactIndex) {
        this.contactIndex.edges = this.buildContactEdges(pages, graph);
        await this.saveContactIndex();
      }
      this.settings.lastScoredAt = Date.now();
      await this.saveSettings();
      notice.setMessage(`Scored ${count} contacts \u2014 ${staleCount} going stale`);
      this.lastScoredPages = scoredPages;
      if (push && this.settings.autoPushScores && this.settings.scorePushUrl && this.settings.scorePushEmail && this.settings.scorePushApiKey) {
        try {
          const pushed = await pushScores(
            {
              url: this.settings.scorePushUrl,
              ownerEmail: this.settings.scorePushEmail,
              apiKey: this.settings.scorePushApiKey
            },
            scoredPages
          );
          notice.setMessage(`Scored ${count} contacts \u2014 pushed ${pushed} to endpoint`);
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          console.error("[People Data Sync] score push failed", e);
          new import_obsidian14.Notice(`Score push failed: ${msg}`);
        }
      }
      window.setTimeout(() => notice.hide(), 4e3);
    } catch (e) {
      notice.hide();
      const msg = e instanceof Error ? e.message : String(e);
      new import_obsidian14.Notice(`Staleness update failed: ${msg}`);
    }
  }
  async pushScoresToEndpoint() {
    var _a;
    if (!this.settings.scorePushUrl || !this.settings.scorePushEmail || !this.settings.scorePushApiKey) {
      new import_obsidian14.Notice("Set the score push endpoint URL, email, and API key in settings first");
      return;
    }
    const notice = new import_obsidian14.Notice("Pushing scores...", 0);
    try {
      const scoredPages = (_a = this.lastScoredPages) != null ? _a : await this.computeScoredPages();
      const pushed = await pushScores(
        {
          url: this.settings.scorePushUrl,
          ownerEmail: this.settings.scorePushEmail,
          apiKey: this.settings.scorePushApiKey
        },
        scoredPages
      );
      notice.setMessage(`Pushed ${pushed} contacts`);
      window.setTimeout(() => notice.hide(), 4e3);
    } catch (e) {
      notice.hide();
      const msg = e instanceof Error ? e.message : String(e);
      new import_obsidian14.Notice(`Score push failed: ${msg}`);
    }
  }
  async viewPeopleGraph() {
    var _a;
    const url = graphViewUrl(this.settings.graphPushUrl);
    if (!url) {
      new import_obsidian14.Notice("Enter a valid HTTP or HTTPS graph URL in plugin settings.");
      return;
    }
    const workspace = this.app.workspace;
    const leaf = (_a = workspace.getLeavesOfType(PEOPLE_GRAPH_VIEW)[0]) != null ? _a : workspace.getLeaf("tab");
    await leaf.setViewState({ type: PEOPLE_GRAPH_VIEW, active: true });
    await workspace.revealLeaf(leaf);
  }
  async pushPeopleGraph() {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k;
    if (!this.settings.graphPushUrl || !this.settings.graphPushToken) {
      new import_obsidian14.Notice("Set the graph URL and push token in settings first (mint the token on the graph page)");
      return;
    }
    if (!this.settings.graphPushSalt) {
      this.settings.graphPushSalt = generateGraphSalt();
      await this.saveSettings();
    }
    const notice = new import_obsidian14.Notice("Pushing people graph...", 0);
    try {
      const engine = new RelationshipEngine(this.app.vault, this.settings.peopleFolder);
      const pages = await engine.loadPeoplePages();
      const graph = engine.buildGraph(pages, this.contactIndex);
      const contacts = [];
      for (const [name, page] of Object.entries(pages)) {
        const email = this.getEmailForPage(page);
        if (!email) continue;
        contacts.push({
          email,
          name,
          company: (_d = (_c = (_a = this.getContactByEmail(email)) == null ? void 0 : _a.company) != null ? _c : (_b = this.getContactByEmail(email)) == null ? void 0 : _b.orgName) != null ? _d : null,
          role: (_g = (_e = this.getContactByEmail(email)) == null ? void 0 : _e.role) != null ? _g : (_f = this.getContactByEmail(email)) == null ? void 0 : _f.orgTitle,
          photoUrl: (_h = this.getContactByEmail(email)) == null ? void 0 : _h.photoUrl,
          lastContact: (_j = (_i = page.gmailStats) == null ? void 0 : _i.lastContact) != null ? _j : null,
          measuredContact: page.gmailStats ? { version: 1, sent: page.gmailStats.sentCount, received: page.gmailStats.receivedCount, lastEmail: page.gmailStats.lastContact || null, meetings: 0, lastMeeting: null } : null,
          staleness: computeStaleness(page, (_k = graph[name]) != null ? _k : [])
        });
      }
      const edges = this.buildContactEdges(pages, graph);
      let themeCandidates = [];
      try {
        const workspace = await this.loadIntelligenceWorkspace(false);
        const candidatePages = [];
        for (const page of Object.values(pages)) {
          const file = this.app.vault.getAbstractFileByPath(page.path);
          if (!(file instanceof import_obsidian14.TFile) || !Number.isFinite(file.stat.mtime)) continue;
          candidatePages.push({ ...page, modifiedAt: new Date(file.stat.mtime).toISOString() });
        }
        themeCandidates = await buildLocalThemeCandidates(candidatePages, workspace.state.events);
      } catch (e) {
        themeCandidates = [];
      }
      const matching = await fetchMatchingWorkspaces({ url: this.settings.graphPushUrl, token: this.settings.graphPushToken });
      const payload = await buildGraphPayload(contacts, edges, this.settings.graphPushSalt, themeCandidates, matching);
      const pushed = await pushGraphToWeb(
        { url: this.settings.graphPushUrl, token: this.settings.graphPushToken },
        payload
      );
      const pruned = contacts.length - pushed.nodes;
      notice.setMessage(
        pruned > 0 ? `Pushed your ${pushed.nodes} most-connected people (${pruned} excluded by publication size limits), ${pushed.edges} connections, ${payload.themes.length} themes \u2014 open ${this.settings.graphPushUrl} to view` : `Pushed ${pushed.nodes} people, ${pushed.edges} connections, ${payload.themes.length} themes \u2014 open ${this.settings.graphPushUrl} to view`
      );
      window.setTimeout(() => notice.hide(), 6e3);
    } catch (e) {
      notice.hide();
      const msg = e instanceof Error ? e.message : String(e);
      new import_obsidian14.Notice(`People graph push failed: ${msg}`);
    }
  }
  /**
   * Incremental pass. The swipe deck and CLI read contact-index.json, not the
   * vault, so every contact is rescored and the index stays exact; what gets
   * skipped is the page write, which is where the cost lives. Scoring runs off
   * the index alone — no page reads, no graph rebuild — so a 23k-contact vault
   * costs a few thousand file reads instead of 23k.
   */
  async updateStaleness() {
    var _a;
    this.lastScoredPages = null;
    if (!this.contactIndex) {
      new import_obsidian14.Notice("No contact index yet \u2014 run a sync first.");
      return;
    }
    if (this.settings.lastScoredAt === 0) {
      new import_obsidian14.Notice("First scoring run \u2014 doing a full rebuild, then incremental from here.");
      await this.rescoreAllContacts();
      return;
    }
    const fm = new FrontmatterManager(this.app.vault, this.settings.companiesFolder);
    const notice = new import_obsidian14.Notice("Computing staleness scores...", 0);
    try {
      const filesByName = this.buildPeoplePageMap();
      const contacts = Object.values(this.contactIndex.contacts);
      const count = contacts.length;
      const scoreUpdatedAt = (/* @__PURE__ */ new Date()).toISOString();
      const lastScoredAt = this.settings.lastScoredAt;
      let done = 0;
      let rewritten = 0;
      for (const contact of contacts) {
        done++;
        const page = this.synthesizePage(contact);
        const relationships = new Array((_a = contact.connections) != null ? _a : 0);
        const previous = contact.score;
        const staleness = computeStaleness(page, relationships);
        this.updateContactScore(page, staleness, scoreUpdatedAt, relationships);
        const file = this.lookupPeoplePage(filesByName, contact);
        if (file && this.needsPageRewrite(previous, staleness, file, lastScoredAt, contact.photoUpdatedAt)) {
          const content = await this.app.vault.read(file);
          const updated = await fm.updateFrontmatter(
            file,
            page,
            staleness,
            relationships,
            content
          );
          if (contact.canonicalId) {
            await fm.setCanonicalLink(
              file,
              {
                canonicalId: contact.canonicalId,
                aliases: contact.aliases,
                syncedAt: contact.lastCanonicalSync
              },
              updated
            );
          }
          rewritten++;
        }
        if (done % INCREMENTAL_BATCH_SIZE === 0) {
          notice.setMessage(`Scoring ${done}/${count}...`);
          await new Promise((resolve) => window.setTimeout(resolve, 0));
        }
      }
      await this.saveContactIndex();
      this.settings.lastScoredAt = Date.now();
      await this.saveSettings();
      notice.setMessage(
        `Scored ${count.toLocaleString()} contacts \u2014 ${rewritten.toLocaleString()} pages updated`
      );
      window.setTimeout(() => notice.hide(), 4e3);
    } catch (e) {
      notice.hide();
      const msg = e instanceof Error ? e.message : String(e);
      new import_obsidian14.Notice(`Staleness update failed: ${msg}`);
    }
  }
  /**
   * Name -> file over the people folder, from Obsidian's in-memory file list.
   * Deliberately does not read any file: reading 23k pages is the cost this
   * whole path exists to avoid.
   */
  buildPeoplePageMap() {
    const files = /* @__PURE__ */ new Map();
    const folder = this.app.vault.getAbstractFileByPath(
      (0, import_obsidian14.normalizePath)(this.settings.peopleFolder)
    );
    if (!(folder instanceof import_obsidian14.TFolder)) return files;
    for (const child of folder.children) {
      if (!(child instanceof import_obsidian14.TFile) || child.extension !== "md") continue;
      if (child.basename === "_Quadrants" || child.basename === "Quadrants") continue;
      const name = child.basename.replace(/^p-\s*/, "").toLowerCase();
      if (!files.has(name)) files.set(name, child);
    }
    return files;
  }
  lookupPeoplePage(files, contact) {
    var _a, _b;
    const name = (_a = contact.name) == null ? void 0 : _a.trim().toLowerCase();
    if (!name) return null;
    const direct = files.get(name);
    if (direct) return direct;
    const safe = name.replace(/[\\/:*?"<>|]/g, "_");
    return (_b = files.get(safe)) != null ? _b : null;
  }
  /**
   * Page frontmatter is only worth rewriting when a reader would see a
   * different value, or when the user has edited the page since the scores in
   * it were written and it may no longer agree with the index.
   */
  needsPageRewrite(previous, staleness, file, lastScoredAt, photoUpdatedAt) {
    if ((photoUpdatedAt != null ? photoUpdatedAt : 0) > lastScoredAt) return true;
    if (!previous) return true;
    if (previous.label !== staleness.label) return true;
    if (previous.quadrant !== staleness.quadrant) return true;
    if (file.stat.mtime > lastScoredAt) return true;
    const moved = (before, after) => Math.abs(after - before) >= SCORE_DRIFT_THRESHOLD;
    return moved(previous.staleness, staleness.score) || moved(previous.combined, staleness.combinedScore) || moved(previous.strength, staleness.strengthScore) || moved(previous.momentum, staleness.momentumScore);
  }
  /**
   * A PersonPage carrying just what scoring and frontmatter writing read off
   * the index. Body-derived fields (wiki links, meetings, role, introducer)
   * would require reading the file, so they stay empty; see the class comment
   * on updateStaleness for why that trade is worth it.
   */
  synthesizePage(contact) {
    var _a, _b, _c;
    return {
      name: contact.name,
      path: "",
      content: "",
      wikiLinks: [],
      email: contact.email,
      emails: contact.email ? [contact.email.toLowerCase()] : [],
      role: null,
      introducer: null,
      meetings: [],
      howKnown: null,
      keyContext: null,
      gmailStats: {
        photoUrl: contact.photoUrl,
        totalExchanges: contact.totalExchanges,
        sentCount: contact.sentCount,
        receivedCount: contact.receivedCount,
        lastContact: contact.lastContact,
        firstContact: contact.firstContact,
        subjects: (_a = contact.subjects) != null ? _a : [],
        lastSubject: (_b = contact.lastSubject) != null ? _b : "",
        domain: (_c = contact.domain) != null ? _c : "",
        threadCount: contact.threadCount,
        maxThreadDepth: contact.maxThreadDepth,
        backAndForthThreads: contact.backAndForthThreads,
        rsvpOnlyThreads: contact.rsvpOnlyThreads,
        lastThreadDepth: contact.lastThreadDepth,
        calendarMeetings: contact.calendarMeetings,
        calendarAccepted: contact.calendarAccepted,
        calendarLastMeeting: contact.calendarLastMeeting,
        calendarOrganizedByThem: contact.calendarOrganizedByThem,
        calendarMeetingsLast90d: contact.calendarMeetingsLast90d,
        openCount: contact.openCount,
        lastOpenAt: contact.lastOpenAt,
        openEngagement: contact.openEngagement
      }
    };
  }
  updateContactScore(page, staleness, updatedAt, relationships) {
    const contact = this.getContactForPage(page);
    if (!contact) return;
    const roleCompany = this.parseRoleCompany(page.role);
    if (roleCompany.role) contact.role = roleCompany.role;
    if (roleCompany.company) {
      contact.company = roleCompany.company;
    } else if (!contact.company) {
      const inferred = this.inferCompanyFromDomain(contact.domain);
      if (inferred) contact.company = inferred;
    }
    contact.score = {
      depth: staleness.relationshipDepth,
      recency: staleness.relationshipRecency,
      combined: staleness.combinedScore,
      quadrant: staleness.quadrant,
      strength: staleness.strengthScore,
      momentum: staleness.momentumScore,
      staleness: staleness.score,
      label: staleness.label,
      updatedAt
    };
    contact.relationshipDepth = staleness.relationshipDepth;
    contact.relationshipRecency = staleness.relationshipRecency;
    contact.combinedScore = staleness.combinedScore;
    contact.quadrant = staleness.quadrant;
    contact.connections = relationships.length;
  }
  buildContactEdges(pages, graph) {
    var _a, _b, _c, _d;
    const edges = /* @__PURE__ */ new Map();
    for (const [sourceName, relationships] of Object.entries(graph)) {
      const sourcePage = pages[sourceName];
      if (!sourcePage) continue;
      const sourceEmail = this.getEmailForPage(sourcePage);
      if (!sourceEmail) continue;
      for (const relationship of relationships) {
        const targetPage = pages[relationship.target];
        if (!targetPage) continue;
        const targetEmail = this.getEmailForPage(targetPage);
        if (!targetEmail || targetEmail === sourceEmail) continue;
        const sourceScore = (_b = (_a = this.getContactByEmail(sourceEmail)) == null ? void 0 : _a.score) == null ? void 0 : _b.combined;
        const targetScore = (_d = (_c = this.getContactByEmail(targetEmail)) == null ? void 0 : _c.score) == null ? void 0 : _d.combined;
        const scoreParts = [sourceScore, targetScore].filter(
          (score) => typeof score === "number"
        );
        const combinedScore = scoreParts.length > 0 ? Math.round(scoreParts.reduce((sum, score) => sum + score, 0) / scoreParts.length) : 0;
        const key = `${sourceEmail}->${targetEmail}:${relationship.type}:${relationship.context}`;
        edges.set(key, {
          sourceEmail,
          sourceName,
          targetEmail,
          targetName: relationship.target,
          type: relationship.type,
          context: relationship.context,
          combinedScore,
          sourceScore,
          targetScore
        });
      }
    }
    return Array.from(edges.values()).sort((a, b) => {
      if (b.combinedScore !== a.combinedScore) {
        return b.combinedScore - a.combinedScore;
      }
      return `${a.sourceName}:${a.targetName}`.localeCompare(`${b.sourceName}:${b.targetName}`);
    });
  }
  /**
   * Links Granola meeting notes and people: attendees from the matching Calendar meeting (same
   * start and title), else the note's attendee_emails. Creates people pages for attendees who
   * have none (when contact notes are on), rewrites the plugin-managed `## Granola meetings`
   * section of people pages, and sets each Granola note's `people:` frontmatter list. That key is
   * the only thing written into Granola notes, and a note is written only when it changes.
   */
  async linkGranolaMeetings(announce) {
    var _a, _b, _c, _d, _e;
    if (!this.contactIndex) {
      if (announce) new import_obsidian14.Notice("No contact index found. Run a contact sync first.");
      return;
    }
    try {
      const { notes, links, identity, owner } = this.granolaContext(this.contactIndex.contacts, this.contactIndex.userEmail);
      const engine = new RelationshipEngine(this.app.vault, this.settings.peopleFolder);
      const pagesByEmail = (pages2) => {
        const map = /* @__PURE__ */ new Map();
        for (const page of Object.values(pages2)) {
          const email2 = this.getEmailForPage(page);
          if (email2 && !map.has(email2)) map.set(email2, page);
        }
        return map;
      };
      let pages = await engine.loadPeoplePages();
      let pageByEmail = pagesByEmail(pages);
      let created = 0;
      if (this.settings.createContactNotes) {
        const folder = (0, import_obsidian14.normalizePath)(this.settings.contactNotesFolder);
        const existing = new Set(this.app.vault.getFiles().map((f) => f.path));
        const plans = pagesToCreate(links.attendees, identity, new Set(pageByEmail.keys()), existing, folder);
        if (plans.length && !this.app.vault.getAbstractFileByPath(folder)) await this.app.vault.createFolder(folder);
        for (const plan of plans) {
          try {
            await this.app.vault.create((0, import_obsidian14.normalizePath)(plan.path), plan.content);
            created++;
          } catch (e) {
          }
        }
        if (created) {
          pages = await engine.loadPeoplePages();
          pageByEmail = pagesByEmail(pages);
        }
      }
      let written = 0;
      for (const page of Object.values(pages)) {
        const email2 = this.getEmailForPage(page);
        const lines = (_b = (_a = email2 ? links.meetings.get(email2) : void 0) == null ? void 0 : _a.map((m) => m.line)) != null ? _b : [];
        const file = this.app.vault.getAbstractFileByPath(page.path);
        if (!(file instanceof import_obsidian14.TFile)) continue;
        const current = await this.app.vault.read(file);
        const next = granolaSection(current, lines);
        if (next === current) continue;
        await this.app.vault.modify(file, next);
        written++;
      }
      let notesWritten = 0;
      for (const note of notes) {
        const names = /* @__PURE__ */ new Set(), emails = /* @__PURE__ */ new Set();
        for (const a of (_c = links.attendees.get(note.path)) != null ? _c : []) {
          const primary = (_e = (_d = identity.get(a.email)) == null ? void 0 : _d.contact.email.toLowerCase()) != null ? _e : a.email;
          if (owner.has(primary)) continue;
          const page = pageByEmail.get(primary);
          if (page) names.add(page.path.split("/").pop().replace(/\.md$/, ""));
          else emails.add(a.email);
        }
        const file = this.app.vault.getAbstractFileByPath(note.path);
        if (!(file instanceof import_obsidian14.TFile)) continue;
        const current = await this.app.vault.read(file);
        const next = withPeopleFrontmatter(current, [...names], [...emails]);
        if (next === current) continue;
        await this.app.vault.modify(file, next);
        notesWritten++;
      }
      if (this.intelligenceReady) await this.intelligence.replaceGranola(links.events);
      const { calendar, email, unlinked } = links.stats;
      console.debug(`[People Data Sync] Granola: ${notes.length} notes, ${calendar} via calendar, ${email} via attendee emails, ${unlinked} unlinked; ${created} people pages created, ${written} people pages and ${notesWritten} Granola notes updated`);
      if (announce) new import_obsidian14.Notice(`Granola meetings: ${calendar + email} of ${notes.length} notes linked; ${created} people pages created; ${written} people pages and ${notesWritten} notes updated`);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.warn(`[People Data Sync] Granola linking skipped: ${msg}`);
      if (announce) new import_obsidian14.Notice(`Granola linking failed: ${msg}`);
    }
  }
  /** Granola notes joined to people, with the identity map and owner addresses used for it. */
  granolaContext(contacts, userEmail) {
    const notes = this.app.vault.getMarkdownFiles().flatMap((file) => {
      var _a;
      const note = granolaNote(file.path, (_a = this.app.metadataCache.getFileCache(file)) == null ? void 0 : _a.frontmatter);
      return note ? [note] : [];
    });
    const identity = identityMap(Object.values(contacts).map((contact) => ({ contact, notes: [], events: [] })));
    const owner = ownerEmails(contacts, [userEmail, this.settings.scorePushEmail], this.settings.vaultOwnerName);
    const links = linkGranolaMeetings(notes, this.intelligenceReady ? this.intelligence.state.events : [], identity, owner);
    return { notes, links, identity, owner };
  }
  /**
   * Rebuilds the pre-meeting brief note: the next days' meetings from the calendar invite, each
   * with the open next steps from the last related Granola meeting (same calendar title, else the
   * same attendees), then each attendee's people page, last contact and nudge. The brief note is
   * the only file written.
   */
  async buildPreMeetingBrief(open) {
    var _a, _b, _c, _d, _e;
    if (!this.contactIndex || !this.settings.refreshToken) {
      if (open) new import_obsidian14.Notice("Connect your account and run a contact sync first.");
      return;
    }
    try {
      await ((_a = this.gmailApi) == null ? void 0 : _a.ensureFreshToken());
      const { notes, links, identity, owner } = this.granolaContext(this.contactIndex.contacts, this.contactIndex.userEmail);
      const meetings = upcomingMeetings(await fetchUpcomingInvites(this.settings, BRIEF_DAYS), owner);
      const pages = await new RelationshipEngine(this.app.vault, this.settings.peopleFolder).loadPeoplePages();
      const pageByEmail = /* @__PURE__ */ new Map();
      for (const page of Object.values(pages)) {
        const email = this.getEmailForPage(page);
        if (email && !pageByEmail.has(email)) pageByEmail.set(email, page);
      }
      const read = async (path2) => {
        const file = this.app.vault.getAbstractFileByPath(path2);
        return file instanceof import_obsidian14.TFile ? this.app.vault.cachedRead(file) : null;
      };
      const primaryOf = (email) => {
        var _a2, _b2;
        return (_b2 = (_a2 = identity.get(email)) == null ? void 0 : _a2.contact.email.toLowerCase()) != null ? _b2 : email;
      };
      const people = /* @__PURE__ */ new Map();
      for (const email of new Set(meetings.flatMap((m) => m.attendees))) {
        const person = identity.get(email);
        const page = pageByEmail.get(primaryOf(email));
        if (!page) continue;
        const pageFile = this.app.vault.getAbstractFileByPath(page.path);
        const nudge = pageFile instanceof import_obsidian14.TFile ? (_c = (_b = this.app.metadataCache.getFileCache(pageFile)) == null ? void 0 : _b.frontmatter) == null ? void 0 : _c.nudge : void 0;
        people.set(email, {
          name: page.name,
          page: page.path.replace(/\.md$/, ""),
          lastContact: (_d = person == null ? void 0 : person.contact.lastContact) != null ? _d : null,
          nudge: typeof nudge === "string" && nudge.trim() ? nudge.trim() : null
        });
      }
      const linked = /* @__PURE__ */ new Map();
      for (const [primary, list] of links.meetings) for (const m of list) linked.set(m.path, [...(_e = linked.get(m.path)) != null ? _e : [], primary]);
      const candidates = notes.flatMap((n) => {
        var _a2, _b2;
        const date = (_a2 = n.calendarStart) != null ? _a2 : n.created;
        return date ? [{ path: n.path, title: n.title, date, calendarTitle: n.calendarTitle, attendees: (_b2 = linked.get(n.path)) != null ? _b2 : [] }] : [];
      });
      const entries = [];
      for (const meeting of meetings) {
        const found = await relatedNextSteps({ ...meeting, attendees: meeting.attendees.map(primaryOf) }, candidates, read, this.settings.vaultOwnerName);
        entries.push({ meeting, steps: found ? { title: found.note.title, date: found.note.date.slice(0, 10), path: found.note.path.replace(/\.md$/, ""), steps: found.steps } : null });
      }
      const path = (0, import_obsidian14.normalizePath)(this.settings.briefPath || "Pre-meeting brief.md");
      const content = renderBrief(entries, people, /* @__PURE__ */ new Date());
      const existing = this.app.vault.getAbstractFileByPath(path);
      if (existing instanceof import_obsidian14.TFile) {
        await this.app.vault.modify(existing, content);
      } else {
        const folder = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : "";
        if (folder && !this.app.vault.getAbstractFileByPath(folder)) await this.app.vault.createFolder(folder);
        await this.app.vault.create(path, content);
      }
      console.debug(`[People Data Sync] Brief: ${meetings.length} meetings, ${people.size} attendees with people pages`);
      if (open) await this.app.workspace.openLinkText(path, "", true);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.warn(`[People Data Sync] Pre-meeting brief skipped: ${msg}`);
      if (open) new import_obsidian14.Notice(`Pre-meeting brief failed: ${msg}`);
    }
  }
  getContactForPage(page) {
    const email = this.getEmailForPage(page);
    if (!email) return null;
    return this.getContactByEmail(email);
  }
  getEmailForPage(page) {
    const candidates = [...page.emails];
    if (page.email && !candidates.includes(page.email)) {
      candidates.unshift(page.email);
    }
    for (const email of candidates) {
      const contact = this.getContactByEmail(email);
      if (contact) return contact.email.toLowerCase();
    }
    const fallback = candidates.find((email) => email.includes("@"));
    return fallback ? fallback.toLowerCase() : null;
  }
  getContactByEmail(email) {
    var _a, _b;
    if (!this.contactIndex) return null;
    const lower = email.toLowerCase();
    const direct = this.contactIndex.contacts[lower];
    if (direct) return direct;
    if (!this.contactLookup || this.contactLookupSource !== this.contactIndex.contacts) {
      this.rebuildContactLookup();
    }
    return (_b = (_a = this.contactLookup) == null ? void 0 : _a.get(lower)) != null ? _b : null;
  }
  /**
   * Maps every known address (primary + aliases) to its contact. First writer
   * wins, matching the original scan order so lookups resolve identically.
   */
  rebuildContactLookup() {
    var _a, _b, _c, _d, _e, _f;
    const lookup = /* @__PURE__ */ new Map();
    for (const contact of Object.values((_b = (_a = this.contactIndex) == null ? void 0 : _a.contacts) != null ? _b : {})) {
      const primary = (_c = contact.email) == null ? void 0 : _c.toLowerCase();
      if (primary && !lookup.has(primary)) lookup.set(primary, contact);
      for (const alias of (_d = contact.aliases) != null ? _d : []) {
        const key = alias == null ? void 0 : alias.toLowerCase();
        if (key && !lookup.has(key)) lookup.set(key, contact);
      }
    }
    this.contactLookup = lookup;
    this.contactLookupSource = (_f = (_e = this.contactIndex) == null ? void 0 : _e.contacts) != null ? _f : null;
  }
  parseRoleCompany(role) {
    if (!role) return { role: null, company: null };
    const roleParts = role.split(/\s+at\s+|\s+@\s+/i);
    if (roleParts.length === 2) {
      return {
        role: roleParts[0].trim() || null,
        company: roleParts[1].trim() || null
      };
    }
    const ofMatch = role.match(/^(founder|co[-\s]?founder|owner|principal|partner|managing partner|ceo|cto|cpo|coo|president)\s+of\s+(.+)$/i);
    if (ofMatch) {
      return {
        role: ofMatch[1].trim() || null,
        company: ofMatch[2].trim() || null
      };
    }
    return { role: role.trim() || null, company: null };
  }
  inferCompanyFromDomain(domain) {
    if (!domain) return null;
    const generic = /* @__PURE__ */ new Set([
      "gmail.com",
      "yahoo.com",
      "hotmail.com",
      "outlook.com",
      "icloud.com",
      "aol.com",
      "protonmail.com",
      "me.com",
      "live.com",
      "mail.com"
    ]);
    if (generic.has(domain)) return null;
    const raw = domain.split(".")[0];
    if (!raw) return null;
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  }
  async reviewMergeQueue() {
    var _a;
    const queue = await this.loadMergeQueue();
    const candidates = (_a = queue.candidates) != null ? _a : [];
    const pending = candidates.filter((candidate) => candidate.status === "pending");
    const applied = candidates.filter((candidate) => candidate.status === "applied");
    const dismissed = candidates.filter((candidate) => candidate.status === "dismissed");
    const lines = [
      "---",
      "title: Merge Queue",
      "type: crm_merge_queue",
      `queue_size: ${candidates.length}`,
      `pending: ${pending.length}`,
      `applied: ${applied.length}`,
      `dismissed: ${dismissed.length}`,
      `updated: ${(/* @__PURE__ */ new Date()).toISOString()}`,
      "---",
      "",
      "# Merge Queue",
      "",
      `Queue size: **${candidates.length}**`,
      `Pending: **${pending.length}**`,
      `Applied: **${applied.length}**`,
      `Dismissed: **${dismissed.length}**`,
      "",
      "## Pending",
      "",
      ...this.renderMergeCandidates(pending),
      "",
      "## Applied",
      "",
      ...this.renderMergeCandidates(applied),
      "",
      "## Dismissed",
      "",
      ...this.renderMergeCandidates(dismissed),
      "",
      "## Source",
      "",
      `Cache: \`${this.getIndexPath()}\``,
      `Queue: \`${this.getMergeQueuePath()}\``,
      ""
    ];
    const folder = (0, import_obsidian14.normalizePath)(this.settings.peopleFolder);
    if (!this.app.vault.getAbstractFileByPath(folder)) {
      try {
        await this.app.vault.createFolder(folder);
      } catch (e) {
      }
    }
    const path = (0, import_obsidian14.normalizePath)(`${folder}/_Merge Queue.md`);
    const content = lines.join("\n");
    const file = this.app.vault.getAbstractFileByPath(path);
    if (file instanceof import_obsidian14.TFile) {
      await this.app.vault.modify(file, content);
      await this.app.workspace.getLeaf().openFile(file);
    } else {
      await this.app.vault.create(path, content);
      const created = this.app.vault.getAbstractFileByPath(path);
      if (created instanceof import_obsidian14.TFile) {
        await this.app.workspace.getLeaf().openFile(created);
      }
    }
    new import_obsidian14.Notice(`Merge queue: ${pending.length} pending, ${applied.length} applied, ${dismissed.length} dismissed`);
  }
  renderMergeCandidates(candidates) {
    var _a, _b;
    if (candidates.length === 0) return ["No merge candidates."];
    const rows = [
      "| Status | Primary | Merged | Canonical ID | Action | Source |",
      "| --- | --- | --- | --- | --- | --- |"
    ];
    for (const candidate of candidates) {
      const primary = this.getContactByEmail(candidate.aEmail);
      const merged = this.getContactByEmail(candidate.bEmail);
      const canonicalId = (_b = (_a = primary == null ? void 0 : primary.canonicalId) != null ? _a : merged == null ? void 0 : merged.canonicalId) != null ? _b : "";
      rows.push([
        this.escapeTableCell(candidate.status),
        this.mergeCandidateCell(candidate.aName, candidate.aEmail),
        this.mergeCandidateCell(candidate.bName, candidate.bEmail),
        canonicalId ? `\`${this.escapeTableCell(canonicalId)}\`` : "",
        this.mergeCandidateActionCell(candidate),
        this.escapeTableCell(candidate.source)
      ].join(" | ").replace(/^/, "| ").replace(/$/, " |"));
    }
    return rows;
  }
  mergeCandidateCell(name, email) {
    var _a;
    const contact = this.getContactByEmail(email);
    const aliases = ((_a = contact == null ? void 0 : contact.aliases) == null ? void 0 : _a.length) ? `<br>Aliases: ${contact.aliases.map((alias) => this.escapeTableCell(alias)).join(", ")}` : "";
    return `${this.escapeTableCell(name || (contact == null ? void 0 : contact.name) || email)}<br><code>${this.escapeTableCell(email)}</code>${aliases}`;
  }
  mergeCandidateActionCell(candidate) {
    const a = this.escapeTableCell(candidate.aEmail);
    const b = this.escapeTableCell(candidate.bEmail);
    if (candidate.status === "pending") {
      return [
        `Apply: <code>bin/peoplegraph apply-merge ${a} ${b}</code>`,
        `Dismiss: <code>bin/peoplegraph dismiss-merge ${a} ${b} --reason not_duplicate</code>`
      ].join("<br>");
    }
    if (candidate.status === "dismissed") {
      const reason = candidate.dismissReason ? `<br>Reason: ${this.escapeTableCell(candidate.dismissReason)}` : "";
      return `Reopen: <code>bin/peoplegraph propose-merge ${a} ${b}</code>${reason}`;
    }
    return "";
  }
  escapeTableCell(value) {
    return value.replace(/\|/g, "\\|").replace(/\n/g, " ");
  }
  async createBase() {
    try {
      const basePath = await createBaseView(this.app.vault, this.settings.peopleFolder);
      new import_obsidian14.Notice(`CRM Base created at ${basePath}`);
      const file = this.app.vault.getAbstractFileByPath(basePath);
      if (file instanceof import_obsidian14.TFile) {
        await this.app.workspace.getLeaf().openFile(file);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      new import_obsidian14.Notice(`Failed to create Base: ${msg}`);
    }
  }
  async refreshBaseView() {
    try {
      await createBaseView(this.app.vault, this.settings.peopleFolder);
    } catch (e) {
    }
  }
  async refreshQuadrantView() {
    try {
      await writeQuadrantView(this.app.vault, this.settings.peopleFolder, this.app.fileManager);
    } catch (e) {
      console.warn("[People Data Sync] Quadrant view write failed", e);
    }
  }
  async createQuadrantView() {
    try {
      const path = await writeQuadrantView(this.app.vault, this.settings.peopleFolder, this.app.fileManager);
      new import_obsidian14.Notice(`Quadrant view written to ${path}`);
      const file = this.app.vault.getAbstractFileByPath(path);
      if (file instanceof import_obsidian14.TFile) {
        await this.app.workspace.getLeaf().openFile(file);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      new import_obsidian14.Notice(`Failed to write quadrant view: ${msg}`);
    }
  }
};
