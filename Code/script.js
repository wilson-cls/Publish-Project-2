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