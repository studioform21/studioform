import { useRef } from "react";
import s from "./page.module.css";

export function MobileMenu({ links, label }) {
  const menu = useRef(null);
  return (
    <details
      ref={menu}
      className={s.menu}
      onKeyDown={(event) => {
        if (event.key === "Escape" && menu.current) {
          menu.current.open = false;
          menu.current.querySelector("summary")?.focus();
        }
      }}
    >
      <summary>{label}</summary>
      <nav>
        {links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            onClick={() => {
              if (menu.current) menu.current.open = false;
            }}
          >
            {link.label}
          </a>
        ))}
      </nav>
    </details>
  );
}
