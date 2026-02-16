import React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface Item {
  title: string;
  value: string;
}

interface MFSingleSelectProps {
  items: Item[];
  placeholder?: string;
  title?: string;
  className?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}

export function MFSingleSelect({
  items,
  placeholder,
  title,
  className,
  value,
  onValueChange,
}: MFSingleSelectProps) {
  return (
    <div className="flex flex-col gap-1">
      {/* {title && <p className="text-body">{title}</p>} */}
      <Select value={value} onValueChange={onValueChange}>
        <SelectTrigger className={className}>
          <SelectValue placeholder={items.length === 0 ? "loading..." : placeholder} />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
