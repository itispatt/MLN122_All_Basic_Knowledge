/* =============================================
   MLN122 — KTCT Mác-Lênin | script.js
   ============================================= */

(function () {
  'use strict';

  // ============ Dark Mode ============
  const THEME_KEY = 'mln122-theme';
  const themeBtn = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const themeLabel = document.getElementById('theme-label');

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    if (themeIcon) themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
    if (themeLabel) themeLabel.textContent = theme === 'dark' ? 'Sáng' : 'Tối';
  }

  const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
  applyTheme(savedTheme);

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  // ============ Hamburger / Sidebar Mobile ============
  const hamburger = document.getElementById('hamburger');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');

  function openSidebar() {
    sidebar.classList.add('open');
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeSidebar() {
    sidebar.classList.remove('open');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (hamburger) hamburger.addEventListener('click', openSidebar);
  if (overlay) overlay.addEventListener('click', closeSidebar);

  // ============ Chapter Accordion ============
  document.querySelectorAll('.nav-chapter__toggle').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const chapter = this.closest('.nav-chapter');
      const isOpen = chapter.classList.contains('open');
      // Close all
      document.querySelectorAll('.nav-chapter').forEach(function (ch) {
        ch.classList.remove('open');
        ch.querySelector('.nav-chapter__toggle').classList.remove('active');
      });
      if (!isOpen) {
        chapter.classList.add('open');
        this.classList.add('active');
      }
    });
  });

  // ============ Nav Lesson Click → smooth scroll + close sidebar on mobile ============
  document.querySelectorAll('.nav-lesson').forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href').replace('#', '');
      const target = document.getElementById(targetId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (window.innerWidth <= 768) closeSidebar();
    });
  });

  // ============ Scrollspy ============
  const sections = document.querySelectorAll('.lesson[id], .chapter[id]');
  const navLinks = document.querySelectorAll('.nav-lesson');

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach(function (link) {
            link.classList.remove('active');
            if (link.getAttribute('href') === '#' + id) {
              link.classList.add('active');
              // Auto-open parent chapter
              const chapter = link.closest('.nav-chapter');
              if (chapter && !chapter.classList.contains('open')) {
                document.querySelectorAll('.nav-chapter').forEach(function (ch) {
                  ch.classList.remove('open');
                  ch.querySelector('.nav-chapter__toggle').classList.remove('active');
                });
                chapter.classList.add('open');
                chapter.querySelector('.nav-chapter__toggle').classList.add('active');
              }
            }
          });
        }
      });
    },
    { rootMargin: '-20% 0px -70% 0px', threshold: 0 }
  );

  sections.forEach(function (sec) { observer.observe(sec); });

  // ============ Flashcard Toggle ============
  document.querySelectorAll('.flashcard').forEach(function (card) {
    const question = card.querySelector('.flashcard__question');
    if (question) {
      question.addEventListener('click', function () {
        card.classList.toggle('open');
      });
    }
  });

  // ============ Quiz Filter ============
  document.querySelectorAll('.quiz-section').forEach(function (section) {
    const buttons = section.querySelectorAll('.quiz-filter-btn');
    const items = section.querySelectorAll('.quiz-item');

    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filter = this.dataset.filter;
        buttons.forEach(function (b) { b.classList.remove('active'); });
        this.classList.add('active');

        items.forEach(function (item) {
          if (filter === 'all' || item.dataset.difficulty === filter) {
            item.classList.remove('hidden');
          } else {
            item.classList.add('hidden');
          }
        });
      });
    });
  });

  // ============ Progress Tracking ============
  const PROGRESS_KEY = 'mln122-progress';

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveProgress(progress) {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  }

  function updateProgressBar() {
    const progress = loadProgress();
    const totalLessons = document.querySelectorAll('.lesson[id]').length;
    const completedCount = Object.values(progress).filter(Boolean).length;
    const pct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

    const fill = document.getElementById('progress-fill');
    const pctLabel = document.getElementById('progress-pct');
    const countLabel = document.getElementById('progress-count');

    if (fill) fill.style.width = pct + '%';
    if (pctLabel) pctLabel.textContent = pct + '%';
    if (countLabel) countLabel.textContent = completedCount + '/' + totalLessons;
  }

  function syncCompleteBtns() {
    const progress = loadProgress();
    document.querySelectorAll('.lesson__complete-btn').forEach(function (btn) {
      const lessonId = btn.dataset.lesson;
      if (progress[lessonId]) {
        btn.classList.add('completed');
        btn.querySelector('.btn-complete-text').textContent = 'Đã học xong ✓';
      } else {
        btn.classList.remove('completed');
        btn.querySelector('.btn-complete-text').textContent = 'Đánh dấu đã học xong';
      }
      // Update nav check
      const navLesson = document.querySelector('.nav-lesson[href="#' + lessonId + '"]');
      if (navLesson) {
        if (progress[lessonId]) {
          navLesson.classList.add('completed');
        } else {
          navLesson.classList.remove('completed');
        }
      }
    });
  }

  document.querySelectorAll('.lesson__complete-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      const lessonId = this.dataset.lesson;
      const progress = loadProgress();
      progress[lessonId] = !progress[lessonId];
      saveProgress(progress);
      syncCompleteBtns();
      updateProgressBar();
    });
  });

  syncCompleteBtns();
  updateProgressBar();

  // ============ Checklist (review items) ============
  const CHECKLIST_KEY = 'mln122-checklist';

  function loadChecklist() {
    try {
      return JSON.parse(localStorage.getItem(CHECKLIST_KEY)) || {};
    } catch (e) {
      return {};
    }
  }

  function saveChecklist(data) {
    localStorage.setItem(CHECKLIST_KEY, JSON.stringify(data));
  }

  document.querySelectorAll('.checklist__box').forEach(function (box) {
    const id = box.dataset.id;
    const data = loadChecklist();
    if (data[id]) box.classList.add('checked'), box.textContent = '✓';

    box.addEventListener('click', function () {
      const data = loadChecklist();
      if (data[id]) {
        delete data[id];
        box.classList.remove('checked');
        box.textContent = '';
      } else {
        data[id] = true;
        box.classList.add('checked');
        box.textContent = '✓';
      }
      saveChecklist(data);
    });
  });

  // ============ Table Row Focus ============
  document.querySelectorAll('tbody tr').forEach(function (row) {
    row.addEventListener('click', function () {
      const table = this.closest('table');
      table.querySelectorAll('tbody tr').forEach(function (r) { r.classList.remove('focused'); });
      this.classList.toggle('focused');
    });
  });

  // ============ Back to Top ============
  const backToTop = document.getElementById('back-to-top');
  window.addEventListener('scroll', function () {
    if (window.scrollY > 400) {
      backToTop.classList.add('visible');
    } else {
      backToTop.classList.remove('visible');
    }
  });

  if (backToTop) {
    backToTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ============ Search ============
  const searchInput = document.getElementById('sidebar-search');

  function debounce(fn, delay) {
    let timer;
    return function () {
      clearTimeout(timer);
      timer = setTimeout(fn, delay);
    };
  }

  if (searchInput) {
    searchInput.addEventListener('input', debounce(function () {
      const query = this.value.trim().toLowerCase();
      const navLessons = document.querySelectorAll('.nav-lesson');
      const navChapters = document.querySelectorAll('.nav-chapter');

      if (!query) {
        navLessons.forEach(function (l) { l.style.display = ''; });
        navChapters.forEach(function (ch) {
          ch.style.display = '';
          ch.classList.remove('open');
          ch.querySelector('.nav-chapter__toggle').classList.remove('active');
        });
        return;
      }

      navChapters.forEach(function (ch) {
        const chapterText = ch.querySelector('.nav-chapter__label').textContent.toLowerCase();
        const lessons = ch.querySelectorAll('.nav-lesson');
        let anyVisible = false;

        lessons.forEach(function (l) {
          const text = l.textContent.toLowerCase();
          if (text.includes(query) || chapterText.includes(query)) {
            l.style.display = '';
            anyVisible = true;
          } else {
            l.style.display = 'none';
          }
        });

        if (anyVisible || chapterText.includes(query)) {
          ch.style.display = '';
          ch.classList.add('open');
          ch.querySelector('.nav-chapter__toggle').classList.add('active');
        } else {
          ch.style.display = 'none';
        }
      });
    }, 200));
  }

})();
