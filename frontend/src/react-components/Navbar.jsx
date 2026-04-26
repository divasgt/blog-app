import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { createPortal } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { logout } from "../utils/userSlice.js";
import toast from "react-hot-toast";

const Navbar = ({ setShowHeroPage }) => {
  const [showPopup, setShowPopup] = useState(false);
  const [popupPos, setPopupPos] = useState({ top: 0, left: 0 });
  const [searchQuery, setSearchQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navigate = useNavigate();
  const avatarRef = useRef();       // used for click-outside detection (shared)
  const desktopAvatarRef = useRef(); // used for popup position (desktop only)
  const popupRef = useRef();
  const dispatch = useDispatch();
  const location = useLocation();

  const { token, name, username, profilePic } = useSelector(
    (state) => state.user
  );

  // Scroll shadow effect
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleWriteClick = () => {
    if (!token) {
      toast.error("You need to sign in first to carve your story!");
    } else {
      navigate("/add-blog");
    }
  };

  function handleLogout() {
    dispatch(logout());
    // make hero page visited false in local storage
    localStorage.setItem("visitedHeroPage", false);
    // show hero page
    setShowHeroPage(true);
    setShowPopup(false);
    toast.success("Logged out");
    navigate("/");
  }

  // Search function for mobile/tablet
  const handleMobileSearch = () => {
    if (searchQuery.trim()) {
      setMenuOpen(false);
      const encodedQuery = searchQuery.trim().split(" ").join("+");
      navigate(`/search-query?q=${encodedQuery}`);
      setSearchQuery("");
    }
  };

  useEffect(() => {
    if (location.pathname === "/") {
      setSearchQuery("");
    }
  }, [location.pathname]);

  useEffect(() => {
    // Always use the desktop avatar ref for positioning — it's always visible on desktop
    const ref = desktopAvatarRef.current || avatarRef.current;
    if (ref) {
      const rect = ref.getBoundingClientRect();
      setPopupPos({
        top: rect.bottom + 8,
        left: rect.right - 200,
      });
    }
  }, [showPopup]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        popupRef.current &&
        !popupRef.current.contains(event.target) &&
        avatarRef.current &&
        !avatarRef.current.contains(event.target)
      ) {
        setShowPopup(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // mobile hamburger menu set false on route change
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <nav
      className={`sticky top-0 z-50 navbar-glass transition-all duration-300 ${
        scrolled ? "shadow-md" : ""
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[64px] flex items-center justify-between gap-4">
        {/* Left: Wordmark */}
        <div className="flex items-center flex-shrink-0">
          <Link to="/" className="group">
            <span
              className="text-3xl font-bold tracking-tighter select-none"
              style={{
                fontFamily: "'Fraunces', Georgia, serif",
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              WeBlog
            </span>
          </Link>
        </div>

        {/* Middle: Search (hidden on mobile) */}
        <div className="hidden md:flex flex-1 max-w-xs relative">
          <div className="relative w-full">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]">
              <i className="fi fi-rs-search text-xs" />
            </div>
            <input
              type="text"
              placeholder="Search articles..."
              className="w-full pl-9 pr-4 py-2 text-sm rounded-xl bg-[var(--surface-raised)] dark:bg-[var(--surface-raised)] border border-[var(--surface-border)] text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]/30 focus:border-[var(--brand)]/60 transition-all"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (searchQuery.trim() && e.code === "Enter") {
                  const encodedQuery = searchQuery.trim().split(" ").join("+");
                  navigate(`/search-query?q=${encodedQuery}`);
                  setSearchQuery("");
                }
              }}
            />
          </div>
        </div>

        {/* Right: Nav Actions */}
        <div className="hidden md:flex items-center gap-3">
          {/* Write Button */}
          <button
            onClick={handleWriteClick}
            className="flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--brand)] transition-colors cursor-pointer px-3 py-2 rounded-lg hover:bg-[var(--brand-light)] dark:hover:bg-[var(--brand-light)]"
          >
            <i className="fi fi-ts-file-edit leading-none" style={{ fontSize: "14px", display: "flex", alignItems: "center" }} />
            <span>Write</span>
          </button>

          {!token && (
            <div className="flex items-center gap-2">
              <Link to={"/signin"}>
                <button className="text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-4 py-2 rounded-xl border border-[var(--surface-border)] hover:border-[var(--brand)]/40 transition-all cursor-pointer">
                  Sign In
                </button>
              </Link>
              <Link to={"/signup"}>
                <button className="btn-brand text-sm px-4 py-2 rounded-xl cursor-pointer">
                  Sign Up
                </button>
              </Link>
            </div>
          )}

          {token && (
            <div
              ref={(el) => {
                avatarRef.current = el;
                desktopAvatarRef.current = el;
              }}
              onClick={() => setShowPopup((prev) => !prev)}
              className="relative w-9 h-9 group cursor-pointer"
            >
              <img
                src={
                  profilePic
                    ? profilePic
                    : `https://api.dicebear.com/9.x/initials/svg?seed=${name}`
                }
                alt="avatar"
                className="w-full h-full rounded-full object-cover ring-2 ring-[var(--surface-border)] group-hover:ring-[var(--brand)]/50 transition-all duration-200"
              />
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <div className="md:hidden flex items-center gap-3">
          {token && (
            <div
              onClick={() => setShowPopup((prev) => !prev)}
              className="relative w-8 h-8 group cursor-pointer"
            >
              <img
                src={
                  profilePic
                    ? profilePic
                    : `https://api.dicebear.com/9.x/initials/svg?seed=${name}`
                }
                alt="avatar"
                className="w-full h-full rounded-full object-cover ring-2 ring-[var(--surface-border)]"
              />
            </div>
          )}
          <button
            className="p-2 rounded-xl text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-raised)] transition-all cursor-pointer"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <i className={`fi ${menuOpen ? "fi-rr-cross" : "fi-rr-menu-burger"} text-lg`}></i>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-[var(--surface-border)] px-4 py-4 space-y-3 bg-[var(--background)]">
          {/* Mobile Search */}
          <div className="relative flex gap-2">
            <div className="relative flex-1">
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]">
                <i className="fi fi-rs-search text-xs" />
              </div>
              <input
                type="text"
                placeholder="Search articles..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[var(--surface-raised)] border border-[var(--surface-border)] text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)]/30 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (searchQuery.trim() && e.code === "Enter" && window.innerWidth >= 1024) {
                    handleMobileSearch();
                  }
                }}
              />
            </div>
            <button
              onClick={handleMobileSearch}
              disabled={!searchQuery.trim()}
              className="px-4 py-2.5 btn-brand rounded-xl text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <i className="fi fi-rs-search" />
            </button>
          </div>

          {/* Divider */}
          <div className="h-px bg-[var(--surface-border)]" />

          {/* Write link */}
          {token && (
            <Link
              to="/add-blog"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--brand)] py-2 px-3 rounded-xl hover:bg-[var(--brand-light)] transition-all"
            >
              <i className="fi fi-ts-file-edit text-sm" /> Write a Story
            </Link>
          )}

          {/* User menu */}
          {token ? (
            <div className="space-y-1">
              <Link
                to={`/@${username}`}
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] py-2 px-3 rounded-xl hover:bg-[var(--surface-raised)] transition-all"
              >
                <i className="fi fi-ts-circle-user" /> Profile
              </Link>
              <Link
                to="/edit-profile"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] py-2 px-3 rounded-xl hover:bg-[var(--surface-raised)] transition-all"
              >
                <i className="fi fi-ts-user-pen" /> Edit Profile
              </Link>
              <button
                onClick={() => {
                  handleLogout();
                  setMenuOpen(false);
                }}
                className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 py-2 px-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-950/20 w-full transition-all cursor-pointer"
              >
                <i className="fi fi-ts-sign-out-alt" /> Sign Out
              </button>
            </div>
          ) : (
            <div className="flex gap-2">
              <Link to="/signin" onClick={() => setMenuOpen(false)} className="flex-1">
                <button className="w-full text-sm font-medium text-[var(--text-secondary)] border border-[var(--surface-border)] rounded-xl py-2.5 hover:border-[var(--brand)]/40 transition-all">
                  Sign In
                </button>
              </Link>
              <Link to="/signup" onClick={() => setMenuOpen(false)} className="flex-1">
                <button className="w-full text-sm btn-brand rounded-xl py-2.5 cursor-pointer">
                  Sign Up
                </button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* User Popup (Desktop) */}
      {showPopup &&
        createPortal(
          <div
            ref={popupRef}
            className="w-52 rounded-2xl shadow-xl border border-[var(--surface-border)] z-[9999] overflow-hidden"
            style={{
              top: `${popupPos.top}px`,
              left: `${popupPos.left}px`,
              position: "fixed",
              background: "var(--card)",
            }}
          >
            {/* User Info Header */}
            <div className="px-4 py-3 border-b border-[var(--surface-border)] bg-[var(--surface-raised)]">
              <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{name}</p>
              <p className="text-xs text-[var(--text-tertiary)] truncate">@{username}</p>
            </div>
            <ul className="py-1.5">
              <Link to={`/@${username}`} onClick={() => setShowPopup(false)}>
                <li className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--text-secondary)] hover:text-[var(--brand)] hover:bg-[var(--brand-light)] cursor-pointer transition-all">
                  <i className="fi fi-ts-circle-user text-sm" /> Profile
                </li>
              </Link>
              <Link to={"/edit-profile"} onClick={() => setShowPopup(false)}>
                <li className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-raised)] cursor-pointer transition-all">
                  <i className="fi fi-ts-user-pen text-sm" /> Edit Profile
                </li>
              </Link>
              <Link to={"/user-setting"} onClick={() => setShowPopup(false)}>
                <li className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-raised)] cursor-pointer transition-all">
                  <i className="fi fi-rr-user-gear text-sm" /> Settings
                </li>
              </Link>
              <div className="h-px bg-[var(--surface-border)] my-1" />
              <li>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 cursor-pointer transition-all"
                >
                  <i className="fi fi-ts-sign-out-alt text-sm" /> Sign Out
                </button>
              </li>
            </ul>
          </div>,
          document.getElementById("portal-root")
        )}
    </nav>
  );
};

export default Navbar;
