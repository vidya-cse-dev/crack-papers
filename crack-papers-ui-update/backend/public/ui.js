/*
 * ui.js - UI enhancements only.
 * This file never replaces or edits the existing logic in home.js,
 * login.js or register.js. It only adds visual extras on top
 * (loading states, greeting, live paper counts, "recently opened",
 * remembered night mode, small conveniences).
 */
(function () {
    "use strict";

    var body = document.body;

    function load(key, fallback) {
        try {
            var v = JSON.parse(localStorage.getItem(key));
            return v || fallback;
        } catch (e) { return fallback; }
    }
    function save(key, value) {
        try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* ignore */ }
    }

    /* ---------- Remember night mode across visits (all pages) ---------- */
    new MutationObserver(function () {
        try {
            localStorage.setItem("cpNightMode", body.classList.contains("night-mode") ? "true" : "false");
        } catch (e) { /* storage unavailable - ignore */ }
    }).observe(body, { attributes: true, attributeFilter: ["class"] });


    /* ======================= HOME PAGE ======================= */
    var container = document.getElementById("papers-container");
    var backBtn = document.getElementById("back-btn");
    var drawer = document.getElementById("drawer");

    if (container && backBtn) {

        var SOON_YEARS = [2025, 2026];
        var KEY_RECENT = "cpRecent";   // [{exam, year, url}]
        var KEY_OPENED = "cpOpened";   // {"NEET-2024": true}

        /* ----- greeting by time of day ----- */
        var greeting = document.getElementById("greeting");
        if (greeting) {
            var hour = new Date().getHours();
            var part = hour < 12 ? "Good morning" : (hour < 17 ? "Good afternoon" : "Good evening");
            greeting.textContent = part + " 👋 Let's crack it today";
        }

        /* ----- tip of the day (changes daily) ----- */
        var tipText = document.getElementById("daily-tip-text");
        if (tipText) {
            var dailyTips = [
                "Start with the latest year, then work backwards.",
                "Solve a full paper in one sitting to build exam stamina.",
                "Review every wrong answer - that is where the marks are.",
                "Notice which topics repeat across years and revise them first.",
                "Time yourself: practise finishing each section a little faster.",
                "Attempt the questions you are sure about first, then return to the rest.",
                "Revise your formulae and key facts the evening before, not the morning of."
            ];
            var dayNumber = Math.floor(Date.now() / 86400000);
            tipText.textContent = dailyTips[dayNumber % dailyTips.length];
        }

        /* ----- helpers ----- */
        function currentExam() {
            var h1 = document.querySelector("h1");
            return h1 ? h1.textContent.replace(/\s*Papers\s*$/i, "").trim().toUpperCase() : "";
        }
        function yearOf(btn) {
            var dataYear = parseInt(btn.getAttribute("data-year"), 10);
            if (!isNaN(dataYear)) { return dataYear; }
            var m = btn.textContent.match(/\b(19|20)\d{2}\b/);
            return m ? parseInt(m[0], 10) : null;
        }
        function urlOf(btn) {
            return btn.getAttribute("href");
        }

        /* ----- stats + recent shelf ----- */
        var openedEl = document.getElementById("stat-opened");
        var recentBox = document.getElementById("recent");
        var recentList = document.getElementById("recent-list");

        function renderRecent() {
            var recent = load(KEY_RECENT, []);
            var opened = load(KEY_OPENED, {});
            if (openedEl) { openedEl.textContent = Object.keys(opened).length; }
            if (!recentBox || !recentList) { return; }

            recentList.innerHTML = "";
            recent.forEach(function (item) {
                var chip = document.createElement("button");
                chip.className = "recent-chip";
                chip.setAttribute("data-url", item.url);
                chip.textContent = "📄 " + item.exam + " " + item.year;
                recentList.appendChild(chip);
            });
            recentBox.hidden = recent.length === 0;
        }

        function remember(exam, year, url) {
            if (!exam || !year || !url) { return; }
            var key = exam + "-" + year;

            var opened = load(KEY_OPENED, {});
            opened[key] = true;
            save(KEY_OPENED, opened);

            var recent = load(KEY_RECENT, []).filter(function (r) {
                return (r.exam + "-" + r.year) !== key;
            });
            recent.unshift({ exam: exam, year: year, url: url });
            save(KEY_RECENT, recent.slice(0, 4));
            renderRecent();
        }

        if (recentList) {
            recentList.addEventListener("click", function (e) {
                var chip = e.target.closest(".recent-chip");
                if (!chip) { return; }
                var url = chip.getAttribute("data-url");
                if (typeof openPdf === "function") { openPdf(url); }   // reuse the existing function
                var parts = chip.textContent.replace("📄", "").trim().split(" ");
                remember(parts[0], parseInt(parts[1], 10), url);
            });
        }

        var clearBtn = document.getElementById("clear-history");
        if (clearBtn) {
            clearBtn.addEventListener("click", function () {
                try {
                    localStorage.removeItem(KEY_RECENT);
                    localStorage.removeItem(KEY_OPENED);
                } catch (e) { /* ignore */ }
                renderRecent();
            });
        }

        renderRecent();

        /* ----- live paper counts (read-only call to the existing endpoint) ----- */
        fetch("/api/papers")
            .then(function (r) {
                if (!r.ok) { throw new Error("Paper request failed with status " + r.status); }
                return r.json();
            })
            .then(function (papers) {
                if (!Array.isArray(papers)) { return; }

                var externalPapers = Array.isArray(window.EXTERNAL_PAPERS) ? window.EXTERNAL_PAPERS : [];
                var allPapers = papers.concat(externalPapers);
                var total = document.getElementById("stat-total");
                if (total) { total.textContent = allPapers.length; }

                document.querySelectorAll(".exam-meta[data-exam]").forEach(function (el) {
                    var exam = el.getAttribute("data-exam");
                    var years = allPapers
                        .filter(function (p) { return String(p.exam).toUpperCase() === exam; })
                        .map(function (p) { return p.year; })
                        .filter(function (year, index, list) { return list.indexOf(year) === index; })
                        .sort(function (a, b) { return a - b; });

                    if (years.length) {
                        var paperCount = allPapers.filter(function (p) {
                            return String(p.exam).toUpperCase() === exam;
                        }).length;
                        el.textContent = years.length + " years · " + years[0] + " – " + years[years.length - 1];
                        el.title = paperCount + " individual papers";
                    }

                    var missing = SOON_YEARS.filter(function (y) { return years.indexOf(y) === -1; });
                    if (missing.length) {
                        var note = document.createElement("small");
                        note.className = "meta-soon";
                        note.textContent = missing.sort().join(" & ") + " coming soon";
                        el.appendChild(note);
                    }
                });
            })
            .catch(function (error) {
                console.error("Could not load paper counts:", error);
                var total = document.getElementById("stat-total");
                if (total) { total.textContent = "Unavailable"; }
            });

        /* ----- switch greeting/hint when an exam is opened ----- */
        new MutationObserver(function () {
            body.classList.toggle("viewing-papers", backBtn.style.display === "block");
        }).observe(backBtn, { attributes: true, attributeFilter: ["style"] });

        /* ----- loading skeleton while papers are fetched ----- */
        function showSkeleton() {
            var cells = "";
            for (var i = 0; i < 6; i++) { cells += '<div class="skeleton"></div>'; }
            container.innerHTML = '<div class="skeleton-grid">' + cells + '</div>';

            /* free hosting can take a while to wake up */
            setTimeout(function () {
                if (container.querySelector(".skeleton-grid") && !container.querySelector(".state-msg")) {
                    var msg = document.createElement("p");
                    msg.className = "state-msg";
                    msg.textContent = "Taking longer than usual - the server may be waking up. Please wait a moment, or tap Back and try again.";
                    container.appendChild(msg);
                }
            }, 12000);
        }

        document.querySelectorAll(".exam-btn").forEach(function (btn) {
            btn.addEventListener("click", showSkeleton);
        });

        /* ----- decorate the year sheets once they are rendered ----- */
        new MutationObserver(function () {
            var grid = container.querySelector(".years-grid");
            if (!grid) { return; }

            var years = grid.querySelectorAll(".year-btn");

            if (!years.length) {
                container.innerHTML = '<p class="state-msg">No papers available for this exam yet.</p>';
                return;
            }

            if (!container.querySelector(".paper-count")) {
                var count = document.createElement("p");
                count.className = "paper-count";
                var paperCount = container.querySelectorAll(".year-btn, .paper-link").length;
                count.textContent = years.length + (years.length === 1 ? " year" : " years") +
                    " · " + paperCount + (paperCount === 1 ? " paper" : " papers") + " available";
                if (container.querySelector(".external-paper")) {
                    var note = document.createElement("span");
                    note.className = "external-note";
                    note.textContent = "External links open direct PDF files; no external sign-in is required.";
                    count.appendChild(note);
                }
                container.insertBefore(count, grid);
            }

            if (!years[0].querySelector(".latest-badge")) {
                var badge = document.createElement("span");
                badge.className = "latest-badge";
                badge.textContent = "Latest";
                years[0].appendChild(badge);
            }

            var opened = load(KEY_OPENED, {});
            var exam = currentExam();
            years.forEach(function (btn) {
                if (opened[exam + "-" + yearOf(btn)]) { btn.classList.add("opened"); }
            });

            /* 2025 / 2026 sheets: shown as "Coming soon" until the paper exists */
            if (!grid.querySelector(".year-soon")) {
                var have = [];
                years.forEach(function (btn) { have.push(yearOf(btn)); });
                SOON_YEARS.slice().sort(function (a, b) { return b - a; }).forEach(function (y) {
                    if (have.indexOf(y) === -1) {
                        var soon = document.createElement("div");
                        soon.className = "year-soon";
                        soon.textContent = y;
                        soon.setAttribute("aria-disabled", "true");
                        soon.title = "This paper will be added soon";
                        grid.insertBefore(soon, years[0]);
                    }
                });
            }

            /* progress bar + surprise button */
            if (!container.querySelector(".progress")) {
                var prog = document.createElement("div");
                prog.className = "progress";
                prog.innerHTML = '<div class="progress-bar"><span></span></div><span class="progress-text"></span>';
                container.insertBefore(prog, grid);

                var rnd = document.createElement("button");
                rnd.className = "random-btn";
                rnd.id = "random-btn";
                rnd.textContent = "🎲 Surprise me with a paper";
                container.insertBefore(rnd, grid);
            }
            updateProgress();
        }).observe(container, { childList: true });

        function updateProgress() {
            var all = container.querySelectorAll(".year-btn");
            var done = container.querySelectorAll(".year-btn.opened");
            var bar = container.querySelector(".progress-bar span");
            var text = container.querySelector(".progress-text");
            if (!bar || !text || !all.length) { return; }
            bar.style.width = Math.round((done.length / all.length) * 100) + "%";
            text.textContent = done.length + " of " + all.length + " opened";
        }

        /* surprise me: opens a random paper you have not opened yet */
        container.addEventListener("click", function (e) {
            if (!e.target.closest("#random-btn")) { return; }
            var pool = container.querySelectorAll(".year-btn:not(.opened)");
            if (!pool.length) { pool = container.querySelectorAll(".year-btn"); }
            if (pool.length) {
                pool[Math.floor(Math.random() * pool.length)].click();   // runs the existing openPdf()
            }
        });

        /* ----- remember which sheet was opened ----- */
        container.addEventListener("click", function (e) {
            var btn = e.target.closest(".year-btn, .paper-link");
            if (!btn) { return; }
            remember(currentExam(), yearOf(btn), urlOf(btn));
            var yearButton = btn.classList.contains("year-btn")
                ? btn
                : btn.closest(".year-item").querySelector(".year-btn");
            if (yearButton) { yearButton.classList.add("opened"); }
            updateProgress();
        });
    }

    /* drawer: Esc to close, keyboard-friendly menu icon */
    if (drawer) {
        document.addEventListener("keydown", function (e) {
            if (e.key === "Escape") { drawer.classList.remove("active"); }
        });

        var menuIcon = document.getElementById("menu-icon");
        if (menuIcon) {
            menuIcon.addEventListener("keydown", function (e) {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    menuIcon.click();
                }
            });
        }
    }


    /* ================= LOGIN / REGISTER PAGES ================= */
    var primaryBtn = document.querySelector(".primary-btn");

    if (primaryBtn) {

        /* rotating study tips on the brand panel */
        var tip = document.getElementById("tip");
        if (tip) {
            var tips = [
                "💡 Start with the latest year, then work backwards.",
                "⏱️ Solve a paper in one sitting to build exam stamina.",
                "📝 Review every wrong answer - that's where the marks are.",
                "🔁 Notice which topics repeat across years and revise them first."
            ];
            var t = 0;
            setInterval(function () {
                tip.classList.add("fade");
                setTimeout(function () {
                    t = (t + 1) % tips.length;
                    tip.textContent = tips[t];
                    tip.classList.remove("fade");
                }, 400);
            }, 6000);
        }

        /* show / hide password */
        var toggle = document.querySelector(".toggle-pass");
        var pass = document.getElementById("password");
        if (toggle && pass) {
            toggle.addEventListener("click", function () {
                var show = pass.type === "password";
                pass.type = show ? "text" : "password";
                toggle.textContent = show ? "Hide" : "Show";
                toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
            });
        }

        /* press Enter in any field = click the main button */
        document.querySelectorAll(".card input").forEach(function (input) {
            input.addEventListener("keydown", function (e) {
                if (e.key === "Enter" && !primaryBtn.classList.contains("is-loading")) {
                    primaryBtn.click();
                }
            });
        });

        /* spinner while the request is running */
        var loadingTimer = null;

        function clearLoading() {
            primaryBtn.classList.remove("is-loading");
            clearTimeout(loadingTimer);
        }

        primaryBtn.addEventListener("click", function () {
            primaryBtn.classList.add("is-loading");
            clearTimeout(loadingTimer);
            loadingTimer = setTimeout(clearLoading, 30000);
        });

        /* stop the spinner as soon as the page shows its message / hits an error */
        var nativeAlert = window.alert;
        window.alert = function (message) {
            clearLoading();
            return nativeAlert.call(window, message);
        };
        window.addEventListener("unhandledrejection", clearLoading);
    }
})();
