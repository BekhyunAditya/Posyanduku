import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function ResetPassword({ token, email }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        token,
        email: email ?? '',
        password: '',
        password_confirmation: '',
    });

    const submit = (event) => {
        event.preventDefault();
        post(route('password.store'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <PublicLayout>
            <Head title="Atur ulang kata sandi" />

            <main className="mx-auto mt-10 w-full max-w-lg px-4 sm:px-6">
                <section className="rounded-[24px] bg-white p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] sm:p-9">
                    <p className="text-xs font-semibold text-[#2E5780]">Pemulihan akun</p>
                    <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#2E5780]">
                        Buat kata sandi baru
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        Atur ulang kata sandi untuk kembali mengakses akun Posyanduku Anda.
                    </p>

                    <form onSubmit={submit} className="mt-6 flex flex-col gap-5">
                        <div>
                            <InputLabel htmlFor="email" value="Email terdaftar" />
                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="username"
                                autoFocus={!email}
                                required
                                value={data.email}
                                onChange={(event) => setData('email', event.target.value)}
                                aria-invalid={Boolean(errors.email)}
                                aria-describedby={errors.email ? 'email-error' : undefined}
                                className="mt-2 w-full rounded-xl border border-slate-400/80 px-4 py-3 text-sm text-[#1E293B] focus:border-[#2E5780] focus:ring-[#2E5780]"
                            />
                            <InputError id="email-error" message={errors.email} className="mt-2" role="alert" />
                        </div>

                        <div>
                            <InputLabel htmlFor="password" value="Kata sandi baru" />
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                autoFocus={Boolean(email)}
                                required
                                minLength={8}
                                value={data.password}
                                onChange={(event) => setData('password', event.target.value)}
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby="password-help password-error"
                                className="mt-2 w-full rounded-xl border border-slate-400/80 px-4 py-3 text-sm text-[#1E293B] focus:border-[#2E5780] focus:ring-[#2E5780]"
                            />
                            <p id="password-help" className="mt-2 text-xs text-slate-600">Gunakan minimal 8 karakter.</p>
                            <InputError id="password-error" message={errors.password} className="mt-2" role="alert" />
                        </div>

                        <div>
                            <InputLabel htmlFor="password_confirmation" value="Konfirmasi kata sandi baru" />
                            <input
                                id="password_confirmation"
                                name="password_confirmation"
                                type="password"
                                autoComplete="new-password"
                                required
                                value={data.password_confirmation}
                                onChange={(event) => setData('password_confirmation', event.target.value)}
                                aria-invalid={Boolean(errors.password_confirmation)}
                                aria-describedby={errors.password_confirmation ? 'password-confirmation-error' : undefined}
                                className="mt-2 w-full rounded-xl border border-slate-400/80 px-4 py-3 text-sm text-[#1E293B] focus:border-[#2E5780] focus:ring-[#2E5780]"
                            />
                            <InputError id="password-confirmation-error" message={errors.password_confirmation} className="mt-2" role="alert" />
                        </div>

                        <InputError message={errors.token} role="alert" />

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full cursor-pointer rounded-full bg-[#2E5780] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#234466] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E5780] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'Menyimpan...' : 'Simpan kata sandi baru'}
                        </button>
                    </form>

                    <div className="mt-5 flex flex-col items-center gap-3 text-sm font-semibold text-[#2E5780]">
                        <Link href={route('password.request')} className="hover:underline">
                            Tautan kedaluwarsa? Minta tautan baru
                        </Link>
                        <Link href={route('login')} className="hover:underline">Kembali ke halaman masuk</Link>
                    </div>
                </section>
            </main>
        </PublicLayout>
    );
}
