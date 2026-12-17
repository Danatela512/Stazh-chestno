const internships = [
    {
        id: 1,
        title: "Стажер Frontend-разработчик",
        company: "ТехноСтарт",
        specialty: "IT",
        salary: "45 000 ₽",
        schedule: "Гибкий график, 25 ч/нед",
        mentor: "Алексей Смирнов (Senior React Dev)",
        rating: "4.9"
    },
    {
        id: 2,
        title: "Стажер интернет-маркетолог",
        company: "РостМедиа",
        specialty: "Маркетинг",
        salary: "35 000 ₽",
        schedule: "Удаленно, 20 ч/нед",
        mentor: "Елена Волкова (Head of Digital)",
        rating: "4.8"
    },
    {
        id: 3,
        title: "Стажер UI/UX дизайнер",
        company: "ПиксельЛаб",
        specialty: "Дизайн",
        salary: "40 000 ₽",
        schedule: "Гибрид, 30 ч/нед",
        mentor: "Дмитрий Орлов (Lead Product Designer)",
        rating: "5.0"
    }
];

const grid = document.getElementById("internshipsGrid");
const searchInput = document.getElementById("searchInput");
const specialtyFilter = document.getElementById("specialtyFilter");
const countLabel = document.getElementById("countLabel");

function renderCards() {
    const query = searchInput.value.toLowerCase();
    const spec = specialtyFilter.value;

    const filtered = internships.filter(item => {
        const matchesQuery = item.title.toLowerCase().includes(query) || item.company.toLowerCase().includes(query);
        const matchesSpec = spec === "all" || item.specialty === spec;
        return matchesQuery && matchesSpec;
    });

    countLabel.textContent = `Найдено: ${filtered.length}`;
    grid.innerHTML = filtered.map(item => `
        <div class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
            <div>
                <div class="flex justify-between items-start mb-3">
                    <span class="bg-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full">✓ Проверено модератором</span>
                    <span class="text-sm font-bold text-amber-500">★ ${item.rating}</span>
                </div>
                <h3 class="text-lg font-bold mb-1">${item.title}</h3>
                <p class="text-sm text-slate-500 mb-3">${item.company}</p>
                <p class="text-xl font-bold text-sky-600 mb-3">${item.salary}</p>
                <div class="text-xs text-slate-600 space-y-1 mb-5 bg-slate-50 p-3 rounded-lg">
                    <p><strong>График:</strong> ${item.schedule}</p>
                    <p><strong>Наставник:</strong> ${item.mentor}</p>
                </div>
            </div>
            <button onclick="applyJob('${item.title}')" class="w-full bg-orange-500 hover:bg-orange-600 text-white font-medium py-2.5 rounded-xl transition">
                Откликнуться в 1 клик
            </button>
        </div>
    `).join("");
}

function applyJob(title) {
    const toast = document.getElementById("toast");
    toast.textContent = `Вы откликнулись на «${title}»!`;
    toast.classList.remove("hidden");
    setTimeout(() => toast.classList.add("hidden"), 3000);
}

searchInput.addEventListener("input", renderCards);
specialtyFilter.addEventListener("change", renderCards);
renderCards();
