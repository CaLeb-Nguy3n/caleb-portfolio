(() => {
  "use strict";

  const EMAIL = "calebnguyen_contact@exeguard.click";
  const GH_REPO = "neyuki-lang/neyuki";
  const GH_USER = "CaLeb-Nguy3n";
  const GH_CACHE_KEY = "cn-neyuki-gh-v1";
  const GH_CACHE_TTL_MS = 3 * 60 * 1000;

  const root = document.documentElement;
  const themeMeta = document.getElementById("meta-theme-color");
  const schemeMeta = document.getElementById("meta-color-scheme");
  const themeToggle = document.getElementById("theme-toggle");
  const clockEl = document.getElementById("vn-clock");
  const toastEl = document.getElementById("toast");

  const cmdDialog = document.getElementById("command-dialog");
  const cmdInput = document.getElementById("cmd-input");
  const cmdList = document.getElementById("cmd-list");
  const cmdEmpty = document.getElementById("cmd-empty");
  const openCmdBtn = document.getElementById("open-command");
  const footerCmdBtn = document.getElementById("footer-command");
  const closeCmdBtn = document.getElementById("close-command");
  const cmdKbd = document.getElementById("cmd-kbd");
  const footerKbd = document.getElementById("footer-kbd");

  const avatarDialog = document.getElementById("avatar-dialog");
  const openAvatarBtn = document.getElementById("open-avatar");
  const closeAvatarBtn = document.getElementById("close-avatar");
  const bannerStage = document.getElementById("banner-stage");
  const bannerPlate = document.getElementById("banner-plate");
  const replayLayersBtn = document.getElementById("replay-layers");
  const split3dBtn = document.getElementById("toggle-split-3d");
  const bgBlurOrb = document.getElementById("cursor-blur-orb");
  const scrollProgressBar = document.getElementById("scroll-progress");
  const folioNav = document.getElementById("folio-nav");
  const navPillBg = document.getElementById("nav-pill-bg");
  const navLinks = folioNav ? Array.from(folioNav.querySelectorAll("a[data-section]")) : [];

  /* GitHub Elements */
  const ghSyncStatus = document.getElementById("gh-sync-status");
  const ghRefreshBtn = document.getElementById("gh-refresh");
  const ghRepoDesc = document.getElementById("gh-repo-desc");
  const ghLang = document.getElementById("gh-lang");
  const ghCounts = document.getElementById("gh-counts");
  const ghPushed = document.getElementById("gh-pushed");
  const ghActivityBars = document.getElementById("gh-activity-bars");
  const ghActivityReadout = document.getElementById("gh-activity-readout");
  const ghCommitsList = document.getElementById("gh-commits-list");
  const ghPrsList = document.getElementById("gh-prs-list");
  const ghErrorBanner = document.getElementById("gh-error-banner");
  const ghErrorMsg = document.getElementById("gh-error-msg");
  const filterPills = Array.from(document.querySelectorAll(".filter-pill"));

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  /* Platform-accurate shortcut label */
  const isApplePlatform = /Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent);
  if (!isApplePlatform) {
    if (cmdKbd) cmdKbd.textContent = "Ctrl\u00A0K";
    if (footerKbd) footerKbd.textContent = "Ctrl\u00A0K";
  }

  /* Live Toast Helper */
  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 2200);
  }

  /* Relative Time & Date Formatters (Intl) */
  const rtf =
    typeof Intl !== "undefined" && Intl.RelativeTimeFormat
      ? new Intl.RelativeTimeFormat("en", { numeric: "auto" })
      : null;

  const shortDateFmt = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  });

  const numFmt = new Intl.NumberFormat("en-US");

  function formatRelativeTime(isoString) {
    if (!isoString) return "—";
    const diffSec = Math.round((new Date(isoString).getTime() - Date.now()) / 1000);
    const abs = Math.abs(diffSec);
    if (!rtf) return isoString.slice(0, 10);
    if (abs < 60) return rtf.format(diffSec, "second");
    if (abs < 3600) return rtf.format(Math.round(diffSec / 60), "minute");
    if (abs < 86400) return rtf.format(Math.round(diffSec / 3600), "hour");
    if (abs < 2592000) return rtf.format(Math.round(diffSec / 86400), "day");
    return shortDateFmt.format(new Date(isoString));
  }

  /* Live Vietnam Local Clock */
  const vnFormatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Ho_Chi_Minh",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  function updateClock() {
    if (!clockEl) return;
    const now = new Date();
    clockEl.textContent = vnFormatter.format(now);
    clockEl.setAttribute("datetime", now.toISOString());
  }

  updateClock();
  window.setInterval(updateClock, 1000);

  /* Instant Light / Dark Theme Switching */
  function getTheme() {
    return root.getAttribute("data-theme") === "light" ? "light" : "dark";
  }

  function applyTheme(next, announce) {
    root.setAttribute("data-theme", next);
    if (themeMeta) {
      themeMeta.setAttribute("content", next === "light" ? "#f6f9fc" : "#0a0e13");
    }
    if (schemeMeta) {
      schemeMeta.setAttribute("content", next === "light" ? "only light" : "only dark");
    }
    if (themeToggle) {
      const isLight = next === "light";
      themeToggle.setAttribute(
        "aria-label",
        isLight ? "Switch to dark mode" : "Switch to light mode"
      );
      themeToggle.setAttribute("aria-pressed", String(isLight));
    }
    try {
      localStorage.setItem("cn-theme", next);
    } catch (_) {}
    if (announce) {
      showToast(next === "light" ? "Switched to light mode" : "Switched to dark mode");
    }
  }

  applyTheme(getTheme(), false);

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      applyTheme(getTheme() === "dark" ? "light" : "dark", true);
    });
  }

  /* Copy Email with Clipboard API + WebView Fallback */
  const copyButtons = Array.from(document.querySelectorAll(".copy-trigger"));
  const copyTimers = new WeakMap();

  async function copyEmail(sourceBtn) {
    let ok = false;
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(EMAIL);
        ok = true;
      } catch (_) {}
    }

    if (!ok) {
      const area = document.createElement("textarea");
      area.value = EMAIL;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        ok = document.execCommand("copy");
      } catch (_) {
        ok = false;
      }
      document.body.removeChild(area);
    }

    if (ok) {
      if (sourceBtn) {
        const label = sourceBtn.querySelector(".copy-label");
        const originalText = sourceBtn.dataset.originalLabel || (label ? label.textContent : "");
        sourceBtn.dataset.originalLabel = originalText;
        sourceBtn.classList.add("is-copied");
        if (label) label.textContent = "Copied";
        window.clearTimeout(copyTimers.get(sourceBtn));
        copyTimers.set(
          sourceBtn,
          window.setTimeout(() => {
            sourceBtn.classList.remove("is-copied");
            if (label) label.textContent = originalText;
          }, 2000)
        );
      }
      showToast("Copied " + EMAIL);
    } else {
      showToast("Copy unavailable — select " + EMAIL);
    }
  }

  copyButtons.forEach((btn) => {
    btn.addEventListener("click", () => copyEmail(btn));
  });

  /* ========================================================================
     Live GitHub Integration — neyuki-lang/neyuki
     ======================================================================== */
  let ghState = {
    repo: null,
    commits: [],
    pulls: [],
    filter: "all",
    fetchedAt: null,
  };

  function isCalebCommit(commitObj) {
    const login = commitObj && commitObj.author && commitObj.author.login ? commitObj.author.login : "";
    const name =
      commitObj && commitObj.commit && commitObj.commit.author && commitObj.commit.author.name
        ? commitObj.commit.author.name
        : "";
    return (
      login.toLowerCase() === GH_USER.toLowerCase() ||
      name.toLowerCase().includes("caleb")
    );
  }

  function isCalebPr(prObj) {
    const login = prObj && prObj.user && prObj.user.login ? prObj.user.login : "";
    return login.toLowerCase() === GH_USER.toLowerCase();
  }

  function buildPrIconSvg(kind) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("width", "12");
    svg.setAttribute("height", "12");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("fill", "none");
    svg.setAttribute("aria-hidden", "true");

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.6");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");

    if (kind === "merged") {
      path.setAttribute("d", "M4.5 3.5v9M4.5 5.5c0 2.5 7 2 7 5v2M11.5 3.5a1.5 1.5 0 1 0 0 3");
    } else if (kind === "open") {
      path.setAttribute("d", "M4.5 3.5v9M11.5 6.5v6M8.5 3.5h3v3");
    } else {
      path.setAttribute("d", "M4 4l8 8M12 4l-8 8");
    }
    svg.appendChild(path);
    return svg;
  }

  function renderRepoMeta(repo) {
    if (!repo) return;
    if (ghRepoDesc && repo.description) {
      ghRepoDesc.textContent = repo.description;
    }
    if (ghLang && repo.language) {
      ghLang.textContent = repo.language;
    }
    if (ghCounts) {
      const stars = typeof repo.stargazers_count === "number" ? numFmt.format(repo.stargazers_count) : "0";
      const forks = typeof repo.forks_count === "number" ? numFmt.format(repo.forks_count) : "0";
      ghCounts.textContent = `${stars} ★ / ${forks} forks`;
    }
    if (ghPushed && repo.pushed_at) {
      ghPushed.textContent = formatRelativeTime(repo.pushed_at);
    }
  }

  function renderActivityBars(commits) {
    if (!ghActivityBars || !ghActivityReadout) return;
    ghActivityBars.innerHTML = "";

    /* Build rolling 14-day UTC buckets ending at latest commit date or today */
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);
    const buckets = [];
    const bucketMap = new Map();

    for (let i = 13; i >= 0; i--) {
      const d = new Date(today.getTime() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const entry = {
        key,
        label: String(d.getUTCDate()).padStart(2, "0"),
        fullDate: shortDateFmt.format(d),
        total: 0,
        mine: 0,
      };
      buckets.push(entry);
      bucketMap.set(key, entry);
    }

    let total14d = 0;
    let mine14d = 0;
    commits.forEach((c) => {
      const iso = c && c.commit && c.commit.author ? c.commit.author.date : "";
      const key = iso ? iso.slice(0, 10) : "";
      const b = bucketMap.get(key);
      if (b) {
        b.total += 1;
        total14d += 1;
        if (isCalebCommit(c)) {
          b.mine += 1;
          mine14d += 1;
        }
      }
    });

    const maxTotal = Math.max(1, ...buckets.map((b) => b.total));
    const defaultSummary = `${numFmt.format(total14d)} commits in last 14 days (${numFmt.format(mine14d)} by ${GH_USER})`;
    ghActivityReadout.textContent = defaultSummary;

    buckets.forEach((b, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "activity-bar-btn";
      btn.style.setProperty("--bar-delay", idx * 28 + "ms");
      btn.setAttribute(
        "aria-label",
        `${b.fullDate}: ${b.total} commits, ${b.mine} by ${GH_USER}`
      );

      const track = document.createElement("span");
      track.className = "bar-track";

      const otherCount = b.total - b.mine;
      const otherPct = b.total > 0 ? Math.round((otherCount / maxTotal) * 100) : 0;
      const minePct = b.total > 0 ? Math.round((b.mine / maxTotal) * 100) : 0;

      if (otherPct > 0) {
        const segOther = document.createElement("span");
        segOther.className = "bar-seg-other";
        segOther.style.height = Math.max(6, otherPct) + "%";
        track.appendChild(segOther);
      }

      if (minePct > 0) {
        const segMe = document.createElement("span");
        segMe.className = "bar-seg-me";
        segMe.style.height = Math.max(6, minePct) + "%";
        track.appendChild(segMe);
      }

      const dayLabel = document.createElement("span");
      dayLabel.className = "bar-day-label";
      dayLabel.textContent = b.label;

      btn.appendChild(track);
      btn.appendChild(dayLabel);

      const showDay = () => {
        ghActivityBars.querySelectorAll(".activity-bar-btn.is-active").forEach((el) => {
          el.classList.remove("is-active");
        });
        btn.classList.add("is-active");
        ghActivityReadout.textContent = `${b.fullDate} — ${b.total} commit${b.total === 1 ? "" : "s"} (${b.mine} by ${GH_USER})`;
      };

      btn.addEventListener("mouseenter", showDay);
      btn.addEventListener("focus", showDay);
      btn.addEventListener("click", showDay);
      ghActivityBars.appendChild(btn);
    });

    ghActivityBars.addEventListener("mouseleave", () => {
      ghActivityBars.querySelectorAll(".activity-bar-btn.is-active").forEach((el) => {
        el.classList.remove("is-active");
      });
      ghActivityReadout.textContent = defaultSummary;
    });
  }

  function renderCommitsList() {
    if (!ghCommitsList) return;
    ghCommitsList.innerHTML = "";

    const source =
      ghState.filter === "mine"
        ? ghState.commits.filter(isCalebCommit)
        : ghState.commits;

    const visible = source.slice(0, 6);
    if (visible.length === 0) {
      const empty = document.createElement("li");
      empty.className = "gh-empty";
      empty.textContent = "No recent commits in this view.";
      ghCommitsList.appendChild(empty);
      return;
    }

    visible.forEach((c) => {
      const li = document.createElement("li");
      li.className = "gh-item";

      const a = document.createElement("a");
      a.className = "gh-item-link";
      a.href = c.html_url || `https://github.com/${GH_REPO}/commits`;
      a.target = "_blank";
      a.rel = "noopener noreferrer";

      const top = document.createElement("div");
      top.className = "gh-item-top";

      const title = document.createElement("span");
      title.className = "gh-item-title";
      const firstLine = (c.commit && c.commit.message ? c.commit.message : "Commit").split("\n")[0];
      title.textContent = firstLine;

      const sha = document.createElement("span");
      sha.className = "gh-sha";
      sha.setAttribute("translate", "no");
      sha.textContent = (c.sha || "").slice(0, 7);

      top.appendChild(title);
      top.appendChild(sha);

      const meta = document.createElement("div");
      meta.className = "gh-item-meta";

      const authorSpan = document.createElement("span");
      const login = (c.author && c.author.login) || (c.commit && c.commit.author && c.commit.author.name) || "contributor";
      authorSpan.setAttribute("translate", "no");
      authorSpan.textContent = "@" + login;
      if (isCalebCommit(c)) {
        authorSpan.className = "author-highlight";
      }

      const sep = document.createElement("span");
      sep.setAttribute("aria-hidden", "true");
      sep.textContent = "·";

      const timeSpan = document.createElement("span");
      timeSpan.textContent = formatRelativeTime(c.commit && c.commit.author ? c.commit.author.date : "");

      meta.appendChild(authorSpan);
      meta.appendChild(sep);
      meta.appendChild(timeSpan);

      a.appendChild(top);
      a.appendChild(meta);
      li.appendChild(a);
      ghCommitsList.appendChild(li);
    });
  }

  function renderPrsList() {
    if (!ghPrsList) return;
    ghPrsList.innerHTML = "";

    const source =
      ghState.filter === "mine"
        ? ghState.pulls.filter(isCalebPr)
        : ghState.pulls;

    const visible = source.slice(0, 6);
    if (visible.length === 0) {
      const empty = document.createElement("li");
      empty.className = "gh-empty";
      empty.textContent = "No recent pull requests in this view.";
      ghPrsList.appendChild(empty);
      return;
    }

    visible.forEach((pr) => {
      const li = document.createElement("li");
      li.className = "gh-item";

      const a = document.createElement("a");
      a.className = "gh-item-link";
      a.href = pr.html_url || `https://github.com/${GH_REPO}/pulls`;
      a.target = "_blank";
      a.rel = "noopener noreferrer";

      const top = document.createElement("div");
      top.className = "gh-item-top";

      const title = document.createElement("span");
      title.className = "gh-item-title";
      title.textContent = pr.title || `Pull Request #${pr.number}`;

      const stateKind = pr.merged_at ? "merged" : pr.state === "open" ? "open" : "closed";
      const badge = document.createElement("span");
      badge.className = `pr-badge pr-badge-${stateKind}`;
      badge.appendChild(buildPrIconSvg(stateKind));
      const badgeText = document.createElement("span");
      badgeText.textContent = stateKind.charAt(0).toUpperCase() + stateKind.slice(1);
      badge.appendChild(badgeText);

      top.appendChild(title);
      top.appendChild(badge);

      const meta = document.createElement("div");
      meta.className = "gh-item-meta";

      const numSpan = document.createElement("span");
      numSpan.className = "tabular";
      numSpan.textContent = `#${pr.number}`;

      const authorSpan = document.createElement("span");
      const login = (pr.user && pr.user.login) || "contributor";
      authorSpan.setAttribute("translate", "no");
      authorSpan.textContent = "@" + login;
      if (isCalebPr(pr)) {
        authorSpan.className = "author-highlight";
      }

      const sep1 = document.createElement("span");
      sep1.setAttribute("aria-hidden", "true");
      sep1.textContent = "·";

      const sep2 = document.createElement("span");
      sep2.setAttribute("aria-hidden", "true");
      sep2.textContent = "·";

      const timeSpan = document.createElement("span");
      timeSpan.textContent = formatRelativeTime(pr.updated_at || pr.created_at);

      meta.appendChild(numSpan);
      meta.appendChild(sep1);
      meta.appendChild(authorSpan);
      meta.appendChild(sep2);
      meta.appendChild(timeSpan);

      a.appendChild(top);
      a.appendChild(meta);
      li.appendChild(a);
      ghPrsList.appendChild(li);
    });
  }

  function renderAllGitHub() {
    renderRepoMeta(ghState.repo);
    renderActivityBars(ghState.commits);
    renderCommitsList();
    renderPrsList();
  }

  async function fetchGitHubData(forceFresh) {
    if (ghRefreshBtn) ghRefreshBtn.classList.add("is-loading");
    if (ghSyncStatus) ghSyncStatus.textContent = "Syncing with GitHub…";
    if (ghErrorBanner) ghErrorBanner.hidden = true;

    if (!forceFresh) {
      try {
        const cachedRaw = sessionStorage.getItem(GH_CACHE_KEY);
        if (cachedRaw) {
          const cached = JSON.parse(cachedRaw);
          if (cached && Date.now() - cached.fetchedAt < GH_CACHE_TTL_MS) {
            ghState.repo = cached.repo;
            ghState.commits = cached.commits || [];
            ghState.pulls = cached.pulls || [];
            ghState.fetchedAt = cached.fetchedAt;
            renderAllGitHub();
            if (ghSyncStatus) {
              ghSyncStatus.textContent = "Synced " + formatRelativeTime(new Date(cached.fetchedAt).toISOString());
            }
            if (ghRefreshBtn) ghRefreshBtn.classList.remove("is-loading");
            return;
          }
        }
      } catch (_) {}
    }

    const headers = { Accept: "application/vnd.github+json" };
    try {
      const [repoRes, commitsRes, pullsRes] = await Promise.all([
        fetch(`https://api.github.com/repos/${GH_REPO}`, { headers }),
        fetch(`https://api.github.com/repos/${GH_REPO}/commits?per_page=60`, { headers }),
        fetch(`https://api.github.com/repos/${GH_REPO}/pulls?state=all&sort=updated&direction=desc&per_page=10`, { headers }),
      ]);

      if (!repoRes.ok || !commitsRes.ok || !pullsRes.ok) {
        const statusCode = !repoRes.ok ? repoRes.status : !commitsRes.ok ? commitsRes.status : pullsRes.status;
        throw new Error(
          statusCode === 403
            ? "GitHub API rate limit reached for this network."
            : `GitHub API returned HTTP ${statusCode}.`
        );
      }

      const [repo, commits, pulls] = await Promise.all([
        repoRes.json(),
        commitsRes.json(),
        pullsRes.json(),
      ]);

      ghState.repo = repo;
      ghState.commits = Array.isArray(commits) ? commits : [];
      ghState.pulls = Array.isArray(pulls) ? pulls : [];
      ghState.fetchedAt = Date.now();

      try {
        sessionStorage.setItem(
          GH_CACHE_KEY,
          JSON.stringify({
            repo: ghState.repo,
            commits: ghState.commits,
            pulls: ghState.pulls,
            fetchedAt: ghState.fetchedAt,
          })
        );
      } catch (_) {}

      renderAllGitHub();
      if (ghSyncStatus) ghSyncStatus.textContent = "Live from GitHub";
      if (forceFresh) showToast("Refreshed neyuki-lang/neyuki activity");
    } catch (err) {
      if (ghErrorBanner) ghErrorBanner.hidden = false;
      if (ghErrorMsg) {
        ghErrorMsg.textContent =
          (err && err.message ? err.message : "Could not load live GitHub feed.") +
          " Open the repository directly or try Refresh.";
      }
      if (ghSyncStatus) ghSyncStatus.textContent = "Offline / Rate limited";
      if (ghCommitsList && ghState.commits.length === 0) {
        ghCommitsList.innerHTML = '<li class="gh-empty">Unavailable right now.</li>';
      }
      if (ghPrsList && ghState.pulls.length === 0) {
        ghPrsList.innerHTML = '<li class="gh-empty">Unavailable right now.</li>';
      }
      if (ghActivityReadout && ghState.commits.length === 0) {
        ghActivityReadout.textContent = "Activity chart unavailable offline.";
      }
    } finally {
      if (ghRefreshBtn) ghRefreshBtn.classList.remove("is-loading");
    }
  }

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const nextFilter = pill.getAttribute("data-filter") || "all";
      ghState.filter = nextFilter;
      filterPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-pressed", String(active));
      });
      renderCommitsList();
      renderPrsList();
    });
  });

  if (ghRefreshBtn) {
    ghRefreshBtn.addEventListener("click", () => fetchGitHubData(true));
  }

  fetchGitHubData(false);

  /* ========================================================================
     Spring-Physics Frosted Cursor Light Aura (Zero Particles, Pure GPU Silk)
     ======================================================================== */
  if (bgBlurOrb && !prefersReducedMotion.matches) {
    let vw = window.innerWidth || 800;
    let vh = window.innerHeight || 800;
    let tx = vw * 0.55;
    let ty = vh * 0.32;
    let x = tx;
    let y = ty;
    let vx = 0;
    let vy = 0;
    let pointerActive = false;
    let orbRaf = 0;

    window.addEventListener(
      "resize",
      () => {
        vw = window.innerWidth || 800;
        vh = window.innerHeight || 800;
      },
      { passive: true }
    );

    const aimOrb = (cx, cy) => {
      tx = cx;
      ty = cy;
      pointerActive = true;
    };

    window.addEventListener("pointermove", (e) => aimOrb(e.clientX, e.clientY), { passive: true });
    window.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches && e.touches[0]) aimOrb(e.touches[0].clientX, e.touches[0].clientY);
      },
      { passive: true }
    );
    window.addEventListener("pointerleave", () => {
      pointerActive = false;
    });

    function tickOrb(now) {
      orbRaf = 0;
      if (document.hidden) return;

      if (!pointerActive) {
        tx = vw * (0.52 + Math.sin(now * 0.00024) * 0.2);
        ty = vh * (0.35 + Math.cos(now * 0.00019) * 0.14);
      }

      /* Critically-damped spring follow (Apple fluid feel) */
      vx = (vx + (tx - x) * 0.032) * 0.84;
      vy = (vy + (ty - y) * 0.032) * 0.84;
      x += vx;
      y += vy;

      bgBlurOrb.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate3d(-50%, -50%, 0)`;
      orbRaf = window.requestAnimationFrame(tickOrb);
    }

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && !orbRaf) orbRaf = window.requestAnimationFrame(tickOrb);
    });

    orbRaf = window.requestAnimationFrame(tickOrb);
  }

  /* ========================================================================
     Reading Progress Hairline + Apple/Linear Sliding Nav Pill
     ======================================================================== */
  let progressRaf = 0;
  function updateScrollProgress() {
    progressRaf = 0;
    if (!scrollProgressBar) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    scrollProgressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  window.addEventListener(
    "scroll",
    () => {
      if (!progressRaf) progressRaf = window.requestAnimationFrame(updateScrollProgress);
    },
    { passive: true }
  );
  window.addEventListener("resize", updateScrollProgress, { passive: true });
  updateScrollProgress();

  let activeNavLink = null;

  function moveNavPill(linkEl) {
    if (!navPillBg || !folioNav) return;
    if (!linkEl) {
      navPillBg.classList.remove("is-visible");
      return;
    }
    const navRect = folioNav.getBoundingClientRect();
    const linkRect = linkEl.getBoundingClientRect();
    if (linkRect.width === 0) return;
    navPillBg.style.width = linkRect.width.toFixed(1) + "px";
    navPillBg.style.transform = `translate3d(${(linkRect.left - navRect.left).toFixed(1)}px, -50%, 0)`;
    navPillBg.classList.add("is-visible");
  }

  if (navLinks.length > 0 && "IntersectionObserver" in window) {
    const sections = navLinks
      .map((a) => ({ link: a, el: document.getElementById(a.getAttribute("data-section") || "") }))
      .filter((item) => item.el);

    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const match = sections.find((s) => s.el === entry.target);
            if (match) {
              activeNavLink = match.link;
              navLinks.forEach((a) => a.classList.toggle("is-active", a === activeNavLink));
              moveNavPill(activeNavLink);
            }
          }
        });
      },
      { rootMargin: "-25% 0px -55% 0px", threshold: 0 }
    );

    sections.forEach((s) => navObserver.observe(s.el));

    navLinks.forEach((link) => {
      link.addEventListener("mouseenter", () => moveNavPill(link));
      link.addEventListener("focus", () => moveNavPill(link));
    });

    if (folioNav) {
      folioNav.addEventListener("mouseleave", () => moveNavPill(activeNavLink));
    }

    window.addEventListener("resize", () => moveNavPill(activeNavLink), { passive: true });
  }

  /* Subtle Physical Magnetic Pull on Primary CTAs (Desktop Pointer-Fine Only) */
  if (hasFinePointer.matches && !prefersReducedMotion.matches) {
    document.querySelectorAll(".btn-primary").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const dx = ((e.clientX - r.left) / r.width - 0.5) * 8;
        const dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
        btn.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ========================================================================
     Slow 5-Layer Banner Choreography — Re-triggers EVERY Time You Scroll To It
     ======================================================================== */
  const bannerLayers = bannerStage
    ? Array.from(bannerStage.querySelectorAll(".banner-layer")).map((el) => ({
        el,
        img: el.querySelector(".banner-layer-img"),
        depth: parseFloat(el.getAttribute("data-depth") || "0"),
      }))
    : [];

  let isExploded = false;
  let pointerNx = 0;
  let pointerNy = 0;
  let targetScrollProgress = 0;
  let smoothScrollProgress = 0;
  let layerRafId = 0;

  function tickLayerParallax() {
    if (!bannerStage || prefersReducedMotion.matches || isExploded) {
      layerRafId = 0;
      return;
    }

    smoothScrollProgress += (targetScrollProgress - smoothScrollProgress) * 0.08;
    const settling = Math.abs(targetScrollProgress - smoothScrollProgress) > 0.002;

    bannerLayers.forEach(({ img, depth }) => {
      if (!img) return;
      const scrollShiftY = smoothScrollProgress * depth * 30;
      const scrollShiftX = smoothScrollProgress * depth * 10;
      const ptrX = pointerNx * depth * -22;
      const ptrY = pointerNy * depth * -22;
      img.style.setProperty("--lx", (scrollShiftX + ptrX).toFixed(2) + "px");
      img.style.setProperty("--ly", (scrollShiftY + ptrY).toFixed(2) + "px");
    });

    if (settling) {
      layerRafId = window.requestAnimationFrame(tickLayerParallax);
    } else {
      layerRafId = 0;
    }
  }

  function scheduleLayerUpdate() {
    if (!layerRafId && !isExploded && !prefersReducedMotion.matches) {
      layerRafId = window.requestAnimationFrame(tickLayerParallax);
    }
  }

  function computeScrollProgress() {
    if (!bannerStage) return;
    const rect = bannerStage.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const center = rect.top + rect.height * 0.5;
    const raw = (center - vh * 0.5) / (vh * 0.65);
    targetScrollProgress = Math.max(-1, Math.min(1, raw));
    scheduleLayerUpdate();
  }

  if (bannerStage) {
    if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
      /* Re-triggers the 5-layer entrance EVERY time the user scrolls to the banner (zero edge flicker) */
      const bannerObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (isExploded) return;
            if (entry.isIntersecting && entry.intersectionRatio >= 0.22) {
              bannerStage.classList.add("is-layered-in");
              computeScrollProgress();
            } else if (!entry.isIntersecting) {
              bannerStage.classList.remove("is-layered-in");
            }
          });
        },
        { threshold: [0, 0.22] }
      );
      bannerObserver.observe(bannerStage);
      window.addEventListener("scroll", computeScrollProgress, { passive: true });
      window.addEventListener("resize", computeScrollProgress, { passive: true });
    } else {
      bannerStage.classList.add("is-layered-in");
    }
  }

  if (replayLayersBtn && bannerStage) {
    replayLayersBtn.addEventListener("click", () => {
      if (isExploded && split3dBtn) {
        isExploded = false;
        bannerStage.classList.remove("is-exploded");
        split3dBtn.setAttribute("aria-pressed", "false");
        if (bannerPlate) bannerPlate.style.transform = "";
      }
      bannerStage.classList.remove("is-layered-in");
      void bannerStage.offsetWidth;
      window.requestAnimationFrame(() => {
        bannerStage.classList.add("is-layered-in");
        computeScrollProgress();
      });
    });
  }

  if (split3dBtn && bannerStage) {
    split3dBtn.addEventListener("click", () => {
      isExploded = !isExploded;
      bannerStage.classList.add("is-layered-in");
      bannerStage.classList.toggle("is-exploded", isExploded);
      split3dBtn.setAttribute("aria-pressed", String(isExploded));
      if (bannerPlate) bannerPlate.style.transform = "";
      if (isExploded) {
        bannerLayers.forEach(({ img }) => {
          if (img) {
            img.style.setProperty("--lx", "0px");
            img.style.setProperty("--ly", "0px");
          }
        });
        showToast("3D Split — 5 separated layers");
      } else {
        computeScrollProgress();
      }
    });
  }

  /* Cursor-Tracking Spotlight & Gentle 3D Art-Plate Tilt */
  if (hasFinePointer.matches) {
    const spotlightCards = document.querySelectorAll(".spotlight-card");
    spotlightCards.forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const rect = card.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        card.style.setProperty("--mx", x.toFixed(2) + "%");
        card.style.setProperty("--my", y.toFixed(2) + "%");
      });
    });

    if (bannerPlate && !prefersReducedMotion.matches) {
      let targetRx = 0;
      let targetRy = 0;
      let currRx = 0;
      let currRy = 0;
      let rafId = 0;

      function tickTilt() {
        if (isExploded) {
          rafId = 0;
          return;
        }
        currRx += (targetRx - currRx) * 0.1;
        currRy += (targetRy - currRy) * 0.1;

        if (Math.abs(targetRx - currRx) < 0.02 && Math.abs(targetRy - currRy) < 0.02) {
          currRx = targetRx;
          currRy = targetRy;
          bannerPlate.style.transform =
            currRx === 0 && currRy === 0
              ? ""
              : `rotateX(${currRx.toFixed(2)}deg) rotateY(${currRy.toFixed(2)}deg)`;
          rafId = 0;
          return;
        }

        bannerPlate.style.transform = `rotateX(${currRx.toFixed(2)}deg) rotateY(${currRy.toFixed(2)}deg)`;
        rafId = window.requestAnimationFrame(tickTilt);
      }

      bannerPlate.addEventListener("pointermove", (e) => {
        if (isExploded) return;
        const rect = bannerPlate.getBoundingClientRect();
        pointerNx = (e.clientX - rect.left) / rect.width - 0.5;
        pointerNy = (e.clientY - rect.top) / rect.height - 0.5;
        targetRx = -pointerNy * 7;
        targetRy = pointerNx * 7;
        scheduleLayerUpdate();
        if (!rafId) rafId = window.requestAnimationFrame(tickTilt);
      });

      bannerPlate.addEventListener("pointerleave", () => {
        pointerNx = 0;
        pointerNy = 0;
        targetRx = 0;
        targetRy = 0;
        scheduleLayerUpdate();
        if (!rafId) rafId = window.requestAnimationFrame(tickTilt);
      });
    }
  }

  /* Scroll Reveal — Re-triggers smoothly EVERY time a section scrolls into view */
  const revealEls = Array.from(document.querySelectorAll(".reveal, .reveal-cover"));
  if ("IntersectionObserver" in window && !prefersReducedMotion.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.04) {
            entry.target.classList.add("is-revealed");
          } else if (!entry.isIntersecting) {
            entry.target.classList.remove("is-revealed");
          }
        });
      },
      { threshold: [0, 0.04] }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-revealed"));
  }

  /* Command Menu */
  const commands = [
    {
      id: "cover",
      label: "Top — Magazine Cover",
      meta: "Spread",
      keywords: "top cover home hero caleb",
      run: () => jumpTo("#cover"),
    },
    {
      id: "story",
      label: "Read Profile & Story",
      meta: "Spread",
      keywords: "about profile story student vietnam",
      run: () => jumpTo("#story"),
    },
    {
      id: "neyuki",
      label: "View Neyuki Live Commits & PRs",
      meta: "GitHub",
      keywords: "neyuki github commits pull requests pr activity",
      run: () => jumpTo("#neyuki"),
    },
    {
      id: "refresh-gh",
      label: "Refresh GitHub Activity",
      meta: "Sync",
      keywords: "refresh reload sync github commits pr",
      run: () => fetchGitHubData(true),
    },
    {
      id: "craft",
      label: "View Stack & Workflow",
      meta: "Tools",
      keywords: "stack rust typescript python java html claude code antigravity",
      run: () => jumpTo("#craft"),
    },
    {
      id: "contact",
      label: "Go to Contact",
      meta: "Spread",
      keywords: "contact email reach out",
      run: () => jumpTo("#contact"),
    },
    {
      id: "copy-email",
      label: "Copy Email Address",
      meta: EMAIL,
      keywords: "copy email mail caleb",
      run: () => copyEmail(null),
    },
    {
      id: "toggle-theme",
      label: "Toggle Light / Dark Mode",
      meta: "Theme",
      keywords: "theme dark light mode appearance",
      run: () => applyTheme(getTheme() === "dark" ? "light" : "dark", true),
    },
    {
      id: "artwork",
      label: "Inspect Glacial Lycoris Plate",
      meta: "Artwork",
      keywords: "avatar image logo artwork flower plate",
      run: () => openAvatarModal(openAvatarBtn),
    },
  ];

  let filteredCommands = commands.slice();
  let activeIndex = 0;
  let lastTrigger = null;

  function jumpTo(selector) {
    const target = document.querySelector(selector);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    if (history.replaceState) {
      history.replaceState(null, "", selector);
    }
  }

  function renderCommands() {
    if (!cmdList || !cmdEmpty) return;
    cmdList.innerHTML = "";

    if (filteredCommands.length === 0) {
      cmdEmpty.hidden = false;
      return;
    }

    cmdEmpty.hidden = true;
    filteredCommands.forEach((cmd, idx) => {
      const li = document.createElement("li");
      li.setAttribute("role", "presentation");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmd-item";
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(idx === activeIndex));

      const labelSpan = document.createElement("span");
      labelSpan.textContent = cmd.label;

      const metaSpan = document.createElement("span");
      metaSpan.className = "cmd-item-meta";
      metaSpan.textContent = cmd.meta;

      btn.appendChild(labelSpan);
      btn.appendChild(metaSpan);

      btn.addEventListener("mouseenter", () => {
        activeIndex = idx;
        syncSelection();
      });

      btn.addEventListener("click", () => {
        closeCommandModal(false);
        cmd.run();
      });

      li.appendChild(btn);
      cmdList.appendChild(li);
    });
  }

  function syncSelection() {
    if (!cmdList) return;
    const items = cmdList.querySelectorAll(".cmd-item");
    items.forEach((el, idx) => {
      const selected = idx === activeIndex;
      el.setAttribute("aria-selected", String(selected));
      if (selected) el.scrollIntoView({ block: "nearest" });
    });
  }

  function openCommandModal(triggerEl) {
    if (!cmdDialog) return;
    lastTrigger = triggerEl || document.activeElement;
    filteredCommands = commands.slice();
    activeIndex = 0;
    if (cmdInput) cmdInput.value = "";
    renderCommands();
    if (!cmdDialog.open) cmdDialog.showModal();
    if (cmdInput && hasFinePointer.matches) {
      cmdInput.focus();
    }
  }

  function closeDialogSmoothly(dialogEl, onDone) {
    if (!dialogEl || !dialogEl.open) return;
    if (prefersReducedMotion.matches) {
      dialogEl.close();
      if (onDone) onDone();
      return;
    }
    dialogEl.classList.add("is-closing");
    const finish = () => {
      dialogEl.classList.remove("is-closing");
      if (dialogEl.open) dialogEl.close();
      if (onDone) onDone();
    };
    window.setTimeout(finish, 195);
  }

  function closeCommandModal(restoreFocus = true) {
    closeDialogSmoothly(cmdDialog, () => {
      if (restoreFocus && lastTrigger && typeof lastTrigger.focus === "function") {
        lastTrigger.focus();
      }
    });
  }

  if (openCmdBtn) openCmdBtn.addEventListener("click", () => openCommandModal(openCmdBtn));
  if (footerCmdBtn) footerCmdBtn.addEventListener("click", () => openCommandModal(footerCmdBtn));
  if (closeCmdBtn) closeCmdBtn.addEventListener("click", () => closeCommandModal(true));

  if (cmdInput) {
    cmdInput.addEventListener("input", () => {
      const q = cmdInput.value.trim().toLowerCase();
      filteredCommands = commands.filter(
        (cmd) =>
          cmd.label.toLowerCase().includes(q) ||
          cmd.meta.toLowerCase().includes(q) ||
          cmd.keywords.includes(q)
      );
      activeIndex = 0;
      renderCommands();
    });
  }

  if (cmdDialog) {
    cmdDialog.addEventListener("click", (e) => {
      if (e.target === cmdDialog) closeCommandModal(true);
    });

    cmdDialog.addEventListener("keydown", (e) => {
      if (filteredCommands.length === 0) return;
      if (e.key === "ArrowDown") {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % filteredCommands.length;
        syncSelection();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + filteredCommands.length) % filteredCommands.length;
        syncSelection();
      } else if (e.key === "Enter") {
        e.preventDefault();
        const chosen = filteredCommands[activeIndex];
        if (chosen) {
          closeCommandModal(false);
          chosen.run();
        }
      }
    });
  }

  /* Artwork Lightbox */
  let avatarTrigger = null;

  function openAvatarModal(triggerEl) {
    if (!avatarDialog) return;
    avatarTrigger = triggerEl || document.activeElement;
    if (!avatarDialog.open) avatarDialog.showModal();
  }

  function closeAvatarModal() {
    closeDialogSmoothly(avatarDialog, () => {
      if (avatarTrigger && typeof avatarTrigger.focus === "function") {
        avatarTrigger.focus();
      }
    });
  }

  if (openAvatarBtn) openAvatarBtn.addEventListener("click", () => openAvatarModal(openAvatarBtn));
  if (closeAvatarBtn) closeAvatarBtn.addEventListener("click", () => closeAvatarModal());
  if (avatarDialog) {
    avatarDialog.addEventListener("click", (e) => {
      if (e.target === avatarDialog) closeAvatarModal();
    });
  }

  /* Global Cmd+K / Ctrl+K Shortcut */
  document.addEventListener("keydown", (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (cmdDialog && cmdDialog.open) {
        closeCommandModal(true);
      } else {
        openCommandModal(openCmdBtn);
      }
    }
  });
})();
