// client/src/components/Navbar.jsx
import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  PlusCircle,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  UserRound,
  Calculator,
  ListChecks,
  MessageSquareHeart,
  ScanSearch,
  FileText,
  ChevronDown,
  Trophy,
  Briefcase,
  Users,
  HelpCircle,
  Info,
  Mail,
  BookOpen,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Brand } from './Brand';
import { NotificationBell } from './NotificationBell';
import { Avatar } from './Avatar';
import { InstallAppButton } from './InstallAppButton';

const STAFF_ROLES = ['admin', 'moderator'];

const CAREER_ITEMS = [
  { to: '/resume-checker', label: 'Resume ATS Checker', hint: 'Scan your CV in browser', Icon: ScanSearch },
  { to: '/cv-guide', label: 'CV Guide & Templates', hint: 'Download clean templates', Icon: FileText },
];

const COMMUNITY_PRIMARY = [
  { to: '/community', label: 'Contributors & Gaps', hint: 'Leaderboard & missing notes', Icon: Trophy },
  { to: '/moderators', label: 'Become a Moderator', hint: 'Campus Lead program', Icon: ShieldCheck },
  { to: '/reviews', label: 'Student Reviews', hint: 'What classmates say', Icon: MessageSquareHeart },
];

const COMMUNITY_SECONDARY = [
  { to: '/how-to-use', label: 'How to use', Icon: BookOpen },
  { to: '/faq', label: 'FAQ', Icon: HelpCircle },
  { to: '/about', label: 'About us', Icon: Info },
  { to: '/contact', label: 'Contact us', Icon: Mail },
];

const isPathActive = (pathname, to) => pathname === to || pathname.startsWith(`${to}/`);

// Direct top-level desktop link
const DesktopLink = ({ to, icon: Icon, children }) => {
  const { pathname } = useLocation();
  const isActive = isPathActive(pathname, to);

  return (
    <Link
      to={to}
      className={`relative flex items-center gap-1.5 px-3 py-2 text-[14px] font-medium transition-colors duration-200 ${
        isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'
      }`}
    >
      <Icon size={15} />
      <span>{children}</span>
      {isActive && (
        <motion.div
          layoutId="navbar-indicator"
          className="absolute bottom-0 left-2 right-2 h-[2px] bg-indigo-600 rounded-t-full"
          initial={false}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      )}
    </Link>
  );
};

// Hover + click + outside-click safe dropdown menu
const NavDropdown = ({ label, icon: Icon, primaryItems, secondaryItems = [], activePaths = [] }) => {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const closeTimer = useRef(null);
  const wrapRef = useRef(null);

  const isActive = activePaths.some((p) => isPathActive(pathname, p));

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const handleEnter = () => {
    clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const handleLeave = () => {
    closeTimer.current = setTimeout(() => setOpen(false), 180);
  };

  return (
    <div
      ref={wrapRef}
      className="relative"
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`relative flex items-center gap-1.5 px-3 py-2 text-[14px] font-medium transition-colors duration-200 cursor-pointer ${
          isActive || open ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'
        }`}
      >
        <Icon size={15} />
        <span>{label}</span>
        <ChevronDown
          size={14}
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
        {isActive && (
          <motion.div
            layoutId="navbar-indicator"
            className="absolute bottom-0 left-2 right-2 h-[2px] bg-indigo-600 rounded-t-full"
            initial={false}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.14 }}
            className="absolute left-0 mt-1.5 w-64 bg-white rounded-2xl shadow-xl shadow-indigo-950/10 border border-slate-100 p-2 z-50"
          >
            <div className="space-y-0.5">
              {primaryItems.map(({ to, label: itemLabel, hint, Icon: ItemIcon }) => {
                const active = isPathActive(pathname, to);
                return (
                  <Link
                    key={to}
                    to={to}
                    onClick={() => setOpen(false)}
                    className={`flex items-start gap-2.5 px-3 py-2.5 rounded-xl transition ${
                      active ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span
                      className={`mt-0.5 grid place-items-center w-7 h-7 rounded-lg shrink-0 ${
                        active ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      <ItemIcon size={14} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold leading-tight">{itemLabel}</p>
                      {hint && <p className="text-[11px] text-slate-500 mt-0.5 leading-tight">{hint}</p>}
                    </div>
                  </Link>
                );
              })}
            </div>

            {secondaryItems.length > 0 && (
              <>
                <div className="h-px bg-slate-100 my-1.5 mx-2" />
                <div className="grid grid-cols-2 gap-0.5">
                  {secondaryItems.map(({ to, label: itemLabel, Icon: ItemIcon }) => (
                    <Link
                      key={to}
                      to={to}
                      onClick={() => setOpen(false)}
                      className={`flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-[12px] font-medium transition ${
                        isPathActive(pathname, to)
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-indigo-600'
                      }`}
                    >
                      <ItemIcon size={13} className="shrink-0 opacity-75" />
                      <span className="truncate">{itemLabel}</span>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Profile dropdown menu
const ProfileDropdown = ({ user, isStaff, logoutUser }) => {
  const [isOpen, setIsOpen] = useState(false);
  const closeTimer = useRef(null);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    const onOutside = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, [isOpen]);

  const handleMouseEnter = () => {
    clearTimeout(closeTimer.current);
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    closeTimer.current = setTimeout(() => setIsOpen(false), 180);
  };

  const close = () => setIsOpen(false);

  return (
    <div
      ref={wrapRef}
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link
        to={`/${user.username}`}
        onClick={close}
        className="flex items-center gap-1 pl-1 pr-1.5 py-1 rounded-full border border-transparent hover:border-slate-200 hover:bg-white hover:shadow-sm transition focus:outline-none"
      >
        <Avatar user={user} className="w-8 h-8 ring-2 ring-transparent hover:ring-indigo-100 transition" />
        <ChevronDown
          size={14}
          className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
        />
      </Link>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl shadow-indigo-900/10 border border-slate-100 py-2 z-50 overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-slate-50 mb-1 bg-slate-50/50">
              <p className="text-sm font-semibold text-slate-800 truncate">{user.fullName || 'User'}</p>
              <p className="font-mono text-xs text-slate-500 truncate">/{user.username}</p>
            </div>

            <Link
              onClick={close}
              to={`/${user.username}`}
              className="flex items-center gap-2 px-4 py-2 text-[14px] font-medium text-slate-600 hover:text-indigo-600 hover:bg-indigo-50/50 transition"
            >
              <UserRound size={16} /> My Profile
            </Link>

            {isStaff && (
              <Link
                onClick={close}
                to="/admin"
                className="flex items-center gap-2 px-4 py-2 text-[14px] font-medium text-amber-700 hover:bg-amber-50 transition"
              >
                <ShieldCheck size={16} /> Admin Panel
              </Link>
            )}

            <div className="h-px bg-slate-100 my-1" />

            <button
              onClick={() => {
                close();
                logoutUser();
              }}
              className="w-full flex items-center gap-2 px-4 py-2 text-[14px] font-medium text-rose-600 hover:bg-rose-50 transition cursor-pointer"
            >
              <LogOut size={16} /> Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const Navbar = () => {
  const { dbUser, logoutUser } = useAuth();
  const { pathname } = useLocation();

  const [openAt, setOpenAt] = useState(null);
  const [isScrolled, setIsScrolled] = useState(false);

  const isMenuOpen = openAt === pathname;
  const closeMenu = () => setOpenAt(null);
  const isStaff = STAFF_ROLES.includes(dbUser?.role);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const mobileItem =
    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-[14px] font-medium text-slate-700 hover:bg-slate-100 transition';
  const mobileHeading = 'px-3 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400';

  return (
    <header
      className={`sticky top-0 z-40 transition-colors duration-200 ${
        isScrolled
          ? 'bg-white/95 md:bg-white/85 md:backdrop-blur-md border-b border-slate-200/80 shadow-sm shadow-indigo-900/5'
          : 'bg-white/0 border-b border-transparent'
      }`}
    >
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Brand onClick={closeMenu} />

        {/* Desktop: 4 clean top-level items (logo links home) */}
        <div className="hidden lg:flex items-center h-full gap-1">
          <DesktopLink to="/syllabus" icon={ListChecks}>
            Syllabus
          </DesktopLink>
          <DesktopLink to="/cgpa" icon={Calculator}>
            CGPA
          </DesktopLink>
          <NavDropdown
            label="Career"
            icon={Briefcase}
            primaryItems={CAREER_ITEMS}
            activePaths={CAREER_ITEMS.map((i) => i.to)}
          />
          <NavDropdown
            label="Community"
            icon={Users}
            primaryItems={COMMUNITY_PRIMARY}
            secondaryItems={COMMUNITY_SECONDARY}
            activePaths={[...COMMUNITY_PRIMARY, ...COMMUNITY_SECONDARY].map((i) => i.to)}
          />

          <div className="flex items-center gap-3 ml-4 pl-4 border-l border-slate-200 h-8">
            <InstallAppButton variant="nav" />

            {dbUser ? (
              <>
                <Link
                  to="/create-post"
                  className="flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-indigo-600 to-blue-600 text-white rounded-lg text-[14px] font-medium shadow-md shadow-indigo-500/20 hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition"
                >
                  <PlusCircle size={16} /> <span>Share</span>
                </Link>
                <div className="mx-1">
                  <NotificationBell />
                </div>
                <ProfileDropdown user={dbUser} isStaff={isStaff} logoutUser={logoutUser} />
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-[14px] font-medium text-slate-700 hover:bg-slate-100 transition"
                >
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary !py-2">
                  Create account
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile triggers */}
        <div className="lg:hidden flex items-center gap-1 -mr-2">
          {dbUser && <NotificationBell />}
          <button
            type="button"
            onClick={() => setOpenAt(isMenuOpen ? null : pathname)}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile grouped menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-t border-slate-100 shadow-xl overflow-hidden absolute w-full max-h-[82vh] overflow-y-auto"
          >
            <div className="px-4 py-3 space-y-0.5">
              <p className={mobileHeading}>Study Tools</p>
              <Link to="/syllabus" onClick={closeMenu} className={mobileItem}>
                <ListChecks size={17} className="text-slate-400" /> Syllabus Tracker
              </Link>
              <Link to="/cgpa" onClick={closeMenu} className={mobileItem}>
                <Calculator size={17} className="text-slate-400" /> CGPA Calculator
              </Link>

              <p className={mobileHeading}>Career</p>
              {CAREER_ITEMS.map(({ to, label, Icon }) => (
                <Link key={to} to={to} onClick={closeMenu} className={mobileItem}>
                  <Icon size={17} className="text-slate-400" /> {label}
                </Link>
              ))}

              <p className={mobileHeading}>Community</p>
              {COMMUNITY_PRIMARY.map(({ to, label, Icon }) => (
                <Link key={to} to={to} onClick={closeMenu} className={mobileItem}>
                  <Icon size={17} className="text-slate-400" /> {label}
                </Link>
              ))}

              <div className="grid grid-cols-2 gap-1 pt-1 px-1">
                {COMMUNITY_SECONDARY.map(({ to, label, Icon }) => (
                  <Link
                    key={to}
                    to={to}
                    onClick={closeMenu}
                    className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-[13px] font-medium text-slate-600 hover:bg-slate-100"
                  >
                    <Icon size={14} className="text-slate-400" /> {label}
                  </Link>
                ))}
              </div>

              <div className="h-px bg-slate-100 my-2" />

              {dbUser ? (
                <>
                  <Link to="/create-post" onClick={closeMenu} className={mobileItem}>
                    <PlusCircle size={17} className="text-indigo-500" /> Share resource
                  </Link>
                  <Link to={`/${dbUser.username}`} onClick={closeMenu} className={mobileItem}>
                    <UserRound size={17} className="text-slate-400" /> Profile
                  </Link>
                  {isStaff && (
                    <Link to="/admin" onClick={closeMenu} className={`${mobileItem} !text-amber-700`}>
                      <ShieldCheck size={17} /> Admin panel
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      closeMenu();
                      logoutUser();
                    }}
                    className={`${mobileItem} w-full !text-rose-600`}
                  >
                    <LogOut size={17} /> Log out
                  </button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3 pt-2 pb-1">
                  <Link to="/login" onClick={closeMenu} className="btn-secondary">
                    Sign in
                  </Link>
                  <Link to="/register" onClick={closeMenu} className="btn-primary">
                    Create account
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};