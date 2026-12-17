const SUPABASE_URL = 'https://supabase.co';
const SUPABASE_KEY = 'sb_publishable_DcZLxdZbmcIaO0M1WnJzYg_kOA-SvVG';
const db = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

let internships = []; // Сюда загрузим данные из Supabase

const grid = document.getElementById("internshipsGrid");
const searchInput = document.getElementById("searchInput");
const specialtyFilter = document.getElementById("specialtyFilter");
const countLabel = document.getElementById("countLabel");

// 1. Загружаем стажировки из базы Supabase
async function loadInternships() {
    if (!grid) return;

    const { data, error } = await db
        .from('internships')
        .select('*')
        .eq('status', 'published');

    if (error) {
        grid.innerHTML = `<p class="text-red-500">Ошибка загрузки из базы: ${error.message}</p>`;
        return;
    }

    internships = data;
    renderCards();
}

// 2. Рисуем карточки и фильтруем по поиску и направлению
function renderCards() {
    const query = searchInput ? searchInput.value.toLowerCase() : "";
    const spec = specialtyFilter ? specialtyFilter.value : "all";

    const filtered = internships.filter(item => {
        const matchesQuery = item.title.toLowerCase().includes(query) || item.company_name.toLowerCase().includes(query);
        const matchesSpec = spec === "all" || item.category === spec;
        return matchesQuery && matchesSpec;
    });

    if (countLabel) countLabel.textContent = `Найдено: ${filtered.length}`;

    if (filtered.length === 0) {
        grid.innerHTML = `<p class="text-slate-400 col-span-full text-center py-8">По вашему запросу стажировок пока не найдено.</p>`;
        return;
    }

    grid.innerHTML = filtered.map(item => `
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md transition">
            <div>
                <div class="flex justify-between items-start mb-3">
                    <span class="bg-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full">✓ Проверено модератором</span>
                    <span class="text-sm font-bold text-amber-500">★ ${item.rating}</span>
                </div>
                <h3 class="text-lg font-bold mb-1">${item.title}</h3>
                <p class="text-sm text-slate-500 mb-3">${item.company_name}</p>
                <p class="text-xl font-bold text-sky-600 mb-3">${item.salary}</p>
                <div class="text-xs text-slate-600 space-y-1 mb-5 bg-slate-50 p-3 rounded-lg">
                    <p><strong>Формат:</strong> ${item.format}</p>
                    <p><strong>Задачи:</strong> ${item.tasks}</p>
                    <p><strong>Наставник:</strong> ${item.mentor}</p>
                </div>
            </div>
            <button onclick="applyJob(${item.id}, '${item.title}')" class="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-2.5 rounded-xl transition cursor-pointer">
                Откликнуться в 1 клик
            </button>
        </div>
    `).join("");
}

// 3. Отправка реального отклика в таблицу applications в Supabase
async function applyJob(id, title) {
    const studentName = prompt("Введите ваше ФИО и ВУЗ:");
    if (!studentName) return;
    const contact = prompt("Введите ваш Telegram или телефон для связи:");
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
        alert("Ошибка при отправке отклика: " + error.message);
    } else if (toast) {
        toast.textContent = `Вы откликнулись на «${title}»! Заявка сохранена в базе.`;
        toast.classList.remove("hidden");
        setTimeout(() => toast.classList.add("hidden"), 4000);
    }
}

if (searchInput) searchInput.addEventListener("input", renderCards);
if (specialtyFilter) specialtyFilter.addEventListener("change", renderCards);

loadInternships();