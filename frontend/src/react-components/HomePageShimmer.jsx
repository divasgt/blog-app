import React from "react";

// Blog Card Shimmer
const BlogCardShimmer = () => (
  <div className="py-7 px-4 -mx-4">
    <div className="flex items-center gap-2.5 mb-4">
      <div className="w-6 h-6 rounded-full shimmer" />
      <div className="w-28 h-3 rounded-full shimmer" />
      <div className="w-16 h-3 rounded-full shimmer" />
    </div>
    <div className="flex gap-6">
      <div className="flex-1 space-y-2.5">
        <div className="w-4/5 h-5 rounded-lg shimmer" />
        <div className="w-full h-4 rounded-lg shimmer" />
        <div className="w-3/4 h-4 rounded-lg shimmer" />
        <div className="flex gap-2 mt-4">
          <div className="w-16 h-5 rounded-full shimmer" />
          <div className="w-20 h-5 rounded-full shimmer" />
        </div>
      </div>
      <div className="w-28 h-28 rounded-xl shimmer flex-shrink-0" />
    </div>
  </div>
);

// Sidebar section shimmer
const SidebarCardShimmer = () => (
  <div className="flex items-start gap-3 p-2.5">
    <div className="w-14 h-14 rounded-lg shimmer flex-shrink-0" />
    <div className="flex-1 space-y-2">
      <div className="w-20 h-3 rounded shimmer" />
      <div className="w-full h-4 rounded shimmer" />
      <div className="w-3/4 h-4 rounded shimmer" />
    </div>
  </div>
);

// Tags shimmer
const TagsShimmer = () => (
  <div>
    <div className="w-32 h-3 rounded shimmer mb-4" />
    <div className="flex flex-wrap gap-2">
      {[56, 72, 48, 64, 52, 80].map((w, i) => (
        <div key={i} className={`h-7 rounded-full shimmer`} style={{ width: `${w}px` }} />
      ))}
    </div>
  </div>
);

// Main shimmer component
const HomePageShimmer = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col-reverse md:flex-row gap-10">
        {/* Main Feed Shimmer */}
        <div className="w-full md:w-[62%]">
          <div className="mb-6">
            <div className="w-36 h-5 rounded-lg shimmer mb-2" />
            <div className="w-12 h-0.5 rounded-full shimmer" />
          </div>
          <div className="divide-y divide-[var(--surface-border)]">
            {Array.from({ length: 4 }).map((_, i) => (
              <BlogCardShimmer key={i} />
            ))}
          </div>
          <div className="flex justify-center mt-8">
            <div className="w-32 h-10 rounded-xl shimmer" />
          </div>
        </div>

        {/* Sidebar Shimmer */}
        <aside className="w-full md:w-[38%] md:pl-8 flex flex-col gap-8 md:border-l border-[var(--surface-border)]">
          <TagsShimmer />
          <div>
            <div className="w-24 h-3 rounded shimmer mb-4" />
            <div className="space-y-3">
              {[0, 1, 2].map((i) => <SidebarCardShimmer key={i} />)}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default HomePageShimmer;
