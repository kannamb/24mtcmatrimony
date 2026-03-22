import { useState, useEffect } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { LOCATIONS } from "@shared/schema";
import { MapPin } from "lucide-react";

const PRESET_LOCATIONS = LOCATIONS.filter(l => l !== "Other");

interface CitySelectInputProps {
  value: string;
  onChange: (val: string) => void;
  triggerStyle?: React.CSSProperties;
  inputStyle?: React.CSSProperties;
  hasError?: boolean;
  placeholder?: string;
  triggerClassName?: string;
}

export function CitySelectInput({
  value,
  onChange,
  triggerStyle,
  inputStyle,
  hasError,
  placeholder = "Select city",
  triggerClassName = "",
}: CitySelectInputProps) {
  const isCustom = value !== "" && !PRESET_LOCATIONS.includes(value);
  const [selectVal, setSelectVal] = useState(isCustom ? "Other" : value);
  const [customCity, setCustomCity] = useState(isCustom ? value : "");

  useEffect(() => {
    const nowCustom = value !== "" && !PRESET_LOCATIONS.includes(value);
    if (nowCustom) {
      setSelectVal("Other");
      setCustomCity(value);
    } else {
      setSelectVal(value);
      setCustomCity("");
    }
  }, [value]);

  const handleSelectChange = (v: string) => {
    setSelectVal(v);
    if (v !== "Other") {
      setCustomCity("");
      onChange(v);
    } else {
      onChange(customCity);
    }
  };

  const handleCustomChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setCustomCity(v);
    onChange(v);
  };

  return (
    <div className="space-y-2">
      <Select value={selectVal} onValueChange={handleSelectChange}>
        <SelectTrigger
          style={hasError ? { ...triggerStyle, borderColor: "hsl(0,70%,55%)" } : triggerStyle}
          className={`${triggerClassName} ${hasError ? "ring-1 ring-red-500" : ""}`}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {PRESET_LOCATIONS.map(l => (
            <SelectItem key={l} value={l}>{l}</SelectItem>
          ))}
          <SelectItem value="Other">Other (type your city)</SelectItem>
        </SelectContent>
      </Select>

      {selectVal === "Other" && (
        <div className="relative">
          <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={customCity}
            onChange={handleCustomChange}
            placeholder="Type your city name..."
            style={inputStyle}
            className="pl-9"
            autoFocus
          />
          {customCity.trim() === "" && (
            <p className="text-xs mt-1" style={{ color: "hsl(40, 30%, 55%)" }}>
              Please enter your city name above
            </p>
          )}
        </div>
      )}
    </div>
  );
}
