import { HardHat, MapPin, Moon, Sun, Ticket, UserCog } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { cn } from "@/lib/utils";

const links = [
  { to: "/", label: "Chamados", icon: Ticket, exact: true },
  { to: "/ambientes", label: "Ambientes", icon: MapPin },
  { to: "/tecnicos", label: "Técnicos", icon: UserCog },
];

export function Layout() {
  const [escuro, setEscuro] = useState(() => {
    return localStorage.getItem("tema-onca-pintada") === "escuro";
  });

  useEffect(() => {
    const raiz = document.documentElement;
    if (escuro) {
      raiz.classList.add("dark");
      localStorage.setItem("tema-onca-pintada", "escuro");
    } else {
      raiz.classList.remove("dark");
      localStorage.setItem("tema-onca-pintada", "claro");
    }
  }, [escuro]);

  return (
    <div className="min-h-screen flex flex-col bg-stone-100 dark:bg-slate-900 transition-colors">
      <header className="sticky top-0 z-30 bg-emerald-950 text-emerald-50 border-b border-emerald-900 shadow-md">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-3 flex flex-wrap md:grid md:grid-cols-3 items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center shadow-xs shrink-0">
              <HardHat className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-sm text-white tracking-tight leading-tight">
                Onça-Pintada
              </p>
              <p className="text-xs text-emerald-300/90">Manutenção do Campus</p>
            </div>
          </div>

          <nav className="order-3 md:order-2 w-full md:w-auto flex items-center justify-center gap-1.5 overflow-x-auto pt-1 md:pt-0">
            {links.map((item) => {
              const Icone = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.exact}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-medium transition-all whitespace-nowrap",
                      isActive
                        ? "bg-amber-400 text-emerald-950 font-semibold shadow-xs"
                        : "text-emerald-100/85 hover:bg-emerald-900/80 hover:text-white"
                    )
                  }
                >
                  <Icone className="h-4 w-4 shrink-0" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="order-2 md:order-3 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setEscuro((atual) => !atual)}
              aria-label={escuro ? "Mudar para tema claro" : "Mudar para tema escuro"}
              title={escuro ? "Tema claro" : "Tema escuro"}
              className="flex items-center justify-center h-9 w-9 rounded-xl bg-emerald-900/70 border border-emerald-800 text-amber-400 hover:bg-emerald-900 transition-colors cursor-pointer"
            >
              {escuro ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-8 max-w-7xl w-full mx-auto">
        <Outlet />
      </main>
    </div>
  );
}
