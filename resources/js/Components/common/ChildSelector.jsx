import { router, usePage } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';

/**
 * Dropdown untuk memilih anak yang datanya ditampilkan.
 * Hanya muncul bila orang tua memiliki lebih dari satu anak aktif.
 */
export default function ChildSelector({ selectedChildId = null, preserveState = false, className = '' }) {
  const { navChildren = [] } = usePage().props;

  if (navChildren.length < 2) return null;

  const handleChange = (event) => {
    const params = Object.fromEntries(new URLSearchParams(window.location.search));

    router.get(
      window.location.pathname,
      { ...params, child_id: event.target.value },
      { preserveState, preserveScroll: true, replace: true },
    );
  };

  return (
    <label className={`inline-flex items-center gap-3 ${className}`}>
      <span className="text-xs font-semibold text-[#1E293B]">Lihat data anak</span>
      <span className="relative">
        <select
          value={selectedChildId ?? ''}
          onChange={handleChange}
          className="appearance-none cursor-pointer rounded-full border border-[#2E5780]/40 bg-white py-2 pl-4 pr-10 text-xs font-semibold text-[#2E5780] focus:outline-none focus:ring-2 focus:ring-[#2E5780]/30"
        >
          {navChildren.map((child) => (
            <option key={child.id} value={child.id}>
              {child.nickname || child.name}
              {child.age_label ? ` · ${child.age_label}` : ''}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 stroke-[2.5] text-[#2E5780]"
        />
      </span>
    </label>
  );
}
