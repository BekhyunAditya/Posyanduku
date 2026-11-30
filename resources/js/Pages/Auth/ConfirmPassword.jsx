import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function ConfirmPassword() {
    const { data, setData, post, processing, errors, reset } = useForm({
        password: '',
    });

    const submit = (event) => {
        event.preventDefault();
        post(route('password.confirm'), {
            onFinish: () => reset('password'),
        });
    };

    return (
        <PublicLayout>
            <Head title="Konfirmasi kata sandi" />

            <main className="mx-auto mt-10 w-full max-w-lg px-4 sm:px-6">
                <section className="rounded-[24px] bg-white p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] sm:p-9">
                    <p className="text-xs font-semibold text-[#2E5780]">Keamanan akun</p>
                    <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#2E5780]">
                        Konfirmasi kata sandi
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        Masukkan kata sandi akun Anda untuk melanjutkan ke halaman yang dilindungi.
                    </p>

                    <form onSubmit={submit} className="mt-6 flex flex-col gap-5">
                        <div>
                            <InputLabel htmlFor="password" value="Kata sandi" />
                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="current-password"
                                autoFocus
                                required
                                value={data.password}
                                onChange={(event) => setData('password', event.target.value)}
                                aria-invalid={Boolean(errors.password)}
                                aria-describedby={errors.password ? 'password-error' : undefined}
                                className="mt-2 w-full rounded-xl border border-slate-400/80 px-4 py-3 text-sm text-[#1E293B] focus:border-[#2E5780] focus:ring-[#2E5780]"
                            />
                            <InputError id="password-error" message={errors.password} className="mt-2" role="alert" />
                        </div>

                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full cursor-pointer rounded-full bg-[#2E5780] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#234466] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E5780] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'Memeriksa...' : 'Konfirmasi dan lanjutkan'}
                        </button>
                    </form>

                    <Link
                        href={route('dashboard')}
                        className="mt-5 block text-center text-sm font-semibold text-[#2E5780] hover:underline"
                    >
                        Kembali ke beranda akun
                    </Link>
                </section>
            </main>
        </PublicLayout>
    );
}
