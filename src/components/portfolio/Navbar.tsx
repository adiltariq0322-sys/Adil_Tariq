import { useState, useEffect, memo, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, ArrowRight } from "lucide-react";
import LanguageSwitcher from "./LanguageSwitcher";

// Primary nav: five links only, agency standard. About / Skills / Contact
// live in the mobile menu and footer so the desktop bar stays calm.
const links = [
  { label: "Services", href: "#services" },
  { label: "Products", href: "#products" },
  { label: "Work", href: "#projects" },
  { label: "Blog", href: "/blog" },
  { label: "Pricing", href: "/pricing" },
];

const menuLinks = [
  { label: "About", href: "#about" },
  ...links,
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

const Navbar = memo(() => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 24);
    handler();
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  useEffect(() => {
    const handler = () => { if (window.innerWidth >= 1024) setOpen(false); };
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);

  const closeMenu = useCallback(() => setOpen(false), []);

  // Section links (#about, #services, ...) point at elements that only exist
  // on the homepage. From another route (e.g. /blog) a plain <a href="#services">
  // only changes the hash on the current page, so the click appears dead.
  // Route back to the homepage first — App's ScrollToHash scrolls to the
  // section once it mounts.
  const handleHashClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      if (href.startsWith("#") && location.pathname !== "/") {
        e.preventDefault();
        navigate(href === "#" ? "/" : `/${href}`);
      }
      closeMenu();
    },
    [location.pathname, navigate, closeMenu]
  );

  const handleLogoClick = useCallback(() => {
    closeMenu();
  }, [closeMenu]);

  const isActive = (href: string) =>
    href.startsWith("/") && location.pathname === href;

  return (
    <motion.header
      initial={{ y: -72, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,box-shadow] duration-300 ${
        scrolled || open
          ? "border-b border-border/70 bg-background/90 shadow-[0_12px_32px_-24px_hsl(220_16%_11%/0.45)] backdrop-blur-xl"
          : "border-b border-transparent bg-background/60 backdrop-blur-md"
      }`}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-[68px] max-w-7xl items-center justify-between gap-6 px-5 md:px-8"
      >
        <a
          href="/"
          {...(location.pathname !== "/"
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          onClick={handleLogoClick}
          aria-label="Xavan Solutions — home"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-md font-heading text-[17px] font-bold tracking-tight text-foreground outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <img
            src="/logo-emblem.webp"
            alt=""
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-cover"
          />
          <span>
            Xavan <span className="text-secondary">Solutions</span>
          </span>
        </a>

        <div className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              {...(link.href.startsWith("/") && location.pathname !== link.href
                ? { target: "_blank", rel: "noopener noreferrer" }
                : {})}
              onClick={(e) => handleHashClick(e, link.href)}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`group relative whitespace-nowrap rounded-full px-3.5 py-2 font-heading text-sm font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-ring ${
                isActive(link.href)
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {link.label}
              <span
                className={`absolute inset-x-3.5 -bottom-px h-[2px] origin-left rounded-full bg-secondary transition-transform duration-300 ease-out ${
                  isActive(link.href) ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                }`}
              />
            </a>
          ))}
        </div>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <LanguageSwitcher />
          <a
            href="/demo"
            data-cta="see-sample"
            className="inline-flex h-10 items-center whitespace-nowrap rounded-full border border-border px-4 font-heading text-sm font-semibold text-foreground outline-none transition-colors duration-200 hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            See a Sample
          </a>
          <a
            href="#contact"
            data-cta="book-consultation"
            onClick={(e) => handleHashClick(e, "#contact")}
            className="group inline-flex h-10 items-center gap-1.5 whitespace-nowrap rounded-full bg-foreground px-5 font-heading text-sm font-semibold text-background outline-none transition-[transform,background-color] duration-200 hover:-translate-y-px hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background active:translate-y-0"
          >
            Book a Private Consultation
            <ArrowRight
              size={15}
              strokeWidth={2.25}
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </a>
        </div>

        <div className="flex shrink-0 items-center gap-1 lg:hidden">
          <LanguageSwitcher compact />
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-foreground outline-none transition-colors hover:bg-muted/60 focus-visible:ring-2 focus-visible:ring-ring"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden lg:hidden"
          >
            <div className="space-y-1 px-5 pb-5 pt-1">
              {menuLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  {...(link.href.startsWith("/") && location.pathname !== link.href
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  onClick={(e) => handleHashClick(e, link.href)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                  className={`flex min-h-[44px] items-center rounded-xl px-3.5 font-heading text-[15px] font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring ${
                    isActive(link.href)
                      ? "bg-muted/70 text-foreground"
                      : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
                  }`}
                >
                  {link.label}
                </a>
              ))}
              <a
                href="#contact"
                data-cta="book-consultation"
                onClick={(e) => handleHashClick(e, "#contact")}
                className="mt-3 flex h-12 items-center justify-center gap-1.5 rounded-full bg-foreground font-heading text-[15px] font-semibold text-background outline-none transition-colors hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-ring"
              >
                Book a Private Consultation
                <ArrowRight size={16} strokeWidth={2.25} />
              </a>
              <a
                href="/demo"
                data-cta="see-sample"
                onClick={closeMenu}
                className="flex h-12 items-center justify-center rounded-full border border-border font-heading text-[15px] font-semibold text-foreground outline-none transition-colors hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring"
              >
                See a Sample
              </a>
              <a
                href="/quote"
                data-cta="instant-pricing"
                onClick={closeMenu}
                className="flex min-h-[44px] items-center justify-center text-sm font-medium text-secondary underline underline-offset-4"
              >
                Or see instant pricing first
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
});

Navbar.displayName = "Navbar";
export default Navbar;
