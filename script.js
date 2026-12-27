// ---- Theme Toggle (follows Modern Web Guidance dark-mode-toggle) ----
const themeMeta = document.querySelector('meta[name="color-scheme"]');
const themeToggle = document.getElementById('themeToggle');
const themeToggleLabel = document.getElementById('themeToggleLabel');
const colorSchemeMql = window.matchMedia('(prefers-color-scheme: dark)');

function getStoredScheme() {
    try {
        const value = localStorage.getItem('color-scheme');
        return value === 'light' || value === 'dark' ? value : null;
    } catch (e) {
        return null;
    }
}

function getRenderedScheme() {
    const stored = getStoredScheme();
    if (stored) return stored;
    return colorSchemeMql.matches ? 'dark' : 'light';
}

function syncThemeUI() {
    const stored = getStoredScheme();
    if (themeMeta) {
        themeMeta.content = stored ?? 'light dark';
    }
    const rendered = getRenderedScheme();
    const nextActionText = rendered === 'dark' ? 'Beralih ke mode terang' : 'Beralih ke mode gelap';
    if (themeToggle) {
        themeToggle.setAttribute('aria-label', nextActionText);
    }
    if (themeToggleLabel) {
        themeToggleLabel.textContent = nextActionText;
    }
}

if (themeToggle) {
    themeToggle.addEventListener('click', () => {
        const rendered = getRenderedScheme();
        const target = rendered === 'dark' ? 'light' : 'dark';
        const osScheme = colorSchemeMql.matches ? 'dark' : 'light';

        try {
            if (target !== osScheme) {
                localStorage.setItem('color-scheme', target);
            } else {
                localStorage.removeItem('color-scheme');
            }
        } catch (e) {
            // Apply temporarily even if storage is blocked
        }

        if (themeMeta) {
            themeMeta.content = target !== osScheme ? target : 'light dark';
        }
        syncThemeUI();
    });
}

colorSchemeMql.addEventListener('change', syncThemeUI);
window.addEventListener('storage', (event) => {
    if (event.key === 'color-scheme') {
        syncThemeUI();
    }
});
syncThemeUI();

// ---- Mobile Navigation Menu ----
const hamburger = document.getElementById('hamburger');
const navLinksList = document.getElementById('navLinks');
const menuLabel = hamburger ? hamburger.querySelector('.menu-toggle-label') : null;

function setMenuOpen(open, returnFocus = false) {
    if (!hamburger || !navLinksList) return;
    navLinksList.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    hamburger.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
    if (menuLabel) {
        menuLabel.textContent = open ? 'Tutup' : 'Menu';
    }
    if (!open && returnFocus) {
        hamburger.focus();
    }
}

if (hamburger && navLinksList) {
    hamburger.addEventListener('click', () => {
        const isOpen = navLinksList.classList.contains('open');
        setMenuOpen(!isOpen);
    });

    navLinksList.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMenuOpen(false));
    });

    document.addEventListener('click', (event) => {
        if (!navLinksList.classList.contains('open')) return;
        if (!event.target.closest('#navbar')) {
            setMenuOpen(false);
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && navLinksList.classList.contains('open')) {
            setMenuOpen(false, true);
        }
    });
}

// ---- Header Scroll State & Active Nav Highlight ----
const navbar = document.getElementById('navbar');
const sections = Array.from(document.querySelectorAll('main section[id]'));
const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));

function updateNavOnScroll() {
    if (navbar) {
        navbar.classList.toggle('scrolled', window.scrollY > 24);
    }

    let currentId = sections.length ? sections[0].id : '';
    const offset = window.scrollY + 140;
    sections.forEach((sec) => {
        if (offset >= sec.offsetTop) {
            currentId = sec.id;
        }
    });

    navAnchors.forEach((anchor) => {
        const isCurrent = anchor.getAttribute('href') === `#${currentId}`;
        anchor.classList.toggle('is-current', isCurrent);
        if (isCurrent) {
            anchor.setAttribute('aria-current', 'true');
        } else {
            anchor.removeAttribute('aria-current');
        }
    });
}

window.addEventListener('scroll', updateNavOnScroll, { passive: true });
updateNavOnScroll();

// ---- Scroll Reveal & Count-Up (respects prefers-reduced-motion) ----
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const reveals = document.querySelectorAll('.reveal');

if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('visible'));
} else {
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08 });
    reveals.forEach((el) => revealObserver.observe(el));
}

function animateCount(el, target) {
    if (prefersReducedMotion) {
        el.textContent = target.toLocaleString('id-ID');
        return;
    }
    const duration = 1100;
    const startTime = performance.now();
    function tick(now) {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target).toLocaleString('id-ID');
        if (progress < 1) {
            requestAnimationFrame(tick);
        } else {
            el.textContent = target.toLocaleString('id-ID');
        }
    }
    requestAnimationFrame(tick);
}

const countEls = document.querySelectorAll('[data-count]');
if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    countEls.forEach((el) => {
        el.textContent = parseInt(el.dataset.count, 10).toLocaleString('id-ID');
    });
} else {
    const countObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                animateCount(entry.target, parseInt(entry.target.dataset.count, 10));
                countObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.4 });
    countEls.forEach((el) => countObserver.observe(el));
}

// ---- Projects Filter & Live Search with Empty State ----
const filterButtons = Array.from(document.querySelectorAll('.filter-btn[data-filter]'));
const projectItems = Array.from(document.querySelectorAll('.project-item'));
const projectSearch = document.getElementById('projectSearch');
const projectResultStatus = document.getElementById('projectResultStatus');
const projectsEmptyState = document.getElementById('projectsEmptyState');
const projectsEmptyText = document.getElementById('projectsEmptyText');
const resetProjectsFilter = document.getElementById('resetProjectsFilter');

let activeCategory = 'all';

function applyProjectFilters() {
    const query = projectSearch ? projectSearch.value.trim().toLowerCase() : '';
    let visibleCount = 0;

    projectItems.forEach((item) => {
        const categories = (item.dataset.category || '').split(/\s+/);
        const searchable = (item.dataset.search || item.textContent || '').toLowerCase();
        const matchesCat = activeCategory === 'all' || categories.includes(activeCategory);
        const matchesQuery = !query || searchable.includes(query);
        const shouldShow = matchesCat && matchesQuery;

        item.hidden = !shouldShow;
        if (shouldShow) {
            visibleCount += 1;
            item.classList.add('visible');
        }
    });

    if (projectResultStatus) {
        projectResultStatus.textContent = `Menampilkan ${visibleCount} dari ${projectItems.length} proyek.`;
    }

    if (projectsEmptyState) {
        projectsEmptyState.hidden = visibleCount > 0;
        if (visibleCount === 0 && projectsEmptyText) {
            if (query) {
                projectsEmptyText.textContent = `Tidak ditemukan proyek untuk kata kunci "${projectSearch.value.trim()}" pada kategori yang dipilih. Hapus kata kunci atau tampilkan semua proyek.`;
            } else {
                projectsEmptyText.textContent = 'Belum ada proyek pada kategori yang dipilih. Klik tombol di bawah untuk menampilkan kembali seluruh proyek.';
            }
        }
    }
}

filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
        activeCategory = btn.dataset.filter || 'all';
        filterButtons.forEach((b) => {
            const isSelected = b === btn;
            b.classList.toggle('is-active', isSelected);
            b.setAttribute('aria-pressed', String(isSelected));
        });
        applyProjectFilters();
    });
});

if (projectSearch) {
    projectSearch.addEventListener('input', applyProjectFilters);
}

if (resetProjectsFilter) {
    resetProjectsFilter.addEventListener('click', () => {
        activeCategory = 'all';
        filterButtons.forEach((b) => {
            const isAll = b.dataset.filter === 'all';
            b.classList.toggle('is-active', isAll);
            b.setAttribute('aria-pressed', String(isAll));
        });
        if (projectSearch) {
            projectSearch.value = '';
            projectSearch.focus();
        }
        applyProjectFilters();
    });
}

// ---- Copy Email Button ----
const copyButtons = Array.from(document.querySelectorAll('[data-copy-email]'));
const copyStatus = document.getElementById('copyStatus');

async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch (e) {
            // Fall through to legacy execCommand copy fallback
        }
    }
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    if (!ok) {
        throw new Error('Clipboard copy rejected');
    }
    return true;
}

copyButtons.forEach((btn) => {
    const labelSpan = btn.querySelector('.copy-btn-text');
    const originalLabel = labelSpan ? labelSpan.textContent : 'Salin Email';
    let resetTimer = null;

    btn.addEventListener('click', async () => {
        const email = btn.dataset.copyEmail;
        if (!email) return;

        try {
            await copyToClipboard(email);
            btn.classList.add('is-copied');
            if (labelSpan) labelSpan.textContent = 'Email Tersalin';
            if (copyStatus) {
                copyStatus.textContent = `Alamat email ${email} berhasil disalin.`;
            }
            if (resetTimer) clearTimeout(resetTimer);
            resetTimer = setTimeout(() => {
                btn.classList.remove('is-copied');
                if (labelSpan) labelSpan.textContent = originalLabel;
            }, 2500);
        } catch (err) {
            if (copyStatus) {
                copyStatus.textContent = `Gagal menyalin otomatis. Silakan salin manual: ${email}`;
            }
        }
    });
});

// ---- Native Dialog Lightbox (Modern Web Guidance) ----
const galleryItemsData = [
    {
        src: 'img/broadcast-tech.jpg',
        width: 1024,
        height: 575,
        category: 'Technical Operator',
        title: 'Operasional Live-Streaming',
        caption: 'Eksekusi produksi penyiaran hybrid menggunakan OBS/vMix dan perangkat audio-visual di lingkungan FST UIN Sunan Kalijaga.',
        alt: 'Operasional live-streaming dan perangkat audio-visual'
    },
    {
        src: 'img/coding-session.jpg',
        width: 1024,
        height: 575,
        category: 'Pengembangan',
        title: 'Sesi Pemrograman & Persiapan Sistem',
        caption: 'Sesi pengerjaan proyek pengembangan aplikasi web dan persiapan teknis kegiatan operasional.',
        alt: 'Sesi pemrograman dan persiapan sistem di depan laptop'
    },
    {
        src: 'img/lab-coordination.jpg',
        width: 1024,
        height: 575,
        category: 'Koordinasi Teknis',
        title: 'Koordinasi Siaran & Perangkat Ruang Kontrol',
        caption: 'Koordinasi langsung bersama tim acara dan pemantauan perangkat siaran selama kegiatan berlangsung.',
        alt: 'Koordinasi siaran dan pemantauan perangkat ruang kontrol'
    },
    {
        src: 'img/fst-community.jpg',
        width: 1024,
        height: 575,
        category: 'Lingkungan Kampus',
        title: 'Kebersamaan Mahasiswa FST UIN Sunan Kalijaga',
        caption: 'Dokumentasi kebersamaan bersama rekan mahasiswa dan panitia kegiatan di gedung Fakultas Sains dan Teknologi.',
        alt: 'Kebersamaan mahasiswa di Fakultas Sains dan Teknologi UIN Sunan Kalijaga'
    },
    {
        src: 'img/academic-seminar.jpg',
        width: 1024,
        height: 576,
        category: 'Kegiatan Fakultas',
        title: 'Forum Akademik Bersama Dosen & Mahasiswa',
        caption: 'Dokumentasi bersama jajaran dosen dan rekan tim kegiatan di ruang pertemuan fakultas.',
        alt: 'Foto bersama dosen dan rekan di ruang pertemuan fakultas'
    },
    {
        src: 'img/auditorium-event.jpg',
        width: 1024,
        height: 682,
        category: 'Acara Kampus',
        title: 'Tim Operasional Acara Resmi Auditorium',
        caption: 'Dokumentasi bersama rekan kepanitiaan dan tim teknis pada acara resmi di auditorium kampus.',
        alt: 'Tim operasional acara resmi di auditorium kampus'
    },
    {
        src: 'img/cultural-event.jpg',
        width: 1024,
        height: 575,
        category: 'Kegiatan Kampus',
        title: 'Kebersamaan Berbusana Adat & Batik',
        caption: 'Kebersamaan bersama rekan kegiatan kampus dalam balutan busana tradisional dan batik.',
        alt: 'Dokumentasi kegiatan kampus berbusana adat dan batik'
    },
    {
        src: 'img/wisuda-uin.jpg',
        width: 682,
        height: 1024,
        category: 'Kelulusan S1',
        title: 'Wisuda S1 Informatika UIN Sunan Kalijaga',
        caption: 'Momen kelulusan resmi sarjana Teknik Informatika di Universitas Islam Negeri Sunan Kalijaga Yogyakarta.',
        alt: 'Wisuda S1 Teknik Informatika UIN Sunan Kalijaga Yogyakarta'
    },
    {
        src: 'img/wisatapas-team.jpg',
        width: 1024,
        height: 768,
        category: 'Coding Camp 2025',
        title: 'Showcase Tim Capstone WisataPas',
        caption: 'Dokumentasi bersama tim pengembang aplikasi rekomendasi wisata WisataPas pada program Coding Camp DBS Foundation.',
        alt: 'Showcase tim capstone WisataPas Coding Camp 2025'
    },
    {
        src: 'img/bangkit-team.jpg',
        width: 1024,
        height: 630,
        category: 'Bangkit Academy 2024',
        title: 'Kolaborasi Daring Tim Capstone DentifyCare',
        caption: 'Koordinasi daring dan kolaborasi tim Cloud Computing proyek DentifyCare pada program Bangkit Academy.',
        alt: 'Kolaborasi daring tim capstone Bangkit Academy 2024'
    }
];

const lightboxDialog = document.getElementById('lightboxDialog');
const lightboxImg = document.getElementById('lightboxImg');
const lightboxMeta = document.getElementById('lightboxMeta');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxCaption = document.getElementById('lightboxCaption');
const lightboxPrev = document.getElementById('lightboxPrev');
const lightboxNext = document.getElementById('lightboxNext');

let currentPhotoIdx = 0;

function renderLightbox(index) {
    const total = galleryItemsData.length;
    currentPhotoIdx = ((index % total) + total) % total;
    const item = galleryItemsData[currentPhotoIdx];
    if (!item || !lightboxImg) return;

    lightboxImg.loading = 'eager';
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;
    lightboxImg.width = item.width;
    lightboxImg.height = item.height;
    if (lightboxMeta) {
        lightboxMeta.textContent = `${item.category} · Foto ${currentPhotoIdx + 1} dari ${total}`;
    }
    if (lightboxTitle) lightboxTitle.textContent = item.title;
    if (lightboxCaption) lightboxCaption.textContent = item.caption;
}

if (lightboxDialog) {
    document.querySelectorAll('[data-lightbox-index]').forEach((trigger) => {
        trigger.addEventListener('click', () => {
            const idx = parseInt(trigger.dataset.lightboxIndex, 10);
            renderLightbox(Number.isNaN(idx) ? 0 : idx);
            lightboxDialog.showModal();
        });
    });

    if (lightboxPrev) {
        lightboxPrev.addEventListener('click', () => renderLightbox(currentPhotoIdx - 1));
    }

    if (lightboxNext) {
        lightboxNext.addEventListener('click', () => renderLightbox(currentPhotoIdx + 1));
    }

    lightboxDialog.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
            renderLightbox(currentPhotoIdx - 1);
        } else if (event.key === 'ArrowRight') {
            renderLightbox(currentPhotoIdx + 1);
        }
    });

    lightboxDialog.addEventListener('close', () => {
        lightboxDialog.returnValue = '';
    });

    // Mandatory fallback for browsers without native closedby support (e.g., Safari)
    if (!('closedBy' in HTMLDialogElement.prototype)) {
        let pressedOutside = false;
        const isOutside = (event) => {
            const rect = lightboxDialog.getBoundingClientRect();
            return (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
            );
        };
        lightboxDialog.addEventListener('pointerdown', (event) => {
            pressedOutside = isOutside(event);
        });
        lightboxDialog.addEventListener('pointerup', (event) => {
            if (pressedOutside && isOutside(event)) {
                lightboxDialog.close();
            }
            pressedOutside = false;
        });
    }
}
