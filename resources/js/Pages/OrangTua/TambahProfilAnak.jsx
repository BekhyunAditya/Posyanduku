import { useForm } from '@inertiajs/react';
import NavbarOrtu from '@/Components/layout/NavbarOrtu';
import ibuAnakImg from '@/Assets/images/ibu-anak-login.png';

const inputClass = 'w-full px-4 py-2.5 rounded-xl bg-white border border-slate-300 text-sm text-[#1E293B] focus:outline-none focus:border-[#2E5780]';

function Field({ label, name, error, children }) {
  return <div><label htmlFor={name} className="block text-xs font-bold text-[#1E293B] mb-1.5">{label}</label>{children}{error && <p className="mt-1 text-xs text-red-600">{error}</p>}</div>;
}

export default function TambahProfilAnak({ posyandus = [], auth }) {
  const form = useForm({
    name: '', nickname: '', birth_date: '', gender: '', posyandu_id: '',
    nik: '', birth_weight_kg: '', birth_height_cm: '', blood_type: '', notes: '',
  });

  const submit = (event) => {
    event.preventDefault();
    form.transform((data) => ({
      ...data,
      posyandu_id: data.posyandu_id || null,
      nik: data.nik || null,
      birth_weight_kg: data.birth_weight_kg || null,
      birth_height_cm: data.birth_height_cm || null,
      blood_type: data.blood_type || null,
    })).post(route('ortu.children.store'));
  };

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col pb-14">
      <NavbarOrtu />
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-8">
        <section className="bg-white rounded-[28px] p-7 sm:p-11 shadow-[0_4px_24px_rgba(0,0,0,0.04)]">
          <h1 className="text-2xl sm:text-[31px] font-bold text-[#2E5780] tracking-tight">Tambahkan profil anak</h1>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 mt-6 items-start">
            <div className="lg:col-span-4 flex justify-center"><div className="w-full max-w-[260px] aspect-[3/4] rounded-[22px] bg-[#E5F0FA] overflow-hidden"><img src={ibuAnakImg} alt="Ilustrasi ibu dan anak" className="w-full h-full object-cover object-top" /></div></div>
            <form onSubmit={submit} className="lg:col-span-8 w-full">
              <h2 className="text-lg sm:text-[21px] font-bold text-[#F3831E] tracking-tight">Data anak</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4 mt-4">
                <Field label="Nama lengkap" name="name" error={form.errors.name}><input id="name" required value={form.data.name} onChange={(event) => form.setData('name', event.target.value)} className={inputClass} /></Field>
                <Field label="Nama panggilan (opsional)" name="nickname" error={form.errors.nickname}><input id="nickname" value={form.data.nickname} onChange={(event) => form.setData('nickname', event.target.value)} className={inputClass} /></Field>
                <Field label="Tanggal lahir" name="birth_date" error={form.errors.birth_date}><input id="birth_date" type="date" required value={form.data.birth_date} onChange={(event) => form.setData('birth_date', event.target.value)} className={inputClass} /></Field>
                <Field label="Jenis kelamin" name="gender" error={form.errors.gender}><select id="gender" required value={form.data.gender} onChange={(event) => form.setData('gender', event.target.value)} className={inputClass}><option value="">Pilih jenis kelamin</option><option value="P">Perempuan</option><option value="L">Laki-laki</option></select></Field>
                <Field label="NIK (opsional)" name="nik" error={form.errors.nik}><input id="nik" value={form.data.nik} onChange={(event) => form.setData('nik', event.target.value)} className={inputClass} /></Field>
                <Field label="Posyandu" name="posyandu_id" error={form.errors.posyandu_id}><select id="posyandu_id" value={form.data.posyandu_id} onChange={(event) => form.setData('posyandu_id', event.target.value)} className={inputClass}><option value="">Gunakan Posyandu keluarga</option>{posyandus.map((posyandu) => <option key={posyandu.id} value={posyandu.id}>{posyandu.name} ({posyandu.code})</option>)}</select></Field>
                <Field label="Berat lahir (kg)" name="birth_weight_kg" error={form.errors.birth_weight_kg}><input id="birth_weight_kg" type="number" min="0.5" max="8" step="0.01" value={form.data.birth_weight_kg} onChange={(event) => form.setData('birth_weight_kg', event.target.value)} className={inputClass} /></Field>
                <Field label="Panjang lahir (cm)" name="birth_height_cm" error={form.errors.birth_height_cm}><input id="birth_height_cm" type="number" min="25" max="70" step="0.1" value={form.data.birth_height_cm} onChange={(event) => form.setData('birth_height_cm', event.target.value)} className={inputClass} /></Field>
                <Field label="Golongan darah" name="blood_type" error={form.errors.blood_type}><select id="blood_type" value={form.data.blood_type} onChange={(event) => form.setData('blood_type', event.target.value)} className={inputClass}><option value="">Belum diketahui</option>{['A', 'B', 'AB', 'O'].map((type) => <option key={type} value={type}>{type}</option>)}</select></Field>
                <Field label="Orang tua / wali" name="parent_name"><input id="parent_name" readOnly value={auth?.user?.name ?? ''} className={`${inputClass} bg-slate-50`} /></Field>
                <div className="sm:col-span-2"><Field label="Catatan (opsional)" name="notes" error={form.errors.notes}><textarea id="notes" rows="3" value={form.data.notes} onChange={(event) => form.setData('notes', event.target.value)} className={inputClass} /></Field></div>
              </div>
              <button type="submit" disabled={form.processing} className="mt-6 bg-[#2E5780] hover:bg-[#234466] disabled:opacity-60 text-white text-xs sm:text-[13px] font-semibold px-9 py-2.5 rounded-full">{form.processing ? 'Menyimpan…' : 'Simpan profil'}</button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
