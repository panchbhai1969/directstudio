"use client";

import { useState } from "react";
import {
  Bars3Icon,
  CalendarIcon,
  ChartPieIcon,
  DocumentDuplicateIcon,
  FolderIcon,
  HomeIcon,
  UsersIcon,
  XMarkIcon,
  DocumentIcon,
  PencilIcon,
  RectangleStackIcon

} from "@heroicons/react/24/outline";
import { Dialog, DialogBackdrop, DialogPanel, Transition, TransitionChild } from "@headlessui/react";
import { useAppContext } from "../context/ContextProvider";
import { LogOutIcon } from "lucide-react";
import { useAuth } from "@/components/SupabaseAuthProvider";
import { CursorArrowRaysIcon, FaceSmileIcon, RectangleGroupIcon } from "@heroicons/react/20/solid";
import { BiLogoZoom } from "react-icons/bi";
const navigation = [
  { name: "Dashboard", href: "/", icon: HomeIcon, current: true, opt : "main" },
  // { name: "Files", href: "#", icon: FolderIcon, current: true,  opt : "files"  },
  // { name: "Word Editor", href: "#", icon: PencilIcon, current: false,  opt : "word-editor"  },
  // { name: "Subtitles", href: "#", icon: DocumentIcon, current: false, opt : "subtitle"  },
  // { name: "Background", href: "#", icon: RectangleStackIcon, current: false, opt : "background"  },
  // { name: "Zoom Director", href: "#", icon: BiLogoZoom, current: false, opt : "zoom-director"  },
  // { name: "Cursor", href: "#", icon: CursorArrowRaysIcon , current: false, opt : "cursor"  },
  // { name: "Face Camera", href:"#", icon : FaceSmileIcon, current: false, opt : "face-camera" },
];

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

export default function SidebarNoEditor() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentNavOption, setCurrentNavOption } = useAppContext();
  const { signOut } = useAuth();
  const handleClick = (opt:string) => {
    console.log("clicked 34")
    setCurrentNavOption(opt);
    console.log(opt)
  };

  return (
    <div>
        <Dialog open={sidebarOpen} onClose={setSidebarOpen} className="relative z-50 lg:hidden">
          <DialogBackdrop
            transition
            className="fixed inset-0  transition-opacity duration-300 ease-linear data-[closed]:opacity-0"
          />

          <div className="fixed inset-0 flex">
            <DialogPanel
              transition
              className="relative mr-16 flex w-full max-w-xs flex-1 transform transition duration-300 ease-in-out data-[closed]:-translate-x-full"
            >
              <TransitionChild>
                <div className="absolute left-full top-0 flex w-16 justify-center pt-5 duration-300 ease-in-out data-[closed]:opacity-0">
                  <button type="button" onClick={() => setSidebarOpen(false)} className="-m-2.5 p-2.5">
                    <span className="sr-only">Close sidebar</span>
                    <XMarkIcon aria-hidden="true" className="size-6 text-white" />
                  </button>
                </div>
              </TransitionChild>

              <div className="flex grow flex-col gap-y-5 overflow-y-auto  px-6 pb-2 ring-1 ring-white/10">
                <div className="flex h-16 shrink-0 items-center">
                  <a href="/"><img
                    alt="Your Company"
                    src="https://tailwindui.com/plus/img/logos/mark.svg?color=indigo&shade=500"
                    className="h-8 w-auto"
                  /></a>
                </div>
                <nav className="flex flex-1 flex-col">
                  <ul role="list" className="-mx-2 flex-1 space-y-1">
                    {navigation.map((item) => (
                      <li key={item.name}>
                        <a
                          href={item.href}
                          className={classNames(
                            item.opt == currentNavOption
                              ? 'bg-gray-800 text-white'
                              : 'text-gray-400 hover:bg-gray-800 hover:text-white',
                            'group flex gap-x-3 rounded-md p-2 text-sm/6 font-semibold',
                          )}
                          onClick={() => handleClick(item.opt)}
                        >
                          <item.icon aria-hidden="true" className="size-6 shrink-0" />
                          {item.name}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>
            </DialogPanel>
          </div>
        </Dialog>

        {/* Static sidebar for desktop */}
        <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-50 lg:block lg:w-20 lg:overflow-y-auto lg: lg:pb-4">
          <div className="flex h-16 shrink-0 items-center justify-center">
          <a href="/"><img
              alt="Direct Studio"
              src="/FilmCutLogo.png"
              className="h-14 w-auto overflow-hidden"
            /></a>
          </div>
          <nav className="mt-8">
            <ul role="list" className="flex flex-col items-center space-y-1">
              {navigation.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className={classNames(
                      item.opt == currentNavOption ? 'bg-gray-800 text-white' : 'text-gray-400 hover:bg-gray-800 hover:text-white',
                      'group flex gap-x-3 rounded-md p-3 text-sm/6 font-semibold',
                    )}
                    onClick={() => handleClick(item.opt)}
                  >
                    <item.icon aria-hidden="true" className="size-6 shrink-0" />
                    <span className="sr-only">{item.name}</span>
                  </a>
                </li>
              ))}
              <li role="list" className="flex flex-col items-center space-y-1" >
                  <div
                   
                    className= 'text-gray-400 hover:bg-gray-800 hover:text-white group flex gap-x-3 rounded-md p-3 text-sm/6 font-semibold cursor-pointer'
                    onClick={() => signOut()}
                  >
                    <LogOutIcon/>
                  </div>
                </li>
            </ul>
          </nav>
        </div>

        <div className="sticky top-0 z-40 flex items-center gap-x-6  px-4 py-4 shadow-sm sm:px-6 lg:hidden">
          <button type="button" onClick={() => setSidebarOpen(true)} className="-m-2.5 p-2.5 text-gray-400 lg:hidden">
            <span className="sr-only">Open sidebar</span>
            <Bars3Icon aria-hidden="true" className="size-6" />
          </button>
          <div className="flex-1 text-sm/6 font-semibold text-white">Dashboard</div>
          <a href="#">
            <span className="sr-only">Your profile</span>
            <img
              alt=""
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&ixid=eyJhcHBfaWQiOjEyMDd9&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80"
              className="size-8 rounded-full bg-gray-800"
            />
          </a>
        </div>

        
    </div>
    
  );
}
