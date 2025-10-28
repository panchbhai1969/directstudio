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
  PencilIcon,
  RectangleStackIcon

} from "@heroicons/react/24/outline";
import { Button, Dialog, DialogBackdrop, DialogPanel, Transition, TransitionChild } from "@headlessui/react";
import { useAppContext } from "../context/ContextProvider";
import { LogOutIcon, LogsIcon, MusicIcon, CreditCardIcon } from "lucide-react";
import { useAuth } from "@/components/SupabaseAuthProvider";
import { CursorArrowRaysIcon, FaceSmileIcon, FilmIcon, LanguageIcon, RectangleGroupIcon } from "@heroicons/react/20/solid";
import { BiLogoZoom } from "react-icons/bi";
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@radix-ui/react-hover-card";

const navigation = [
  // { name: "Dashboard", href: "/projects", icon: HomeIcon, current: true, opt : "main" },
  { name: "Files", href: "#", icon: FolderIcon, current: true, opt: "files", hoverText: "Upload and manage your files" },
  { name: "Transcription", href: "#", icon: PencilIcon, current: false, opt: "word-editor", hoverText: "Edit transcription and manage subtitles" },
  { name: "Translate", href: "#", icon: LanguageIcon, current: false, opt: "translate-audio", hoverText: "Translate your text and change audio" },
  { name: "Music", href: "#", icon: MusicIcon, current: false, opt: "music", hoverText: "Add music to your video" },
  { name: "Background", href: "#", icon: RectangleStackIcon, current: false, opt: "background", hoverText: "Add background to your video" },
  { name: "Zoom Director", href: "#", icon: BiLogoZoom, current: false, opt: "zoom-director", hoverText: "Zoom in and out of your video" },
  { name: "Cursor", href: "#", icon: CursorArrowRaysIcon, current: false, opt: "cursor", hoverText: "Add cursor to your video" },
  { name: "Face Camera", href: "#", icon: FaceSmileIcon, current: false, opt: "face-camera", hoverText: "Add face camera to your video" },
  { name: "Create Docs", href: "#", icon: DocumentDuplicateIcon, current: false, opt: "create-docs", hoverText: "Create slides & documents" },
  // { name: "Document", href:"#", icon : LogsIcon, current: false, opt : "doc-it" },
];

function classNames(...classes: string[]) {
  return classes.filter(Boolean).join(" ");
}

export default function Sidebar() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentNavOption, setCurrentNavOption } = useAppContext();
  const { signOut } = useAuth();
  const handleClick = (opt: string) => {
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
                <a href="/projects"><img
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
                            ? 'bg-primary text-primary-foreground'
                            : ' hover:bg-accent text-accent-foreground',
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
            alt="Your Company"
            src="/FilmCutLogo.png"
            className="h-14 w-auto overflow-hidden dark:invert"
          /></a>
        </div>
        <nav className="mt-8">
          <ul role="list" className="flex flex-col items-center space-y-1">
            {navigation.map((item) => (
              <li key={item.name}>

                <HoverCard>
                  <HoverCardTrigger asChild>
                    <a
                      href={item.href}
                      className={classNames(
                        item.opt == currentNavOption ? 'bg-primary text-primary-foreground' : ' hover:bg-accent text-accent-foreground',
                        'group flex gap-x-3 rounded-md p-3 text-sm/6 font-semibold',
                      )}
                      onClick={() => handleClick(item.opt)}
                    >
                      <item.icon aria-hidden="true" className="size-6 shrink-0" />
                      <span className="sr-only">{item.name}</span>
                    </a>
                  </HoverCardTrigger>
                  <HoverCardContent className="w-80 bg-popover border rounded-lg p-4" style={{ transform: 'translateX(25%) translateY(-50%)' }}>
                    <div className="flex justify-between space-x-4">
                      <div className="space-y-1">
                        <h4 className="text-sm font-semibold">{item.name}</h4>
                        <p className="text-sm">
                          {item.hoverText}
                        </p>
                        {/* <div className="flex items-center pt-2">
                          <CalendarIcon className="mr-2 h-4 w-4 opacity-70" />{" "}
                          <span className="text-xs text-muted-foreground">
                            Joined December 2021
                          </span>
                        </div> */}
                      </div>
                    </div>
                  </HoverCardContent>
                </HoverCard>

              </li>
            ))}
            <li role="list" className="flex flex-col items-center space-y-1" >
              <HoverCard>
                <HoverCardTrigger asChild>
                  <a
                    href="/payments"
                    target="_blank"
                    className='hover:bg-accent text-accent-foreground group flex gap-x-3 rounded-md p-3 text-sm/6 font-semibold'
                  >
                    <CreditCardIcon />
                  </a>
                </HoverCardTrigger>
                <HoverCardContent className="w-80 bg-popover border rounded-lg p-4" style={{ transform: 'translateX(25%) translateY(-50%)' }}>
                  <div className="flex justify-between space-x-4">
                    <div className="space-y-1">
                      <h4 className="text-sm font-semibold">Payments</h4>
                      <p className="text-sm">
                        Manage your payments and billing
                      </p>
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>
            </li>
            <li role="list" className="flex flex-col items-center space-y-1" >
              <HoverCard>
                <HoverCardTrigger asChild>
                  <div

                    className='hover:bg-accent text-accent-foreground group flex gap-x-3 rounded-md p-3 text-sm/6 font-semibold'
                    onClick={() => signOut()}
                  >
                    <LogOutIcon />
                  </div>
                </HoverCardTrigger>
                <HoverCardContent className="w-80 bg-popover border rounded-lg p-4" style={{ transform: 'translateX(25%) translateY(-50%)' }}>
                  <div className="flex justify-between space-x-4">
                    <div className="space-y-1">
                      <h4 className="text-sm font-semibold">Logout</h4>
                      <p className="text-sm">
                        Click to logout! 🚶‍♀️
                      </p>
                      {/* <div className="flex items-center pt-2">
                          <CalendarIcon className="mr-2 h-4 w-4 opacity-70" />{" "}
                          <span className="text-xs text-muted-foreground">
                            Joined December 2021
                          </span>
                        </div> */}
                    </div>
                  </div>
                </HoverCardContent>
              </HoverCard>

            </li>
          </ul>
        </nav>
      </div>

      {/* <div className="sticky top-0 z-40 flex items-center gap-x-6  px-4 py-4 shadow-sm sm:px-6 lg:hidden">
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
      </div> */}


    </div>

  );
}
