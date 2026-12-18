const SUPABASE_URL = 'https://stglxqcvpszjeldyypqe.supabase.co';
const SUPABASE_KEY = 'sb_publishable_DcZLxdZbmcIaO0M1WnJzYg_kOA-SvVG';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 0. Настройка шапки под авторизованного пользователя
const currentUser = JSON.parse(localStorage.getItem('stazh_user') || 'null');

function initHeaderAuth() {
    const authBtn = document.getElementById('headerAuthBtn') || document.querySelector('header a[href="auth.html"]');
    const postBtn = document.getElementById('headerPostBtn');
    const navStudent = document.getElementById('navStudentLink');
    const navCompany = document.getElementById('navCompanyLink');

    if (currentUser && authBtn) {
        if (currentUser.role === 'moderator') {
            authBtn.textContent = 'Панель модератора';
            authBtn.href = 'moderator.html';
            if (navStudent) navStudent.style.display = 'none';
            if (navCompany) navCompany.style.display = 'none';
            if (postBtn) postBtn.style.display = 'none';
        } else if (currentUser.role === 'company') {
            authBtn.textContent = 'Кабинет компании';
            authBtn.href = 'company.html';
            if (navStudent) navStudent.style.display = 'none';
        } else {
            authBtn.textContent = 'Мой кабинет';
            authBtn.href = 'cabinet.html';
            if (postBtn) postBtn.style.display = 'none';
            if (navCompany) navCompany.style.display = 'none';
        }
    }
}

initHeaderAuth();

let internships = [];
let appliedIds = new Set(JSON.parse(localStorage.getItem('stazh_applied_ids') || '[]'));

const grid = document.getElementById("internshipsGrid");
const searchInput = document.getElementById("searchInput");
const specialtyFilter = document.getElementById("specialtyFilter");
const sortSelect = document.getElementById("sortSelect");
const formatRadios = document.querySelectorAll('input[name="formatFilter"]');
const countLabel = document.getElementById("countLabel");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");

function showToast(text) {
    const toast = document.getElementById("toast");
    if (!toast) {
        alert(text);
        return;
    }
    toast.textContent = text;
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 4000);
}

// Подгружаем из Supabase уже отправленные отклики текущего студента
async function syncUserApplications() {
    if (!currentUser || currentUser.role !== 'student') return;

    const contact = currentUser.telegram || currentUser.email;
    const { data, error } = await db
        .from('applications')
        .select('internship_id')
        .or(`student_name.eq."${currentUser.name}",contact.eq."${contact}"`);

    if (!error && data) {
        data.forEach(row => {
            if (row.internship_id) appliedIds.add(Number(row.internship_id));
        });
        localStorage.setItem('stazh_applied_ids', JSON.stringify([...appliedIds]));
    }
}

// 1. Загрузка реальных стажировок из Supabase
async function loadInternships() {
    if (!grid) return;

    if (countLabel) countLabel.textContent = "Загрузка стажировок...";

    await syncUserApplications();

    const { data, error } = await db
        .from('internships')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error("Ошибка загрузки из Supabase:", error.message);
        internships = [];
        if (countLabel) countLabel.textContent = "Ошибка загрузки";
        grid.innerHTML = `
            <div class="bg-zinc-900 p-10 rounded-2xl border border-zinc-800 text-center">
                <p class="text-orange-400 font-medium mb-1">Не удалось загрузить стажировки из базы данных</p>
                <p class="text-xs text-zinc-500">${error.message}</p>
            </div>`;
        return;
    }

    internships = (data || []).filter(item =>
        item.status === 'approved' || item.status === 'active' || item.status === 'published'
    );

    renderCards();
}

function quickSearch(word) {
    if (searchInput) {
        searchInput.value = word;
        renderCards();
    }
}

function resetFilters() {
    if (searchInput) searchInput.value = "";
    if (specialtyFilter) specialtyFilter.value = "all";
    if (sortSelect) sortSelect.value = "newest";
    const allRadio = document.querySelector('input[name="formatFilter"][value="all"]');
    if (allRadio) allRadio.checked = true;
    renderCards();
}

function extractSalaryNumber(salaryStr) {
    if (!salaryStr) return 0;
    const digits = String(salaryStr).replace(/\s+/g, '').match(/\d+/);
    return digits ? parseInt(digits[0], 10) : 0;
}

// 2. Отрисовка, фильтрация и сортировка карточек
function renderCards() {
    if (!grid) return;

    const query = searchInput ? searchInput.value.toLowerCase().trim() : "";
    const spec = specialtyFilter ? specialtyFilter.value : "all";
    const formatRadio = document.querySelector('input[name="formatFilter"]:checked');
    const selectedFormat = formatRadio ? formatRadio.value : "all";
    const sortBy = sortSelect ? sortSelect.value : "newest";

    const hasActiveFilters = query !== "" || spec !== "all" || selectedFormat !== "all";
    if (resetFiltersBtn) {
        resetFiltersBtn.classList.toggle("hidden", !hasActiveFilters);
    }

    let filtered = internships.filter(item => {
        const title = (item.title || "").toLowerCase();
        const company = (item.company_name || "").toLowerCase();
        const tasks = (item.tasks || "").toLowerCase();

        const matchesQuery = title.includes(query) || company.includes(query) || tasks.includes(query);
        const matchesSpec = spec === "all" || item.category === spec;
        const matchesFormat = selectedFormat === "all" || item.format === selectedFormat;
        return matchesQuery && matchesSpec && matchesFormat;
    });

    if (sortBy === "rating") {
        filtered = [...filtered].sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0));
    } else if (sortBy === "salary") {
        filtered = [...filtered].sort((a, b) => extractSalaryNumber(b.salary) - extractSalaryNumber(a.salary));
    }

    if (countLabel) countLabel.textContent = `Найдено стажировок: ${filtered.length}`;

    if (filtered.length === 0) {
        const emptyTitle = internships.length === 0
            ? "Опубликованных стажировок пока нет"
            : "По вашему запросу стажировок не найдено";
        const emptySubtitle = internships.length === 0
            ? "Новые предложения появятся здесь сразу после проверки модератором"
            : "Попробуйте сбросить фильтры или изменить поисковый запрос";

        grid.innerHTML = `
            <div class="bg-zinc-900 p-10 rounded-2xl border border-zinc-800 text-center">
                <p class="text-zinc-300 font-medium mb-1">${emptyTitle}</p>
                <p class="text-xs text-zinc-500 ${hasActiveFilters ? 'mb-4' : ''}">${emptySubtitle}</p>
                ${hasActiveFilters ? `
                    <button onclick="resetFilters()" class="btn-ghost-orange px-5 py-2 rounded-xl text-xs font-semibold cursor-pointer">
                        Сбросить фильтры
                    </button>` : ''}
            </div>`;
        return;
    }

    grid.innerHTML = filtered.map(item => {
        const isApplied = appliedIds.has(Number(item.id));
        const applyBtnHtml = isApplied
            ? `<button disabled class="px-5 py-2 text-sm font-semibold rounded-xl border border-zinc-800 bg-zinc-950 text-sky-400 cursor-default">Отклик отправлен ✓</button>`
            : `<button onclick="openApplyModal(${item.id}, '${(item.title || '').replace(/'/g, "\\'")}')" class="btn-ghost-orange px-5 py-2 text-sm font-semibold rounded-xl cursor-pointer">Откликнуться</button>`;

        return `
        <div class="internship-card">
            <div class="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-3">
                <div>
                    <a href="vacancy.html?id=${item.id}" class="card-title-link">${item.title}</a>
                    <p class="card-salary">${item.salary || 'По договоренности'}</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <span class="inline-flex items-center gap-1 bg-zinc-950 text-sky-400 text-xs font-semibold px-3 py-1 rounded-full border border-zinc-800">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path></svg>
                        Проверено
                    </span>
                    <span class="inline-flex items-center gap-1 bg-zinc-950 text-orange-400 text-xs font-bold px-2.5 py-1 rounded-full border border-zinc-800">
                        <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                        ${item.rating || '5.0'}
                    </span>
                </div>
            </div>

            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-400 mb-4">
                <span class="font-semibold text-zinc-200">${item.company_name}</span>
                <span>•</span>
                <span class="bg-zinc-950 border border-zinc-800 text-zinc-400 px-2.5 py-0.5 rounded-md text-xs font-medium">${item.format}</span>
                <span>•</span>
                <span class="text-xs text-zinc-500">Без коммерческого опыта</span>
            </div>

            <p class="text-sm text-zinc-400 mb-5 leading-relaxed">${item.tasks}</p>

            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-zinc-800">
                <div class="text-xs text-zinc-400">
                    <span class="font-semibold text-zinc-300">Наставник:</span> ${item.mentor || 'Назначается при выходе'}
                </div>
                <div class="flex items-center gap-3">
                    <a href="vacancy.html?id=${item.id}" class="btn-ghost-sky px-5 py-2 text-sm font-medium rounded-xl">Подробнее</a>
                    ${applyBtnHtml}
                </div>
            </div>
        </div>
    `}).join("");
}

// 3. Модальное окно и отправка отклика в таблицу applications
function openApplyModal(id, title) {
    if (currentUser && currentUser.role !== 'student') {
        showToast("Откликаться на стажировки могут только студенты");
        return;
    }

    const modal = document.getElementById('applyModal');
    if (!modal) return;

    document.getElementById('modalInternshipId').value = id;
    document.getElementById('modalVacancyTitle').textContent = title;

    if (currentUser) {
        document.getElementById('applyName').value = currentUser.name || '';
        document.getElementById('applyUniversity').value = currentUser.university || '';
        document.getElementById('applySkills').value = currentUser.skills || '';
        document.getElementById('applyContact').value = currentUser.telegram || currentUser.email || '';
    }

    modal.classList.remove('hidden');
}

function closeApplyModal() {
    const modal = document.getElementById('applyModal');
    if (modal) modal.classList.add('hidden');
}

async function submitApplication(event) {
    event.preventDefault();

    const id = Number(document.getElementById('modalInternshipId').value);
    const title = document.getElementById('modalVacancyTitle').textContent;
    const studentName = document.getElementById('applyName').value.trim();
    const university = document.getElementById('applyUniversity').value.trim();
    const skills = document.getElementById('applySkills').value.trim();
    const contact = document.getElementById('applyContact').value.trim();
    const submitBtn = document.getElementById('applySubmitBtn');

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Отправка...';
    }

    const { error } = await db.from('applications').insert([
        {
            internship_id: id,
            student_name: studentName,
            university: university,
            skills: skills,
            contact: contact,
            status: 'new'
        }
    ]);

    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Отправить отклик';
    }

    if (error) {
        showToast("Ошибка при отправке: " + error.message);
        return;
    }

    appliedIds.add(id);
    localStorage.setItem('stazh_applied_ids', JSON.stringify([...appliedIds]));

    closeApplyModal();
    renderCards();
    showToast(`Отклик на «${title}» успешно отправлен!`);
}

const applyModalEl = document.getElementById('applyModal');
if (applyModalEl) {
    applyModalEl.addEventListener('click', (e) => {
        if (e.target === applyModalEl) closeApplyModal();
    });
}

if (searchInput) searchInput.addEventListener("input", renderCards);
if (specialtyFilter) specialtyFilter.addEventListener("change", renderCards);
formatRadios.forEach(radio => radio.addEventListener("change", renderCards));

loadInternships();