import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';

export interface FilterDropdownOption {
  value: string;
  label: string;
}

interface FilterDropdownProps {
  title: string;
  value: string;
  defaultValue: string;
  options: FilterDropdownOption[];
  onChange: (value: string) => void;
}

export function FilterDropdown({
  title,
  value,
  defaultValue,
  options,
  onChange,
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const activeOption = options.find((o) => o.value === value);
  const isDefault = value === defaultValue;

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      className="relative shrink-0"
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className={`inline-flex min-h-[38px] items-center justify-between gap-2 rounded-xl border px-3.5 py-1.5 text-xs transition-colors whitespace-nowrap ${
          isDefault
            ? 'border-[#E5E5E3] dark:border-[#242428] bg-white dark:bg-[#111113] text-[#141413] dark:text-[#F5F5F4] hover:border-[#EB271C] dark:hover:border-[#EB271C]'
            : 'border-[#141413] dark:border-[#F5F5F4] bg-white dark:bg-[#111113] text-[#141413] dark:text-[#F5F5F4] hover:border-[#EB271C] dark:hover:border-[#EB271C]'
        }`}
      >
        <span>
          <span className="font-semibold">{title}</span>
          {!isDefault && activeOption && (
            <span className="font-normal text-[#52525B] dark:text-[#A1A1AA]">
              {' '}
              · {activeOption.label}
            </span>
          )}
        </span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-[#6B6B70] dark:text-[#A1A1AA] transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div className="absolute left-0 sm:left-auto sm:right-0 top-full z-30 pt-1.5">
          <ul
            role="listbox"
            aria-label={title}
            className="min-w-[164px] overflow-hidden rounded-xl border border-[#E5E5E3] dark:border-[#242428] bg-white dark:bg-[#111113] p-1 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.12)] dark:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.7)]"
          >
            <li>
              <button
                type="button"
                role="option"
                aria-selected={isDefault}
                onClick={() => {
                  onChange(defaultValue);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition-colors ${
                  isDefault
                    ? 'bg-[#F4F4F2] dark:bg-[#1C1C20] text-[#141413] dark:text-[#F5F5F4]'
                    : 'text-[#141413] dark:text-[#F5F5F4] hover:bg-[#F9F9F8] dark:hover:bg-[#18181B]'
                }`}
              >
                <span>{title}</span>
              </button>
            </li>

            <li
              aria-hidden="true"
              className="my-1 border-t border-[#E5E5E3] dark:border-[#242428]"
            />

            {options.map((opt) => {
              const selected = value === opt.value;
              return (
                <li key={opt.value}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-xs font-normal transition-colors ${
                      selected
                        ? 'bg-[#F4F4F2] dark:bg-[#1C1C20] text-[#EB271C] dark:text-[#EB271C] font-medium'
                        : 'text-[#52525B] dark:text-[#A1A1AA] hover:bg-[#F9F9F8] dark:hover:bg-[#18181B] hover:text-[#141413] dark:hover:text-[#F5F5F4]'
                    }`}
                  >
                    <span>{opt.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
