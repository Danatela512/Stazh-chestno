const SUPABASE_URL = 'https://stglxqcvpszjeldyypqe.supabase.co';
const SUPABASE_KEY = 'sb_publishable_DcZLxdZbmcIaO0M1WnJzYg_kOA-SvVG';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Временные карточки для работы над дизайном (пока база пустая)
let internships = [
    {
        id: 1,
        title: "Junior Frontend-разработчик (стажер)",
        company_name: "Т-Банк Образование",
        category: "IT",
        format: "Удаленно",
        salary: "45 000 ₽ / мес",
        tasks: "Верстка интерфейсов личного кабинета на HTML/CSS, работа с наставником и участие в командных созвонах.",
        mentor: "Алексей Смирнов, Senior Frontend",
        rating: "4.9"
    },
    {
        id: 2,
        title: "Стажер UI/UX дизайнер",
        company_name: "Яндекс Практикум",
        category: "Дизайн",
        format: "Гибрид",
        salary: "40 000 ₽ / мес",
        tasks: "Проектирование макетов страниц в Figma, сборка компонентов для дизайн-системы и тестирование интерфейсов.",
        mentor: "Мария Волкова, Product Designer",
        rating: "4.8"
    }
];

const grid = document.getElementById("internshipsGrid");
const searchInput = document.getElementById("searchInput");
const specialtyFilter = document.getElementById("specialtyFilter");
const countLabel = document.getElementById("countLabel");

async function loadInternships() {
    if (!grid) return;
    renderCards();
}

function quickSearch(word) {
    if (searchInput) {
        searchInput.value = word;
        renderCards();
    }
}

function renderCards() {
    const query = searchInput ? searchInput.value.toLowerCase() : "";
    const spec = specialtyFilter ? specialtyFilter.value : "all";
    const formatRadio = document.querySelector('input[name="formatFilter"]:checked');
    const selectedFormat = formatRadio ? formatRadio.value : "all";

    const filtered = internships.filter(item => {
        const matchesQuery = item.title.toLowerCase().includes(query) || item.company_name.toLowerCase().includes(query) || item.tasks.toLowerCase().includes(query);
        const matchesSpec = spec === "all" || item.category === spec;
        const matchesFormat = selectedFormat === "all" || item.format === selectedFormat;
        return matchesQuery && matchesSpec && matchesFormat;
    });

    if (countLabel) countLabel.textContent = `Найдено стажировок: ${filtered.length}`;

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="bg-zinc-900 p-10 rounded-2xl border border-zinc-800 text-center">
                <p class="text-zinc-300 font-medium mb-1">По вашему запросу стажировок пока не найдено</p>
                <p class="text-xs text-zinc-500">Попробуйте сбросить фильтры или изменить поисковый запрос</p>
            </div>`;
        return;
    }

    grid.innerHTML = filtered.map(item => `
        <div class="internship-card">
            <div class="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-3">
                <div>
                    <a href="vacancy.html?id=${item.id}" class="card-title-link">${item.title}</a>
                    <p class="card-salary">${item.salary}</p>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                    <span class="inline-flex items-center gap-1 bg-zinc-950 text-sky-400 text-xs font-semibold px-3 py-1 rounded-full border border-zinc-800">
                        <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path></svg>
                        Проверено
                    </span>
                    <span class="inline-flex items-center gap-1 bg-zinc-950 text-orange-400 text-xs font-bold px-2.5 py-1 rounded-full border border-zinc-800">
                        <svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>
                        ${item.rating}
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
                    <span class="font-semibold text-zinc-300">Наставник:</span> ${item.mentor}
                </div>
                <div class="flex items-center gap-3">
                    <a href="vacancy.html?id=${item.id}" class="btn-ghost-sky px-5 py-2 text-sm font-medium rounded-xl">Подробнее</a>
                    <button onclick="applyJob(${item.id}, '${item.title}')" class="btn-ghost-orange px-5 py-2 text-sm font-semibold rounded-xl cursor-pointer">
                        Откликнуться
                    </button>
                </div>
            </div>
        </div>
    `).join("");
}

async function applyJob(id, title) {
    const studentName = prompt("Введите ваше ФИО и ВУЗ:");
    if (!studentName) return;
    const contact = prompt("Ваш Telegram или телефон для связи:");
    if (!contact) return;

    const { error } = await db.from('applications').insert([
        {
            internship_id: id,
            student_name: studentName,
            university: "Указан в анкете",
            contact: contact
        }
    ]);

    const toast = document.getElementById("toast");
    if (error) {
        alert("Ошибка при отправке: " + error.message);
    } else if (toast) {
        toast.textContent = `Отклик на «${title}» отправлен!`;
        toast.classList.remove("hidden");
        setTimeout(() => toast.classList.add("hidden"), 4000);
    }
}

if (searchInput) searchInput.addEventListener("input", renderCards);
if (specialtyFilter) specialtyFilter.addEventListener("change", renderCards);

loadInternships();