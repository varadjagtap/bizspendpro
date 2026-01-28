import { Fragment } from "react";
import { Listbox, Transition } from "@headlessui/react";
import { ChevronUpDownIcon, CheckIcon } from "@heroicons/react/20/solid";

export default function SelectDropdown({ label, value, onChange, options }) {
  return (
    <div className="w-full">
      <Listbox value={value} onChange={onChange}>
        <div className="relative">
          <Listbox.Button
            className="
              relative w-full cursor-pointer rounded-xl 
              bg-[#0b1020] text-gray-200 border border-white/10
              py-3 pl-4 pr-10 text-left shadow-sm 
              focus:outline-none focus:ring-2 focus:ring-indigo-500
            "
          >
            <span className="block truncate">
              {options.find((o) => o.value === value)?.label || label}
            </span>
            <span className="pointer-events-none absolute inset-y-0 right-4 flex items-center">
              <ChevronUpDownIcon className="h-5 w-5 text-gray-400" />
            </span>
          </Listbox.Button>

          <Transition
            as={Fragment}
            leave="transition ease-in duration-100"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <Listbox.Options
              className="
                absolute z-50 mt-2 max-h-60 w-full overflow-auto rounded-xl 
                bg-[#0d1225] border border-white/10 shadow-xl 
                ring-1 ring-black/10 backdrop-blur-xl focus:outline-none
              "
            >
              {options.map((item, i) => (
                <Listbox.Option
                  key={i}
                  value={item.value}
                  className={({ active }) =>
                    `cursor-pointer select-none relative py-3 pl-10 pr-4 text-sm rounded-lg mx-1
                     ${active ? "bg-indigo-600/30 text-white" : "text-gray-200"}`
                  }
                >
                  {({ selected }) => (
                    <>
                      <span className={`block truncate ${selected ? "font-medium" : "font-normal"}`}>
                        {item.label}
                      </span>

                      {selected ? (
                        <span className="absolute inset-y-0 left-3 flex items-center text-indigo-400">
                          <CheckIcon className="h-5 w-5" />
                        </span>
                      ) : null}
                    </>
                  )}
                </Listbox.Option>
              ))}
            </Listbox.Options>
          </Transition>
        </div>
      </Listbox>
    </div>
  );
}
