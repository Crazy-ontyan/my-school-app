"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type ActiveItem = "home" | "search" | "alert" | "settings";

const navItems = [
  {
    src: "/items/home.png",
    alt: "Ic fluent home",
  },
  {
    src: "/items/search.png",
    alt: "Ic fluent search",
  },
  {
    src: "/items/alert.png",
    alt: "Ic fluent alert",
  },
  {
    src: "/items/settings.png",
    alt: "Ic fluent settings",
  },
];

const fillNavItems = [
  {
    src: "/filledItems/home.png",
    alt: "Ic fluent home",
  },
  {
    src: "/filledItems/search.png",
    alt: "Ic fluent search",
  },
  {
    src: "/filledItems/alert.png",
    alt: "Ic fluent alert",
  },
  {
    src: "/filledItems/settings.png",
    alt: "Ic fluent settings",
  },
];

export default function Sidebar() {
  const [activeItem, setActiveItem] = useState<ActiveItem>("home");

  useEffect(() => {
    const storedItem = localStorage.getItem("activeItem");

    if (
      storedItem === "home" ||
      storedItem === "search" ||
      storedItem === "alert" ||
      storedItem === "settings"
    ) {
      setActiveItem(storedItem);
      return;
    }

    localStorage.setItem("activeItem", "home");
  }, []);

  useEffect(() => {
    localStorage.setItem("activeItem", activeItem);
  }, [activeItem]);

  return (
    <div className="min-h-screen">
      <div className="w-50 h-screen border-r-3">
        <ul className="h-screen p-8 flex-col">
          <li className="w-30 p-5">
            <Link href="/" onClick={() => setActiveItem("home")}>
              <img
                src={
                  activeItem === "home" ? fillNavItems[0].src : navItems[0].src
                }
                alt={navItems[0].alt}
              />
            </Link>
          </li>
          <li className="w-30 p-5">
            <Link href="/search" onClick={() => setActiveItem("search")}>
              <img
                src={
                  activeItem === "search"
                    ? fillNavItems[1].src
                    : navItems[1].src
                }
                alt={navItems[1].alt}
              />
            </Link>
          </li>
          <li className="w-30 p-5">
            <Link href="/alert" onClick={() => setActiveItem("alert")}>
              <img
                src={
                  activeItem === "alert" ? fillNavItems[2].src : navItems[2].src
                }
                alt={navItems[2].alt}
              />
            </Link>
          </li>
          <li className="w-30 p-5">
            <Link href="/settings" onClick={() => setActiveItem("settings")}>
              <img
                src={
                  activeItem === "settings"
                    ? fillNavItems[3].src
                    : navItems[3].src
                }
                alt={navItems[3].alt}
              />
            </Link>
          </li>
          <li className="w-30 h-30 p-5 mt-10">
            <img src="/icon.png" alt="account" />
          </li>
        </ul>
      </div>
    </div>
  );
}
