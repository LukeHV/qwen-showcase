/**
 * UI Component Showcase — JavaScript
 * All interactive behaviour for the component showcase site.
 * Uses only const and let. No frameworks, no build step.
 */

// =====================
// Helpers
// =====================

/** Select a single element by CSS selector. Returns null if not found. */
function select(sel) {
    return document.querySelector(sel);
}

/** Select all elements matching a CSS selector. Returns empty NodeList. */
function selectAll(sel) {
    return document.querySelectorAll(sel);
}

/** Show a toast notification with optional type. */
function showToast(message, type) {
    var container = select("#toast-container");
    if (!container) return;

    var toast = document.createElement("div");
    toast.className = "toast-item toast-" + (type || "info");
    toast.setAttribute("role", "status");
    toast.innerHTML =
        '<span>' + escapeHtml(message) + '</span>' +
        '<button class="toast-close" aria-label="Close notification">×</button>';

    var closeBtn = select(toast, ".toast-close");
    if (closeBtn) {
        closeBtn.addEventListener("click", function () {
            removeToast(toast);
        });
    }

    container.appendChild(toast);

    // Auto-remove after 3 seconds
    setTimeout(function () {
        removeToast(toast);
    }, 3000);
}

/** Fade out and remove a toast element. */
function removeToast(toast) {
    if (!toast || !toast.parentNode) return;
    toast.classList.add("toast-removing");
    setTimeout(function () {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 150);
}

/** Escape HTML special characters. */
function escapeHtml(text) {
    var div = document.createElement("div");
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
}

/** Copy text to clipboard and return a promise. */
function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text).then(
            function () { return true; },
            function () { return false; }
        );
    }
    // Fallback: use a textarea
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try {
        document.execCommand("copy");
        return true;
    } catch (e) {
        return false;
    } finally {
        document.body.removeChild(ta);
    }
}

// =====================
// Theme Toggle
// =====================

function initThemeToggle() {
    var toggle = select("#theme-toggle");
    if (!toggle) return;

    /** Apply the saved or preferred theme. */
    function applyTheme(theme) {
        try {
            localStorage.setItem("theme", theme);
        } catch (e) { /* storage unavailable */ }
        document.documentElement.setAttribute("data-theme", theme);
        updateAriaLabel(toggle, theme);
    }

    /** Update the toggle button's aria-label based on current theme. */
    function updateAriaLabel(btn, currentTheme) {
        if (!btn) return;
        var next = currentTheme === "dark" ? "light" : "dark";
        btn.setAttribute("aria-label", "Switch to " + next + " theme");
    }

    /** Determine the initial theme: saved, or prefers-color-scheme. */
    function getInitialTheme() {
        try {
            var saved = localStorage.getItem("theme");
            if (saved === "dark" || saved === "light") {
                return saved;
            }
        } catch (e) { /* */ }
        // Follow OS preference
        if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
            return "dark";
        }
        return "light";
    }

    var initial = getInitialTheme();
    applyTheme(initial);

    toggle.addEventListener("click", function () {
        var current = document.documentElement.getAttribute("data-theme");
        var next = current === "dark" ? "light" : "dark";
        applyTheme(next);
    });

    // Listen for OS theme changes when no saved preference exists
    if (window.matchMedia) {
        var mql = window.matchMedia("(prefers-color-scheme: dark)");
        try {
            localStorage.getItem("theme"); // no saved, so follow OS
        } catch (e) { /* */ }
        mql.addEventListener("change", function (e) {
            try {
                localStorage.getItem("theme");
            } catch (err) {
                applyTheme(e.matches ? "dark" : "light");
            }
        });
    }
}

// =====================
// Navigation
// =====================

function initNav() {
    var hamburger = select("#hamburger");
    var nav = select("#main-nav");
    var navLinks = nav ? selectAll("#main-nav a") : [];

    // Hamburger toggle
    if (hamburger && nav) {
        hamburger.addEventListener("click", function () {
            var isOpen = nav.classList.toggle("open");
            hamburger.setAttribute("aria-expanded", String(isOpen));
        });

        // Close nav when a link is clicked (mobile)
        selectAll("#main-nav a").forEach(function (link) {
            link.addEventListener("click", function () {
                nav.classList.remove("open");
                hamburger.setAttribute("aria-expanded", "false");
            });
        });
    }

    // Active nav link based on scroll position
    var sections = selectAll(".component-section[id]");

    function updateActiveNav() {
        var scrollY = window.scrollY + 100;
        var currentSection = null;

        sections.forEach(function (section) {
            if (section.offsetTop <= scrollY) {
                currentSection = section.id;
            }
        });

        navLinks.forEach(function (link) {
            var href = link.getAttribute("href");
            if (href && href === "#" + currentSection) {
                link.classList.add("active");
            } else {
                link.classList.remove("active");
            }
        });
    }

    window.addEventListener("scroll", updateActiveNav, { passive: true });
    updateActiveNav();
}

// =====================
// Hero scroll
// =====================

function initHero() {
    var exploreBtn = select('.hero-actions a[href="#typography"]');
    if (exploreBtn) {
        exploreBtn.addEventListener("click", function (e) {
            e.preventDefault();
            var target = select("#typography");
            if (target) {
                target.scrollIntoView({ behavior: "smooth" });
            }
        });
    }
}

// =====================
// Buttons
// =====================

function initButtons() {
    // Regular buttons with data-toast
    selectAll(".btn[data-toast]").forEach(function (btn) {
        btn.addEventListener("click", function () {
            if (btn.disabled) return;
            showToast("You clicked: " + btn.getAttribute("data-toast"), "info");
        });
    });

    // Loading button
    var loadingBtn = selectAll(".btn[data-loading='true']");
    loadingBtn.forEach(function (btn) {
        btn.addEventListener("click", function () {
            if (btn.disabled || btn.classList.contains("loading")) return;
            btn.classList.add("loading");
            btn.disabled = true;
            setTimeout(function () {
                btn.classList.remove("loading");
                btn.disabled = false;
            }, 2000);
        });
    });

    // Heart icon toggle
    var heartBtn = select('.btn-icon-only[aria-label="Toggle heart"]');
    if (heartBtn) {
        var isFilled = false;
        heartBtn.addEventListener("click", function () {
            var svg = select(heartBtn, ".heart-icon");
            if (!svg) return;
            isFilled = !isFilled;
            svg.classList.toggle("path-filled", isFilled);
            svg.classList.toggle("path-outlined", !isFilled);
        });
    }
}

// =====================
// Sliders
// =====================

function initSliders() {
    // Basic slider
    var basicSlider = select("#slider-basic");
    var basicValue = select("#slider-basic-value");
    if (basicSlider && basicValue) {
        basicSlider.addEventListener("input", function () {
            basicValue.textContent = basicSlider.value;
        });
    }

    // Size slider
    var sizeSlider = select("#slider-size");
    var sizeValue = select("#slider-size-value");
    var sizeBox = select("#slider-size-box");
    if (sizeSlider && sizeValue && sizeBox) {
        sizeSlider.addEventListener("input", function () {
            sizeValue.textContent = sizeSlider.value;
            sizeBox.style.width = sizeSlider.value + "px";
            sizeBox.style.height = sizeSlider.value + "px";
        });
        // Initialize size
        sizeBox.style.width = sizeSlider.value + "px";
        sizeBox.style.height = sizeSlider.value + "px";
    }

    // Price range (two handles)
    var priceMin = select("#price-min");
    var priceMax = select("#price-max");
    var priceMinVal = select("#price-min-value");
    var priceMaxVal = select("#price-max-value");
    var priceDisplay = select("#price-range-display");
    if (priceMin && priceMax && priceMinVal && priceMaxVal && priceDisplay) {
        function updatePriceRange() {
            var min = parseInt(priceMin.value, 10);
            var max = parseInt(priceMax.value, 10);
            // Prevent crossing: min cannot exceed max
            if (min > max) {
                priceMin.value = max;
                min = max;
            }
            if (max < min) {
                priceMax.value = min;
                max = min;
            }
            priceMinVal.textContent = min;
            priceMaxVal.textContent = max;
            priceDisplay.textContent = "$" + min + " – $" + max;
        }
        priceMin.addEventListener("input", updatePriceRange);
        priceMax.addEventListener("input", updatePriceRange);
    }

    // Colour mixer
    var colorR = select("#color-r");
    var colorG = select("#color-g");
    var colorB = select("#color-b");
    var colorSwatch = select("#color-swatch");
    var colorHex = select("#color-hex");
    if (colorR && colorG && colorB && colorSwatch && colorHex) {
        function updateColor() {
            var r = parseInt(colorR.value, 10);
            var g = parseInt(colorG.value, 10);
            var b = parseInt(colorB.value, 10);
            var hex = "#" + [r, g, b].map(function (c) {
                return c.toString(16).padStart(2, "0").toUpperCase();
            }).join("");
            colorSwatch.style.backgroundColor = "rgb(" + r + "," + g + "," + b + ")";
            colorHex.textContent = hex;
            select("#color-r-val").textContent = r;
            select("#color-g-val").textContent = g;
            select("#color-b-val").textContent = b;
        }
        colorR.addEventListener("input", updateColor);
        colorG.addEventListener("input", updateColor);
        colorB.addEventListener("input", updateColor);
        updateColor();

        // Copy hex on click
        if (colorHex) {
            colorHex.addEventListener("click", function () {
                copyToClipboard(colorHex.textContent).then(function (ok) {
                    if (ok) {
                        showToast("Copied " + colorHex.textContent, "success");
                    }
                });
            });
            colorHex.addEventListener("keydown", function (e) {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    colorHex.click();
                }
            });
        }
    }
}

// =====================
// Form
// =====================

function initForm() {
    var form = select("#signup-form");
    if (!form) return;

    var successSection = select("#form-success");
    var resultsCode = select("#form-results");
    var fileDrop = select("#file-drop-zone");
    var fileInput = select("#form-avatar");
    var fileInfo = select("#file-info");

    /** Validate a single field and return true if valid. */
    function validateField(field) {
        var errorEl = select("#" + field.id + "-error");
        if (!field || !errorEl) return true;

        var value = field.value.trim();
        var msg = "";

        // Required check
        if (field.required && !value && field.type !== "checkbox" && field.type !== "radio") {
            msg = getRequiredMessage(field.name) || "This field is required.";
        }

        // Minlength check
        if (value && field.minLength && value.length < field.minLength) {
            msg = "Must be at least " + field.minLength + " characters.";
        }

        // Email format
        if (value && field.type === "email") {
            var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRe.test(value)) {
                msg = "Please enter a valid email address.";
            }
        }

        // Number range
        if (field.type === "number" && value) {
            var num = parseInt(value, 10);
            if (field.min && num < parseInt(field.min, 10)) {
                msg = "Age must be at least " + field.min + ".";
            }
            if (field.max && num > parseInt(field.max, 10)) {
                msg = "Age must be at most " + field.max + ".";
            }
        }

        // Terms checkbox
        if (field.name === "terms" && !field.checked) {
            msg = "You must agree to the terms.";
        }

        // Password: show/hide strength
        if (field.id === "form-password") {
            updateStrengthMeter(value);
        }

        // Apply error state
        errorEl.textContent = msg;
        field.setAttribute("aria-invalid", msg ? "true" : "false");
        field.style.borderColor = msg ? "var(--danger)" : "";

        return !msg;
    }

    /** Return a field-specific required message. */
    function getRequiredMessage(fieldName) {
        switch (fieldName) {
            case "name": return "Please enter your full name.";
            case "email": return "Please enter your email address.";
            case "password": return "Please enter a password.";
            case "country": return "Please select a country.";
            default: return "This field is required.";
        }
    }

    /** Update the password strength meter. */
    function updateStrengthMeter(password) {
        var fill = select("#strength-fill");
        var label = select("#password-strength-label");
        if (!fill || !label) return;

        if (!password) {
            fill.style.width = "0%";
            fill.style.background = "transparent";
            label.textContent = "";
            return;
        }

        var score = 0;
        if (password.length >= 8) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;

        var levels = [
            { width: "25%", color: "var(--danger)", text: "Weak" },
            { width: "50%", color: "var(--warning)", text: "Fair" },
            { width: "75%", color: "var(--info)", text: "Good" },
            { width: "100%", color: "var(--success)", text: "Strong" }
        ];

        var level = levels[Math.max(0, score - 1)];
        fill.style.width = level.width;
        fill.style.background = level.color;
        label.textContent = level.text;
    }

    // Bio counter
    var bio = select("#form-bio");
    var bioCounter = select("#bio-counter");
    if (bio && bioCounter) {
        bio.addEventListener("input", function () {
            var len = bio.value.length;
            bioCounter.textContent = len + " / 200";
            if (len > 200) {
                bioCounter.style.color = "var(--danger)";
            } else if (len > 180) {
                bioCounter.style.color = "var(--warning)";
            } else {
                bioCounter.style.color = "var(--muted)";
            }
        });
    }

    // Validate individual fields on blur
    form.querySelectorAll("input, select, textarea").forEach(function (field) {
        if (field.id === "form-avatar") return; // handled separately
        field.addEventListener("blur", function () {
            validateField(field);
        });
    });

    // Password toggle
    var passInput = select("#form-password");
    var passToggle = select(".password-toggle");
    if (passInput && passToggle) {
        passToggle.addEventListener("click", function () {
            var isPassword = passInput.type === "password";
            passInput.type = isPassword ? "text" : "password";
            passToggle.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
            select(passToggle, ".eye-open").style.display = isPassword ? "none" : "block";
            select(passToggle, ".eye-closed").style.display = isPassword ? "block" : "none";
        });
    }

    // File input handling
    if (fileInput && fileDrop && fileInfo) {
        fileDrop.addEventListener("click", function () {
            fileInput.click();
        });

        fileInput.addEventListener("change", function () {
            if (fileInput.files && fileInput.files[0]) {
                var file = fileInput.files[0];
                var sizeKb = (file.size / 1024).toFixed(1);
                fileInfo.textContent = file.name + " (" + sizeKb + " KB)";
            } else {
                fileInfo.textContent = "Drop or click to select an image…";
            }
        });

        // Drag and drop
        fileDrop.addEventListener("dragover", function (e) {
            e.preventDefault();
            fileDrop.style.borderColor = "var(--primary)";
        });

        fileDrop.addEventListener("dragleave", function () {
            fileDrop.style.borderColor = "";
        });

        fileDrop.addEventListener("drop", function (e) {
            e.preventDefault();
            fileDrop.style.borderColor = "";
            if (e.dataTransfer.files.length) {
                fileInput.files = e.dataTransfer.files;
                fileInput.dispatchEvent(new Event("change"));
            }
        });
    }

    // Form submit
    form.addEventListener("submit", function (e) {
        e.preventDefault();

        var allValid = true;
        var firstInvalid = null;

        form.querySelectorAll("input, select, textarea").forEach(function (field) {
            if (field.id === "form-avatar") return;
            if (!validateField(field)) {
                allValid = false;
                if (!firstInvalid) {
                    firstInvalid = field;
                }
            }
        });

        if (!allValid) {
            if (firstInvalid) {
                firstInvalid.focus();
            }
            return;
        }

        // Collect values
        var values = {
            name: select("#form-name").value,
            email: select("#form-email").value,
            password: "********",
            age: select("#form-age").value || "—",
            country: select("#form-country").selectedOptions[0]?.text || "—",
            dob: select("#form-dob").value || "—",
            bio: select("#form-bio").value || "—",
            interests: [],
            plan: form.querySelector('input[name="plan"]:checked')?.value || "—",
            newsletter: select("#form-newsletter").checked,
            terms: select("#form-terms").checked
        };

        form.querySelectorAll('input[name="interests"]:checked').forEach(function (cb) {
            values.interests.push(cb.value);
        });

        var jsonStr = JSON.stringify(values, null, 2);
        if (resultsCode) {
            resultsCode.textContent = jsonStr;
        }

        if (successSection) {
            successSection.style.display = "block";
        }

        showToast("Form submitted successfully!", "success");
    });

    // Form reset
    form.addEventListener("reset", function () {
        setTimeout(function () {
            // Clear errors
            form.querySelectorAll(".form-error").forEach(function (el) {
                el.textContent = "";
            });
            form.querySelectorAll("[aria-invalid]").forEach(function (el) {
                el.removeAttribute("aria-invalid");
                el.style.borderColor = "";
            });

            // Clear strength meter
            var fill = select("#strength-fill");
            var label = select("#password-strength-label");
            if (fill) { fill.style.width = "0%"; fill.style.background = "transparent"; }
            if (label) { label.textContent = ""; }

            // Clear bio counter
            if (bioCounter) {
                bioCounter.textContent = "0 / 200";
                bioCounter.style.color = "var(--muted)";
            }

            // Clear file info
            if (fileInfo) {
                fileInfo.textContent = "Drop or click to select an image…";
            }

            // Hide success
            if (successSection) {
                successSection.style.display = "none";
            }
            if (resultsCode) {
                resultsCode.textContent = "";
            }
        }, 10);
    });
}

// =====================
// Alerts
// =====================

function initAlerts() {
    var restoreBtn = select("#restore-alerts");
    var container = select("#alerts-container");

    if (!restoreBtn || !container) return;

    /** Save the current state of alerts. */
    var alertStates = [];

    container.querySelectorAll(".alert").forEach(function (alert) {
        alert.style.display = "none";
    });

    /** Restore all alerts. */
    restoreBtn.addEventListener("click", function () {
        container.querySelectorAll(".alert").forEach(function (alert) {
            alert.style.display = "flex";
            alert.style.opacity = "1";
        });
    });

    container.querySelectorAll(".alert-close").forEach(function (closeBtn) {
        closeBtn.addEventListener("click", function () {
            var alert = closeBtn.closest(".alert");
            alert.style.opacity = "0";
            setTimeout(function () {
                alert.style.display = "none";
            }, 150);
        });
    });
}

// =====================
// Progress Bar
// =====================

function initProgress() {
    var progressFill = select("#progress-fill");
    var progressLabel = select("#progress-label");
    var startBtn = select("#progress-start");
    var resetBtn = select("#progress-reset");
    var progressBar = select("[role='progressbar']");

    if (!progressFill || !progressLabel || !startBtn || !progressBar) return;

    var progressInterval = null;

    startBtn.addEventListener("click", function () {
        if (progressInterval) return; // already running

        var current = 0;
        progressFill.style.width = "0%";

        progressInterval = setInterval(function () {
            current += 2; // ~3 seconds / 150ms = 20 steps
            if (current >= 100) {
                current = 100;
                clearInterval(progressInterval);
                progressInterval = null;
                showToast("Upload complete", "success");
            }
            progressFill.style.width = current + "%";
            progressLabel.textContent = current + "%";
            progressBar.setAttribute("aria-valuenow", current);
        }, 150);
    });

    resetBtn.addEventListener("click", function () {
        if (progressInterval) {
            clearInterval(progressInterval);
            progressInterval = null;
        }
        progressFill.style.width = "0%";
        progressLabel.textContent = "0%";
        progressBar.setAttribute("aria-valuenow", "0");
    });
}

// =====================
// Skeleton Loader
// =====================

function initSkeleton() {
    var skeletonCard = select("#skeleton-card");
    var realCard = select("#real-card");
    var loadBtn = select("#load-content");
    var resetBtn = select("#reset-skeleton");

    if (!skeletonCard || !realCard || !loadBtn || !resetBtn) return;

    loadBtn.addEventListener("click", function () {
        skeletonCard.style.display = "none";
        realCard.style.display = "block";
    });

    resetBtn.addEventListener("click", function () {
        skeletonCard.style.display = "block";
        realCard.style.display = "none";
    });
}

// =====================
// Toast Buttons (feedback section)
// =====================

function initToastButtons() {
    selectAll('[data-toast-type]').forEach(function (btn) {
        btn.addEventListener("click", function () {
            var type = btn.getAttribute("data-toast-type");
            var labels = {
                info: "This is an informational message.",
                success: "Operation completed successfully!",
                warning: "Please review your input carefully.",
                danger: "An error occurred. Please try again."
            };
            showToast(labels[type] || type + " message", type);
        });
    });
}

// =====================
// Tabs
// =====================

function initTabs() {
    var tabBtns = selectAll('.tab-btn[role="tab"]');
    var tabPanels = selectAll('.tab-panel[role="tabpanel"]');

    if (!tabBtns.length) return;

    function switchTab(activeBtn) {
        tabBtns.forEach(function (btn) {
            btn.setAttribute("aria-selected", "false");
        });
        tabPanels.forEach(function (panel) {
            panel.style.display = "none";
        });

        activeBtn.setAttribute("aria-selected", "true");
        var panelId = activeBtn.getAttribute("aria-controls");
        var panel = select("#" + panelId);
        if (panel) {
            panel.style.display = "block";
        }
    }

    tabBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
            switchTab(btn);
        });

        btn.addEventListener("keydown", function (e) {
            var index = Array.from(tabBtns).indexOf(btn);
            var newIndex = index;

            if (e.key === "ArrowLeft") {
                e.preventDefault();
                newIndex = (index - 1 + tabBtns.length) % tabBtns.length;
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                newIndex = (index + 1) % tabBtns.length;
            } else if (e.key === "Home") {
                e.preventDefault();
                newIndex = 0;
            } else if (e.key === "End") {
                e.preventDefault();
                newIndex = tabBtns.length - 1;
            }

            if (newIndex !== index) {
                tabBtns[newIndex].focus();
                switchTab(tabBtns[newIndex]);
            }
        });
    });
}

// =====================
// Accordion
// =====================

function initAccordion() {
    var accordions = selectAll(".accordion-item");

    if (!accordions.length) return;

    accordions.forEach(function (item) {
        var btn = select(item, ".accordion-btn");
        var panel = select(item, ".accordion-panel");

        if (!btn || !panel) return;

        btn.addEventListener("click", function () {
            var isOpen = btn.getAttribute("aria-expanded") === "true";

            // Close all other panels
            accordions.forEach(function (otherItem) {
                if (otherItem === item) return;
                var otherBtn = select(otherItem, ".accordion-btn");
                var otherPanel = select(otherItem, ".accordion-panel");
                if (otherBtn && otherPanel) {
                    otherBtn.setAttribute("aria-expanded", "false");
                    otherPanel.classList.remove("open");
                    otherPanel.style.maxHeight = "0";
                }
            });

            // Toggle current
            btn.setAttribute("aria-expanded", String(!isOpen));
            if (!isOpen) {
                panel.classList.add("open");
                panel.style.maxHeight = panel.scrollHeight + "px";
            } else {
                panel.classList.remove("open");
                panel.style.maxHeight = "0";
            }
        });
    });
}

// =====================
// Modal
// =====================

function initModal() {
    var openBtn = select("#open-modal-btn");
    var overlay = select("#modal-overlay");
    var closeBtn = select("#modal-close-btn");
    var cancelBtn = select("#modal-cancel");
    var confirmBtn = select("#modal-confirm");

    if (!openBtn || !overlay) return;

    var previousFocus = null;

    function openModal() {
        previousFocus = document.activeElement;
        overlay.style.display = "flex";
        document.body.style.overflow = "hidden";

        // Focus first button
        var firstButton = select(overlay, ".btn");
        if (firstButton) {
            firstButton.focus();
        }

        closeBtn.setAttribute("aria-label", "Close dialog");
    }

    function closeModal() {
        overlay.style.display = "none";
        document.body.style.overflow = "";

        // Return focus to the opener
        if (previousFocus) {
            previousFocus.focus();
        }
    }

    openBtn.addEventListener("click", openModal);

    closeBtn.addEventListener("click", closeModal);
    cancelBtn.addEventListener("click", closeModal);
    confirmBtn.addEventListener("click", function () {
        closeModal();
        showToast("Confirmed", "success");
    });

    // Close on backdrop click
    overlay.addEventListener("click", function (e) {
        if (e.target === overlay) {
            closeModal();
        }
    });

    // Close on Escape
    document.addEventListener("keydown", function (e) {
        if (overlay.style.display === "flex" && e.key === "Escape") {
            closeModal();
        }
    });

    // Trap focus within modal
    overlay.addEventListener("keydown", function (e) {
        if (e.key !== "Tab") return;

        var focusable = selectAll(overlay, "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])");
        if (!focusable.length) return;

        var first = focusable[0];
        var last = focusable[focusable.length - 1];

        if (e.shiftKey) {
            if (document.activeElement === first) {
                e.preventDefault();
                last.focus();
            }
        } else {
            if (document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });
}

// =====================
// Dropdown
// =====================

function initDropdown() {
    var dropdownBtn = select("#dropdown-btn");
    var menu = select("#dropdown-menu");

    if (!dropdownBtn || !menu) return;

    var isOpen = false;

    dropdownBtn.addEventListener("click", function () {
        isOpen = !isOpen;
        menu.style.display = isOpen ? "block" : "none";
    });

    menu.querySelectorAll(".dropdown-item").forEach(function (item) {
        item.addEventListener("click", function () {
            menu.style.display = "none";
            isOpen = false;
            var action = item.getAttribute("data-action");
            if (action) {
                var toastType = action === "Delete" ? "danger" : "info";
                showToast(action + " selected", toastType);
            }
        });
    });

    // Keyboard navigation
    menu.querySelectorAll(".dropdown-item").forEach(function (item, idx) {
        item.addEventListener("keydown", function (e) {
            var items = Array.from(menu.querySelectorAll(".dropdown-item"));
            var itemIdx = items.indexOf(item);

            if (e.key === "ArrowDown") {
                e.preventDefault();
                var next = items[(itemIdx + 1) % items.length];
                if (next) next.focus();
            } else if (e.key === "ArrowUp") {
                e.preventDefault();
                var prev = items[(itemIdx - 1 + items.length) % items.length];
                if (prev) prev.focus();
            } else if (e.key === "Escape") {
                menu.style.display = "none";
                isOpen = false;
                dropdownBtn.focus();
            }
        });
    });

    // Close on outside click
    document.addEventListener("click", function (e) {
        if (isOpen && !menu.contains(e.target) && e.target !== dropdownBtn) {
            menu.style.display = "none";
            isOpen = false;
        }
    });

    document.addEventListener("keydown", function (e) {
        if (isOpen && e.key === "Escape") {
            menu.style.display = "none";
            isOpen = false;
        }
    });
}

// =====================
// Carousel
// =====================

function initCarousel() {
    var track = select("#carousel-track");
    var slides = selectAll(".carousel-slide");
    var dotsContainer = select("#carousel-dots");
    var prevBtn = select(".carousel-prev");
    var nextBtn = select(".carousel-next");
    var pauseBtn = select("#carousel-pause");

    if (!track || !slides.length) return;

    var currentSlide = 0;
    var totalSlides = slides.length;
    var autoPlayTimer = null;
    var isPaused = false;

    // Create dots
    slides.forEach(function (_, i) {
        var dot = document.createElement("button");
        dot.className = "carousel-dot" + (i === 0 ? " active" : "");
        dot.setAttribute("aria-label", "Go to slide " + (i + 1));
        dot.setAttribute("role", "tab");
        dot.addEventListener("click", function () {
            goToSlide(i);
        });
        dotsContainer.appendChild(dot);
    });

    var dots = dotsContainer.querySelectorAll(".carousel-dot");

    function goToSlide(index) {
        currentSlide = index;
        track.style.transform = "translateX(-" + (currentSlide * 100) + "%)";

        dots.forEach(function (dot, i) {
            dot.classList.toggle("active", i === currentSlide);
        });

        // Announce to screen readers
        var ariaLabel = track.parentElement?.getAttribute("aria-label");
    }

    function nextSlide() {
        goToSlide((currentSlide + 1) % totalSlides);
    }

    function prevSlide() {
        goToSlide((currentSlide - 1 + totalSlides) % totalSlides);
    }

    function startAutoPlay() {
        if (autoPlayTimer) return;
        autoPlayTimer = setInterval(function () {
            if (!isPaused) {
                nextSlide();
            }
        }, 5000);
    }

    function stopAutoPlay() {
        if (autoPlayTimer) {
            clearInterval(autoPlayTimer);
            autoPlayTimer = null;
        }
    }

    function togglePause() {
        isPaused = !isPaused;
        if (pauseBtn) {
            pauseBtn.textContent = isPaused ? "Play" : "Pause";
            pauseBtn.style.display = "inline-flex";
        }
    }

    // Event listeners
    nextBtn.addEventListener("click", function () {
        stopAutoPlay();
        nextSlide();
        startAutoPlay();
    });

    prevBtn.addEventListener("click", function () {
        stopAutoPlay();
        prevSlide();
        startAutoPlay();
    });

    if (pauseBtn) {
        pauseBtn.addEventListener("click", togglePause);
    }

    // Pause on hover and focus
    track.parentElement?.addEventListener("mouseenter", function () {
        isPaused = true;
        if (pauseBtn) pauseBtn.style.display = "inline-flex";
    });

    track.parentElement?.addEventListener("mouseleave", function () {
        isPaused = false;
    });

    track.parentElement?.addEventListener("focus", function () {
        isPaused = true;
        if (pauseBtn) pauseBtn.style.display = "inline-flex";
    });

    track.parentElement?.addEventListener("blur", function () {
        isPaused = false;
    });

    // Touch swipe support
    var touchStartX = 0;
    var touchEndX = 0;

    track.parentElement?.addEventListener("touchstart", function (e) {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.parentElement?.addEventListener("touchend", function (e) {
        touchEndX = e.changedTouches[0].screenX;
        var diff = touchStartX - touchEndX;
        if (Math.abs(diff) > 50) {
            stopAutoPlay();
            if (diff > 0) {
                nextSlide();
            } else {
                prevSlide();
            }
            startAutoPlay();
        }
    }, { passive: true });

    // Keyboard support
    if (track.parentElement) {
        track.parentElement.addEventListener("keydown", function (e) {
            if (e.key === "ArrowLeft") {
                e.preventDefault();
                prevSlide();
            } else if (e.key === "ArrowRight") {
                e.preventDefault();
                nextSlide();
            }
        });
    }

    // Check for reduced motion
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        stopAutoPlay();
        if (pauseBtn) pauseBtn.style.display = "none";
    } else {
        startAutoPlay();
    }
}

// =====================
// Card Filter
// =====================

function initCardFilter() {
    var filterBtns = selectAll(".filter-btn");
    var cardGrid = select("#card-grid");
    var items = selectAll(".card-item");

    if (!cardGrid || !items.length) return;

    filterBtns.forEach(function (btn) {
        btn.addEventListener("click", function () {
            var filter = btn.getAttribute("data-filter");

            // Update active button
            filterBtns.forEach(function (b) {
                b.classList.remove("active");
            });
            btn.classList.add("active");

            // Filter items with fade
            items.forEach(function (item) {
                var category = item.getAttribute("data-category");
                if (filter === "all" || category === filter) {
                    item.style.display = "block";
                    item.style.opacity = "0";
                    requestAnimationFrame(function () {
                        item.style.opacity = "1";
                    });
                } else {
                    item.style.opacity = "0";
                    setTimeout(function () {
                        item.style.display = "none";
                    }, 250);
                }
            });
        });
    });
}

// =====================
// Data Table
// =====================

function initTable() {
    var tbody = select("#employee-tbody");
    var searchInput = select("#table-search");
    var countLabel = select("#table-count");

    if (!tbody || !searchInput || !countLabel) return;

    var employees = [
        { name: "Alice Johnson", role: "Senior Designer", department: "Design", start_date: "2021-03-15", salary: 85000, status: "Active" },
        { name: "Bob Martinez", role: "Full-Stack Developer", department: "Engineering", start_date: "2020-07-22", salary: 95000, status: "Active" },
        { name: "Clara Osei", role: "Product Manager", department: "Product", start_date: "2019-11-01", salary: 105000, status: "Active" },
        { name: "David Kim", role: "DevOps Engineer", department: "Engineering", start_date: "2022-01-10", salary: 92000, status: "On leave" },
        { name: "Eva Novak", role: "UX Researcher", department: "Design", start_date: "2021-09-05", salary: 78000, status: "Remote" },
        { name: "Frank Liu", role: "Data Analyst", department: "Analytics", start_date: "2023-02-14", salary: 72000, status: "Active" },
        { name: "Grace Patel", role: "QA Lead", department: "Engineering", start_date: "2020-05-18", salary: 88000, status: "Active" },
        { name: "Henry Brooks", role: "Marketing Manager", department: "Marketing", start_date: "2021-06-30", salary: 82000, status: "Remote" },
        { name: "Iris Tanaka", role: "Frontend Developer", department: "Engineering", start_date: "2022-08-20", salary: 80000, status: "Active" },
        { name: "James Wright", role: "HR Specialist", department: "Human Resources", start_date: "2019-04-01", salary: 68000, status: "On leave" }
    ];

    var sortColumn = null;
    var sortDirection = 1; // 1 = ascending, -1 = descending

    /** Format salary as currency. */
    function formatSalary(num) {
        return "$" + num.toLocaleString("en-US");
    }

    /** Get status badge class. */
    function statusBadgeClass(status) {
        switch (status) {
            case "Active": return "badge-success";
            case "On leave": return "badge-warning";
            case "Remote": return "badge-primary";
            default: return "badge-neutral";
        }
    }

    /** Render the table rows based on current sort and filter. */
    function renderTable() {
        var query = searchInput.value.toLowerCase().trim();

        var filtered = employees.filter(function (emp) {
            if (!query) return true;
            return (
                emp.name.toLowerCase().indexOf(query) !== -1 ||
                emp.role.toLowerCase().indexOf(query) !== -1 ||
                emp.department.toLowerCase().indexOf(query) !== -1 ||
                emp.start_date.indexOf(query) !== -1 ||
                formatSalary(emp.salary).indexOf(query) !== -1 ||
                emp.status.toLowerCase().indexOf(query) !== -1
            );
        });

        // Sort
        if (sortColumn) {
            filtered.sort(function (a, b) {
                var valA, valB;
                switch (sortColumn) {
                    case "name":
                    case "role":
                    case "department":
                    case "status":
                        valA = a[sortColumn].toLowerCase();
                        valB = b[sortColumn].toLowerCase();
                        if (valA < valB) return -1 * sortDirection;
                        if (valA > valB) return 1 * sortDirection;
                        return 0;
                    case "start_date":
                        return (new Date(a.start_date) - new Date(b.start_date)) * sortDirection;
                    case "salary":
                        return (a.salary - b.salary) * sortDirection;
                    default:
                        return 0;
                }
            });
        }

        // Clear and rebuild tbody
        tbody.innerHTML = "";

        if (filtered.length === 0) {
            var emptyRow = document.createElement("tr");
            emptyRow.className = "no-results";
            emptyRow.innerHTML = '<td colspan="6">No results found</td>';
            tbody.appendChild(emptyRow);
            countLabel.textContent = "Showing 0 of 10";
            return;
        }

        countLabel.textContent = "Showing " + filtered.length + " of 10";

        filtered.forEach(function (emp) {
            var tr = document.createElement("tr");
            tr.innerHTML =
                '<td>' + escapeHtml(emp.name) + '</td>' +
                '<td>' + escapeHtml(emp.role) + '</td>' +
                '<td>' + escapeHtml(emp.department) + '</td>' +
                '<td>' + escapeHtml(emp.start_date) + '</td>' +
                '<td>' + formatSalary(emp.salary) + '</td>' +
                '<td><span class="badge badge-' + statusBadgeClass(emp.status) + '">' + escapeHtml(emp.status) + '</span></td>';
            tbody.appendChild(tr);
        });

        // Update sort arrows
        selectAll(".data-table th").forEach(function (th) {
            var arrow = select(th, ".sort-arrow");
            if (arrow) {
                arrow.textContent = "";
                th.removeAttribute("aria-sort");
            }
        });

        if (sortColumn) {
            var activeTh = select(".data-table th[data-column='" + sortColumn + "']");
            if (activeTh) {
                var arrow = select(activeTh, ".sort-arrow");
                if (arrow) {
                    arrow.textContent = sortDirection === 1 ? " ▲" : " ▼";
                }
                activeTh.setAttribute("aria-sort", sortDirection === 1 ? "ascending" : "descending");
            }
        }
    }

    // Search input
    searchInput.addEventListener("input", function () {
        renderTable();
    });

    // Column headers click for sorting
    selectAll(".data-table th[data-column]").forEach(function (th) {
        th.addEventListener("click", function () {
            var column = th.getAttribute("data-column");

            if (sortColumn === column) {
                sortDirection *= -1; // reverse
            } else {
                sortColumn = column;
                sortDirection = 1;
            }

            renderTable();
        });
    });

    // Initial render
    renderTable();
}

// =====================
// Footer Year
// =====================

function initFooter() {
    var yearSpan = select("#footer-year");
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
}

// =====================
// Initialize All
// =====================

document.addEventListener("DOMContentLoaded", function () {
    initThemeToggle();
    initNav();
    initHero();
    initButtons();
    initSliders();
    initForm();
    initAlerts();
    initProgress();
    initSkeleton();
    initToastButtons();
    initTabs();
    initAccordion();
    initModal();
    initDropdown();
    initCarousel();
    initCardFilter();
    initTable();
    initFooter();
});
