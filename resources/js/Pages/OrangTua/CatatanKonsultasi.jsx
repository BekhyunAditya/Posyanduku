import { useForm, usePage } from '@inertiajs/react';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';
import ibuAnakImg from '@/Assets/images/catatan-Konsul.png';

function formatDate(value) {
    if (!value) return 'Tanggal belum tersedia';
    const dateKey = String(value).slice(0, 10);
    const [year, month, day] = dateKey.split('-').map(Number);
    if (!year || !month || !day) return 'Tanggal belum tersedia';

    return new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    }).format(new Date(year, month - 1, day));
}

export default function CatatanKonsultasi({ children = [], upcomingSchedules = [] }) {
    const { flash = {} } = usePage().props;
    const initialChild = children[0] ?? null;
    const initialSchedule = upcomingSchedules.find(
        (schedule) => schedule.posyandu_id === initialChild?.posyandu_id,
    );
    const form = useForm({
        child_id: initialChild ? String(initialChild.id) : '',
        posyandu_schedule_id: initialSchedule ? String(initialSchedule.id) : '',
        title: '',
        eating_pattern_notes: '',
        questions: '',
    });

    const selectedChild = children.find((child) => String(child.id) === form.data.child_id);
    const availableSchedules = upcomingSchedules.filter(
        (schedule) => schedule.posyandu_id === selectedChild?.posyandu_id,
    );

    const handleSubmit = (event) => {
        event.preventDefault();
        form.post(route('ortu.consultation-notes.store'), { preserveScroll: true });
    };

    const updateField = (field) => (event) => {
        form.setData(field, event.target.value);
        form.clearErrors(field);
    };

    const handleChildChange = (event) => {
        form.setData((data) => ({
            ...data,
            child_id: event.target.value,
            posyandu_schedule_id: '',
        }));
        form.clearErrors('child_id', 'posyandu_schedule_id');
    };

    return (
        <div className="min-h-screen bg-[#F7F5F0] flex flex-col pb-14">
            <NavbarOrtu />

            <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-8">
                <section className="bg-white rounded-[28px] p-7 sm:p-11 shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
                    <h1 className="text-2xl sm:text-[32px] font-bold text-[#2E5780] tracking-tight">
                        Catatan untuk konsultasi
                    </h1>

                    {flash.status && (
                        <p role="status" className="mt-4 rounded-xl bg-green-50 border border-green-200 p-3 text-sm font-medium text-green-800">
                            {flash.status}
                        </p>
                    )}

                    {!children.length ? (
                        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                            <p>Tambahkan profil anak terlebih dahulu agar catatan dapat dikaitkan dengan akun keluarga.</p>
                            <a href={route('ortu.children.create')} className="mt-3 inline-block font-semibold underline">
                                Tambah profil anak
                            </a>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 mt-6 items-center">
                            <div className="lg:col-span-4 flex justify-center">
                                <div className="w-full max-w-[260px] aspect-[3/4] rounded-[22px] bg-gradient-to-b from-[#E5F0FA] via-[#CBE0F5] to-[#A4C6E8] overflow-hidden flex items-end justify-center shadow-[0_4px_16px_rgba(46,87,128,0.08)]">
                                    <img
                                        src={ibuAnakImg}
                                        alt="Orang tua menyiapkan catatan konsultasi"
                                        className="w-full h-full object-cover object-top select-none"
                                    />
                                </div>
                            </div>

                            <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-4">
                                <h2 className="text-lg sm:text-[21px] font-bold text-[#F3831E] tracking-tight">
                                    Catatan konsultasi keluarga
                                </h2>

                                <div>
                                    <label htmlFor="child_id" className="block text-xs font-bold text-[#1E293B] mb-1.5">
                                        Catatan untuk anak
                                    </label>
                                    <select
                                        id="child_id"
                                        name="child_id"
                                        value={form.data.child_id}
                                        onChange={handleChildChange}
                                        required
                                        aria-invalid={Boolean(form.errors.child_id)}
                                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-400/75 text-xs sm:text-sm text-slate-700 focus:outline-none focus:border-[#2E5780]"
                                    >
                                        {children.map((child) => (
                                            <option key={child.id} value={child.id}>
                                                {child.nickname || child.name}
                                            </option>
                                        ))}
                                    </select>
                                    {form.errors.child_id && <p role="alert" className="mt-1 text-xs text-red-700">{form.errors.child_id}</p>}
                                </div>

                                <div>
                                    <label htmlFor="posyandu_schedule_id" className="block text-xs font-bold text-[#1E293B] mb-1.5">
                                        Jadwal kunjungan (opsional)
                                    </label>
                                    <select
                                        id="posyandu_schedule_id"
                                        name="posyandu_schedule_id"
                                        value={form.data.posyandu_schedule_id}
                                        onChange={updateField('posyandu_schedule_id')}
                                        aria-invalid={Boolean(form.errors.posyandu_schedule_id)}
                                        className="w-full px-4 py-2.5 rounded-xl bg-white border border-slate-400/75 text-xs sm:text-sm text-slate-700 focus:outline-none focus:border-[#2E5780]"
                                    >
                                        <option value="">Tidak dikaitkan ke jadwal tertentu</option>
                                        {availableSchedules.map((schedule) => (
                                            <option key={schedule.id} value={schedule.id}>
                                                {formatDate(schedule.scheduled_date)} — {schedule.title}
                                            </option>
                                        ))}
                                    </select>
                                    {form.errors.posyandu_schedule_id && <p role="alert" className="mt-1 text-xs text-red-700">{form.errors.posyandu_schedule_id}</p>}
                                </div>

                                <div>
                                    <label htmlFor="eating_pattern_notes" className="block text-xs font-bold text-[#1E293B] mb-1.5">
                                        Hal terkait pola makan yang ingin dibahas (opsional)
                                    </label>
                                    <textarea
                                        id="eating_pattern_notes"
                                        name="eating_pattern_notes"
                                        rows={3}
                                        maxLength={2000}
                                        value={form.data.eating_pattern_notes}
                                        onChange={updateField('eating_pattern_notes')}
                                        placeholder="Contoh: anak sedang sulit makan sayur"
                                        aria-invalid={Boolean(form.errors.eating_pattern_notes)}
                                        className="w-full px-4 py-3 rounded-xl bg-white border border-slate-400/75 text-xs sm:text-sm text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:border-[#2E5780] resize-none"
                                    />
                                    {form.errors.eating_pattern_notes && <p role="alert" className="mt-1 text-xs text-red-700">{form.errors.eating_pattern_notes}</p>}
                                </div>

                                <div>
                                    <label htmlFor="questions" className="block text-xs font-bold text-[#1E293B] mb-1.5">
                                        Pertanyaan untuk petugas
                                    </label>
                                    <textarea
                                        id="questions"
                                        name="questions"
                                        rows={3}
                                        maxLength={2000}
                                        required
                                        value={form.data.questions}
                                        onChange={updateField('questions')}
                                        placeholder="Tuliskan pertanyaan yang ingin disampaikan"
                                        aria-invalid={Boolean(form.errors.questions)}
                                        className="w-full px-4 py-3 rounded-xl bg-white border border-slate-400/75 text-xs sm:text-sm text-[#1E293B] placeholder:text-slate-400 focus:outline-none focus:border-[#2E5780] resize-none"
                                    />
                                    {form.errors.questions && <p role="alert" className="mt-1 text-xs text-red-700">{form.errors.questions}</p>}
                                </div>

                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={form.processing}
                                        className="w-full bg-[#2E5780] hover:bg-[#234466] disabled:opacity-60 disabled:cursor-wait text-white text-xs sm:text-[13px] font-semibold py-3 px-6 rounded-full transition-colors cursor-pointer"
                                    >
                                        {form.processing ? 'Menyimpan…' : 'Simpan Catatan'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
