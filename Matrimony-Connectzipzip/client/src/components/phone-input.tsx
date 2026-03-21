import { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Search, ChevronDown } from "lucide-react";

export const COUNTRIES = [
  { code: "IN", name: "India", dial: "+91", flag: "🇮🇳" },
  { code: "US", name: "United States", dial: "+1", flag: "🇺🇸" },
  { code: "GB", name: "United Kingdom", dial: "+44", flag: "🇬🇧" },
  { code: "AU", name: "Australia", dial: "+61", flag: "🇦🇺" },
  { code: "CA", name: "Canada", dial: "+1", flag: "🇨🇦" },
  { code: "AE", name: "UAE", dial: "+971", flag: "🇦🇪" },
  { code: "SG", name: "Singapore", dial: "+65", flag: "🇸🇬" },
  { code: "MY", name: "Malaysia", dial: "+60", flag: "🇲🇾" },
  { code: "NZ", name: "New Zealand", dial: "+64", flag: "🇳🇿" },
  { code: "ZA", name: "South Africa", dial: "+27", flag: "🇿🇦" },
  { code: "DE", name: "Germany", dial: "+49", flag: "🇩🇪" },
  { code: "FR", name: "France", dial: "+33", flag: "🇫🇷" },
  { code: "IT", name: "Italy", dial: "+39", flag: "🇮🇹" },
  { code: "ES", name: "Spain", dial: "+34", flag: "🇪🇸" },
  { code: "NL", name: "Netherlands", dial: "+31", flag: "🇳🇱" },
  { code: "CH", name: "Switzerland", dial: "+41", flag: "🇨🇭" },
  { code: "SE", name: "Sweden", dial: "+46", flag: "🇸🇪" },
  { code: "NO", name: "Norway", dial: "+47", flag: "🇳🇴" },
  { code: "DK", name: "Denmark", dial: "+45", flag: "🇩🇰" },
  { code: "JP", name: "Japan", dial: "+81", flag: "🇯🇵" },
  { code: "KR", name: "South Korea", dial: "+82", flag: "🇰🇷" },
  { code: "CN", name: "China", dial: "+86", flag: "🇨🇳" },
  { code: "HK", name: "Hong Kong", dial: "+852", flag: "🇭🇰" },
  { code: "QA", name: "Qatar", dial: "+974", flag: "🇶🇦" },
  { code: "KW", name: "Kuwait", dial: "+965", flag: "🇰🇼" },
  { code: "BH", name: "Bahrain", dial: "+973", flag: "🇧🇭" },
  { code: "SA", name: "Saudi Arabia", dial: "+966", flag: "🇸🇦" },
  { code: "OM", name: "Oman", dial: "+968", flag: "🇴🇲" },
  { code: "LK", name: "Sri Lanka", dial: "+94", flag: "🇱🇰" },
  { code: "PK", name: "Pakistan", dial: "+92", flag: "🇵🇰" },
  { code: "BD", name: "Bangladesh", dial: "+880", flag: "🇧🇩" },
  { code: "NP", name: "Nepal", dial: "+977", flag: "🇳🇵" },
  { code: "MV", name: "Maldives", dial: "+960", flag: "🇲🇻" },
];

interface PhoneInputProps {
  value: string;
  onChange: (fullPhone: string) => void;
  placeholder?: string;
  "data-testid"?: string;
  style?: React.CSSProperties;
  className?: string;
}

export default function PhoneInput({
  value,
  onChange,
  placeholder = "Enter number",
  "data-testid": testId,
  style,
  className = "",
}: PhoneInputProps) {
  const defaultCountry = COUNTRIES[0];
  const [selectedCountry, setSelectedCountry] = useState(defaultCountry);
  const [localNumber, setLocalNumber] = useState("");
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value) {
      const found = COUNTRIES.find(c => value.startsWith(c.dial));
      if (found) {
        setSelectedCountry(found);
        setLocalNumber(value.slice(found.dial.length));
      } else {
        setLocalNumber(value);
      }
    }
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const num = e.target.value.replace(/[^\d]/g, "");
    setLocalNumber(num);
    onChange(num ? selectedCountry.dial + num : "");
  };

  const handleSelectCountry = (country: typeof defaultCountry) => {
    setSelectedCountry(country);
    setOpen(false);
    setSearch("");
    onChange(localNumber ? country.dial + localNumber : "");
  };

  const filtered = search
    ? COUNTRIES.filter(c =>
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.dial.includes(search)
      )
    : COUNTRIES;

  const baseInputStyle = style || {};

  return (
    <div className={`relative flex gap-0 ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => { setOpen(o => !o); setSearch(""); }}
        className="flex items-center gap-1 px-2.5 rounded-l-md border-r-0 border text-sm font-medium flex-shrink-0 transition-colors"
        style={{
          ...baseInputStyle,
          borderRadius: "6px 0 0 6px",
          minWidth: "80px",
          justifyContent: "space-between",
        }}
      >
        <span className="text-base leading-none">{selectedCountry.flag}</span>
        <span className="text-xs" style={{ color: "hsl(43, 70%, 65%)" }}>{selectedCountry.dial}</span>
        <ChevronDown className="w-3 h-3 flex-shrink-0" style={{ color: "hsl(43, 50%, 50%)" }} />
      </button>

      <Input
        type="tel"
        value={localNumber}
        onChange={handleNumberChange}
        placeholder={placeholder}
        data-testid={testId}
        style={{
          ...baseInputStyle,
          borderRadius: "0 6px 6px 0",
          borderLeft: "none",
        }}
        className="flex-1"
      />

      {open && (
        <div
          className="absolute left-0 top-full mt-1 z-50 rounded-xl border overflow-hidden shadow-xl"
          style={{
            width: "280px",
            background: "hsl(0, 55%, 7%)",
            borderColor: "hsl(43, 40%, 20%)",
          }}
        >
          <div className="p-2 border-b" style={{ borderColor: "hsl(43, 30%, 16%)" }}>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: "hsl(43, 50%, 50%)" }} />
              <input
                autoFocus
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search country..."
                className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border outline-none"
                style={{
                  background: "hsl(0, 45%, 10%)",
                  borderColor: "hsl(43, 35%, 18%)",
                  color: "hsl(40, 60%, 88%)",
                }}
              />
            </div>
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: "200px" }}>
            {filtered.map(country => (
              <button
                key={country.code}
                type="button"
                onClick={() => handleSelectCountry(country)}
                className="w-full flex items-center gap-3 px-3 py-2 text-left text-xs transition-colors hover:opacity-80"
                style={{
                  background: selectedCountry.code === country.code ? "hsl(43, 40%, 14%)" : "transparent",
                  color: "hsl(40, 50%, 80%)",
                }}
              >
                <span className="text-base flex-shrink-0">{country.flag}</span>
                <span className="flex-1 truncate">{country.name}</span>
                <span className="flex-shrink-0 font-mono text-xs" style={{ color: "hsl(43, 70%, 60%)" }}>
                  {country.dial}
                </span>
              </button>
            ))}
            {filtered.length === 0 && (
              <p className="px-3 py-4 text-center text-xs" style={{ color: "hsl(40, 20%, 45%)" }}>
                No country found
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
