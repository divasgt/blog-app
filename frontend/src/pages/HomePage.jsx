import { useState, useEffect } from "react";
import { removeSelectedBlog } from "../utils/selectedBlogSlice";
import DisplayBlog from "../react-components/DisplayBlog";
import { usePagination } from "../hooks/usePagination";
import DisplayLoadMore from "../react-components/DisplayLoadMore";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { formatDate } from "../utils/formatDate";
import HeroPage from "./HeroPage";
import HomePageShimmer from "../react-components/HomePageShimmer";

const HomePage = ({ showHeroPage, setShowHeroPage, handleGetStarted }) => {
  const [pageNo, setPageNo] = useState(1);
  const [trendingTags, setTrendingTags] = useState([]);

  const { username, savedBlogs, likedBlogs } = useSelector(
    (state) => state.user
  );

  const { data, _, hasMoreBlogs, isLoading } = usePagination(
    "blogs",
    undefined,
    {},
    removeSelectedBlog,
    pageNo,
    4
  );

  // Infinite scroll
  useEffect(() => {
    function handleScroll() {
      const scrollTop = window.scrollY;
      const windowHeight = window.innerHeight;
      const fullHeight = document.documentElement.scrollHeight;
      if (scrollTop + windowHeight >= fullHeight - 200 && hasMoreBlogs) {
        setPageNo((prev) => prev + 1);
      }
    }
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [hasMoreBlogs]);

  // Hero page logic
  useEffect(() => {
    const visitedHero = localStorage.getItem("visitedHeroPage");
    if (!visitedHero) {
      setShowHeroPage(true);
    } else {
      setShowHeroPage(false);
    }
  }, []);

  // Trending tags
  useEffect(() => {
    if (data?.length > 0 && trendingTags.length === 0) {
      const freqMap = {};
      data.forEach((blog) => {
        blog?.tag?.forEach((t) => {
          const tag = t.trim().toLowerCase();
          freqMap[tag] = (freqMap[tag] || 0) + 1;
        });
      });
      const topTags = Object.entries(freqMap)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10)
        .map(([tag]) => tag);
      setTrendingTags(topTags);
    }
  }, [data]);

  if (showHeroPage) {
    return <HeroPage handleGetStarted={handleGetStarted} />;
  }

  if (isLoading && (!data || data.length === 0)) {
    return <HomePageShimmer />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col-reverse md:flex-row gap-10">
        {/* Main Feed */}
        <div className="w-full md:w-[62%]">
          <div className="mb-6">
            <h1 className="text-xl font-bold text-[var(--text-primary)]">Latest Stories</h1>
            <div className="h-0.5 w-12 mt-1.5 rounded-full" style={{ background: "var(--brand)" }} />
          </div>
          <DisplayBlog data={data} />
          <div className="flex justify-center mt-8">
            <DisplayLoadMore
              data={data}
              hasMoreBlogs={hasMoreBlogs}
              setPageNo={setPageNo}
            />
          </div>
        </div>

        {/* Sidebar */}
        <aside className="w-full md:w-[38%] md:pl-8 flex flex-col gap-8 md:border-l border-[var(--surface-border)]">
          {/* Trending Tags */}
          <div>
            <h2 className="text-sm font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-4">
              Trending Topics
            </h2>
            <div className="flex flex-wrap gap-2">
              {trendingTags.map((tag, index) => (
                <Link
                  key={index}
                  to={`/tag/${tag}`}
                  className="px-3.5 py-1.5 rounded-full text-xs font-medium bg-[var(--surface-raised)] text-[var(--text-secondary)] border border-[var(--surface-border)] hover:bg-[var(--brand-light)] hover:text-[var(--brand)] hover:border-[var(--brand)]/20 transition-all"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </div>

          {/* Saved Blogs */}
          {savedBlogs?.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-4">
                Your Saved
              </h2>
              <div className="space-y-3">
                {(savedBlogs || [])?.slice(0, 3).map((blog) =>
                  blog ? (
                    <SidebarBlogCard key={blog._id} blog={blog} />
                  ) : null
                )}
                <Link
                  to={`/@${username}/bloglist/saved`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand)] hover:underline mt-1"
                >
                  See all ({savedBlogs?.length}) →
                </Link>
              </div>
            </div>
          )}

          {/* Liked Blogs */}
          {likedBlogs?.length > 0 && (
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-4">
                Your Liked
              </h2>
              <div className="space-y-3">
                {likedBlogs?.slice(0, 3).map((blog) => (
                  <SidebarBlogCard key={blog._id} blog={blog} />
                ))}
                <Link
                  to={`/@${username}/bloglist/liked`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand)] hover:underline mt-1"
                >
                  See all ({likedBlogs?.length}) →
                </Link>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

// Sidebar blog card sub-component
const SidebarBlogCard = ({ blog }) => (
  <div className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[var(--surface-raised)] transition-all group">
    {blog.image && (
      <Link to={`/blog/${blog.blogId}`} className="flex-shrink-0">
        <img
          src={blog.image}
          alt={blog.title}
          className="w-14 h-14 rounded-lg object-cover group-hover:scale-105 transition-transform duration-200"
        />
      </Link>
    )}
    <div className="flex flex-col justify-between flex-1 min-w-0">
      <Link
        to={`/@${blog?.creator?.username}`}
        className="flex items-center gap-1.5 text-xs text-[var(--text-tertiary)] hover:text-[var(--brand)] font-medium transition-colors"
      >
        <img
          src={
            blog?.creator?.profilePic
              ? blog?.creator?.profilePic
              : `https://api.dicebear.com/9.x/initials/svg?seed=${blog?.creator?.name}`
          }
          alt="avatar"
          className="w-4 h-4 rounded-full object-cover"
        />
        {blog?.creator?.name}
      </Link>
      <Link to={`/blog/${blog.blogId}`} className="mt-1 block">
        <h3 className="text-sm font-semibold text-[var(--text-primary)] leading-snug line-clamp-2 group-hover:text-[var(--brand)] transition-colors">
          {blog.title}
        </h3>
        <div className="text-[10px] text-[var(--text-tertiary)] mt-1">
          {formatDate(blog.createdAt)}
        </div>
      </Link>
    </div>
  </div>
);

export default HomePage;
