document.addEventListener("DOMContentLoaded", function () {
  const navItems = document.querySelectorAll(".menu-item, .project-item");
  const tabTriggers = document.querySelectorAll("[data-target]");
  const tabContents = document.querySelectorAll(".tab-content");

  // Fungsi untuk berpindah tab konten & status active sidebar
  function switchTab(targetId) {
    tabContents.forEach(function (content) {
      content.classList.remove("active");
    });

    const activeContent = document.getElementById(targetId);
    if (activeContent) {
      activeContent.classList.add("active");
    }

    navItems.forEach(function (nav) {
      nav.classList.remove("active");
      if (nav.getAttribute("data-target") === targetId) {
        nav.classList.add("active");
      }
    });
  }

  // Event klik untuk semua elemen navigasi yang memiliki atribut data-target
  tabTriggers.forEach(function (trigger) {
    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      const targetId = this.getAttribute("data-target");
      switchTab(targetId);
    });
  });

  // Simulasi interaktif: klik task card untuk mencentang/selesai
  const taskCards = document.querySelectorAll(".task-card");
  taskCards.forEach(function (card) {
    const checkbox = card.querySelector(".checkbox");
    if (checkbox) {
      card.addEventListener("click", function () {
        card.classList.toggle("completed");
        checkbox.classList.toggle("checked");
        if (checkbox.classList.contains("checked")) {
          checkbox.innerHTML = '<i class="fa-solid fa-check"></i>';
        } else {
          checkbox.innerHTML = "";
        }
      });
    }
  });

  // Simulasi submit form Create New Project
  const createForm = document.getElementById("create-project-form");
  if (createForm) {
    createForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const projInput = document.getElementById("new-proj-name");
      const projName = projInput.value.trim();

      if (projName !== "") {
        alert('Proyek "' + projName + '" berhasil dibuat!');
        projInput.value = "";
        switchTab("page-projects");
      } else {
        alert("Silakan isi nama proyek terlebih dahulu.");
      }
    });
  }

  // Simulasi submit form Contact Us
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      alert("Pesan berhasil dikirim!");
      contactForm.reset();
    });
  }
});

// Mengatur visibilitas banner alert dan mode pantau berdasarkan state serta izin peran.
function applyWorkspaceBanners(state, permission) {
  var urgentBanner = document.getElementById("org-urgent-banner");
  var oversightBanner = document.getElementById("oversight-banner");

  if (urgentBanner) {
    var hasUrgent = Boolean(state && state.activeOrgAlert);
    urgentBanner.className = hasUrgent ? "alert-banner urgent" : "alert-banner urgent is-hidden";
  }

  if (oversightBanner) {
    var isReadOnly = Boolean(permission && permission.showOversightBanner);
    oversightBanner.className = isReadOnly ? "banner-pantau" : "banner-pantau is-hidden";
  }
}

// Sinkronisasi awal banner setelah DOM siap.
document.addEventListener("DOMContentLoaded", function () {
  applyWorkspaceBanners({ activeOrgAlert: true }, { showOversightBanner: true });
});

// Kalender interaktif berbasis localStorage di dalam #page-calendar
function initWorkspaceCalendar() {
  var gridEl = document.getElementById("calendar-days");
  var monthLabelEl = document.getElementById("calendar-month-label");
  var selectedLabelEl = document.getElementById("calendar-selected-label");
  var listEl = document.getElementById("calendar-event-list");
  var formEl = document.getElementById("calendar-event-form");
  var titleInput = document.getElementById("cal-event-title");
  var tagSelect = document.getElementById("cal-event-tag");
  var addBtn = document.getElementById("cal-add-btn");
  var noteEl = document.getElementById("cal-readonly-note");
  var prevBtn = document.getElementById("cal-prev-month");
  var nextBtn = document.getElementById("cal-next-month");
  var todayBtn = document.getElementById("cal-today");

  if (!gridEl || !monthLabelEl || !listEl) {
    return;
  }

  var storageKey = "orgapp_calendar_events_v1";
  var monthNames = [
    "Januari", "Februari", "Maret", "April", "Mei", "Juni",
    "Juli", "Agustus", "September", "Oktober", "November", "Desember"
  ];

  function pad2(num) {
    return num < 10 ? "0" + num : String(num);
  }

  function toKey(dateObj) {
    return (
      dateObj.getFullYear() +
      "-" +
      pad2(dateObj.getMonth() + 1) +
      "-" +
      pad2(dateObj.getDate())
    );
  }

  function loadEvents() {
    try {
      var raw = window.localStorage.getItem(storageKey);
      if (raw) {
        return JSON.parse(raw);
      }
    } catch (err) {
      // Abaikan jika storage diblokir.
    }
    return {
      "2026-12-22": [{ title: "Evaluasi Proker Akhir Tahun", tag: "rapat" }],
      "2026-12-28": [{ title: "Batas Pengumpulan Draft LPJ", tag: "deadline" }]
    };
  }

  function saveEvents(eventsMap) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(eventsMap));
    } catch (err) {
      // Abaikan jika kuota penuh.
    }
  }

  var now = new Date();
  var viewYear = now.getFullYear();
  var viewMonth = now.getMonth();
  var selectedKey = toKey(now);
  var eventsMap = loadEvents();

  function syncReadOnlyState(forceReadOnly) {
    var oversightBanner = document.getElementById("oversight-banner");
    var isReadOnly = typeof forceReadOnly === "boolean"
      ? forceReadOnly
      : Boolean(
          oversightBanner &&
          oversightBanner.style.display !== "none" &&
          oversightBanner.className.indexOf("is-hidden") === -1
        );

    if (addBtn) {
      addBtn.disabled = isReadOnly;
    }
    if (titleInput) {
      titleInput.disabled = isReadOnly;
    }
    if (tagSelect) {
      tagSelect.disabled = isReadOnly;
    }
    if (noteEl) {
      noteEl.className = isReadOnly ? "calendar-note" : "calendar-note is-hidden";
    }
  }

  window.syncWorkspaceCalendarReadOnly = syncReadOnlyState;

  function renderAgenda() {
    selectedLabelEl.textContent = "Agenda " + selectedKey;
    while (listEl.firstChild) {
      listEl.removeChild(listEl.firstChild);
    }

    var items = eventsMap[selectedKey] || [];
    if (items.length === 0) {
      var emptyLi = document.createElement("li");
      emptyLi.className = "calendar-event-item";
      emptyLi.textContent = "Belum ada agenda pada tanggal ini.";
      listEl.appendChild(emptyLi);
      return;
    }

    for (var i = 0; i < items.length; i += 1) {
      var li = document.createElement("li");
      li.className = "calendar-event-item";
      li.textContent = "[" + items[i].tag + "] " + items[i].title;
      listEl.appendChild(li);
    }
  }

  function renderCalendar() {
    monthLabelEl.textContent = monthNames[viewMonth] + " " + viewYear;
    while (gridEl.firstChild) {
      gridEl.removeChild(gridEl.firstChild);
    }

    var firstDay = new Date(viewYear, viewMonth, 1).getDay();
    var daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    var todayKey = toKey(new Date());

    for (var pad = 0; pad < firstDay; pad += 1) {
      var emptyCell = document.createElement("div");
      emptyCell.className = "cal-day is-muted";
      gridEl.appendChild(emptyCell);
    }

    for (var day = 1; day <= daysInMonth; day += 1) {
      var cellDate = new Date(viewYear, viewMonth, day);
      var key = toKey(cellDate);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cal-day";

      if (key === todayKey) {
        btn.className += " is-today";
      }
      if (key === selectedKey) {
        btn.className += " is-selected";
      }

      var numSpan = document.createElement("span");
      numSpan.textContent = String(day);
      btn.appendChild(numSpan);

      if (eventsMap[key] && eventsMap[key].length > 0) {
        var dot = document.createElement("span");
        dot.className = "cal-dot";
        btn.appendChild(dot);
      }

      (function (chosenKey) {
        btn.addEventListener("click", function () {
          selectedKey = chosenKey;
          renderCalendar();
          renderAgenda();
        });
      })(key);

      gridEl.appendChild(btn);
    }

    renderAgenda();
    syncReadOnlyState();
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      viewMonth -= 1;
      if (viewMonth < 0) {
        viewMonth = 11;
        viewYear -= 1;
      }
      renderCalendar();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      viewMonth += 1;
      if (viewMonth > 11) {
        viewMonth = 0;
        viewYear += 1;
      }
      renderCalendar();
    });
  }

  if (todayBtn) {
    todayBtn.addEventListener("click", function () {
      var t = new Date();
      viewYear = t.getFullYear();
      viewMonth = t.getMonth();
      selectedKey = toKey(t);
      renderCalendar();
    });
  }

  if (formEl) {
    formEl.addEventListener("submit", function (e) {
      e.preventDefault();
      syncReadOnlyState();
      if (addBtn && addBtn.disabled) {
        return;
      }
      var title = titleInput ? titleInput.value.replace(/^\s+|\s+$/g, "") : "";
      if (!title) {
        return;
      }
      if (!eventsMap[selectedKey]) {
        eventsMap[selectedKey] = [];
      }
      eventsMap[selectedKey].push({
        title: title,
        tag: tagSelect ? tagSelect.value : "rapat"
      });
      saveEvents(eventsMap);
      titleInput.value = "";
      renderCalendar();
    });
  }

  renderCalendar();
}