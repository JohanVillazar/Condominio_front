import { useState } from "react";
import {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Check, ChevronsUpDown } from "lucide-react";

const ComboBox = ({
  items = [],
  onSelect,
  disabled,
  placeholder = "Seleccionar...",
  getItemLabel = (item) => item.label,
  getItemValue = (item) => item.value,
}) => {
  const [open, setOpen] = useState(false);
  const [selectedValue, setSelectedValue] = useState(null);

  const handleSelect = (item) => {
    const value = getItemValue(item);
    setSelectedValue(value);
    onSelect?.(item); // 🔹 al padre le enviamos el objeto
    setOpen(false);
  };

  const selectedItem = items.find((i) => getItemValue(i) === selectedValue);
  const selectedLabel = selectedItem ? getItemLabel(selectedItem) : null;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
          disabled={disabled}
        >
          {selectedLabel || placeholder}
          <ChevronsUpDown className="ml-2 h-4 w-4 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[300px] p-0">
        <Command>
          <CommandInput placeholder="Buscar..." />
          <CommandList>
            <CommandEmpty>No se encontraron resultados</CommandEmpty>
            <CommandGroup>
              {items.map((item) => {
                const value = getItemValue(item);
                const isSelected = value === selectedValue;
                return (
                  <CommandItem key={value} onSelect={() => handleSelect(item)}>
                    {getItemLabel(item)}
                    {isSelected && (
                      <Check className="ml-auto h-4 w-4 text-blue-500" />
                    )}
                  </CommandItem>
                );
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};

export default ComboBox;
