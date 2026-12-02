import InputError from '@/Components/InputError';
import PublicLayout from '@/Layouts/PublicLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

export default function VerifyEmail({ status }) {
    const { auth } = usePage().props;
    const { post, processing, errors } = useForm({});

    const submit = (event) => {
        event.preventDefault();
        post(route('verification.send'));
    };

    return (
        <PublicLayout>
            <Head title="Verifikasi email" />

            <main className="mx-auto mt-10 w-full max-w-lg px-4 sm:px-6">
                <section className="rounded-[24px] bg-white p-7 shadow-[0_4px_24px_rgba(0,0,0,0.03)] sm:p-9">
                    <p className="text-xs font-semibold text-[#2E5780]">Keamanan akun</p>
                    <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#2E5780]">
                        Verifikasi email Anda
                    </h1>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        Buka tautan verifikasi pada email yang dikirim ke alamat akun Anda.
                        Periksa juga folder spam jika email belum ditemukan.
                    </p>
                    {auth?.user?.email && (
                        <p className="mt-4 break-all rounded-xl bg-[#E3EEF8] px-4 py-3 text-sm font-semibold text-[#1D3B58]">
                            {auth.user.email}
                        </p>
                    )}

                    {status === 'verification-link-sent' && (
                        <p role="status" className="mt-4 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">
                            Tautan verifikasi baru berhasil dikirim. Silakan periksa email Anda.
                        </p>
                    )}

                    <form onSubmit={submit} className="mt-6 flex flex-col gap-4">
                        {Object.entries(errors).map(([field, message]) => (
                            <InputError key={field} message={message} role="alert" />
                        ))}
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full cursor-pointer rounded-full bg-[#2E5780] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#234466] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E5780] disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {processing ? 'Mengirim...' : 'Kirim ulang email verifikasi'}
                        </button>
                    </form>

                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        type="button"
                        disabled={processing}
                        className="mt-3 w-full cursor-pointer rounded-full border border-[#2E5780] px-5 py-3 text-sm font-semibold text-[#2E5780] transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E5780] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        Keluar dari akun
                    </Link>
                </section>
            </main>
        </PublicLayout>
    );
}
