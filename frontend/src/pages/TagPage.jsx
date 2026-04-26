import { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import DisplayBlog from "../react-components/DisplayBlog";
import { usePagination } from "../hooks/usePagination";
import DisplayLoadMore from "../react-components/DisplayLoadMore";

const TagPage = () => {
  const { tagName } = useParams();
  const [searchParams] = useSearchParams();
  const exclude = searchParams.get("exclude");
  const [pageNo, setPageNo] = useState(1);

  const { data, blogCount, hasMoreBlogs } = usePagination(
    "tag",
    tagName,
    { exclude },
    undefined,
    pageNo,
    1
  );

  const cleanedTag = tagName.replace(/^#/, "");

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      {data.length !== 0 && (
        <div className="mb-8 pb-6 border-b border-[var(--surface-border)]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-tertiary)] mb-3">
            Tagged under
          </p>
          <h1 className="text-4xl font-bold text-[var(--text-primary)] mb-2 flex items-center gap-2">
            <span className="px-4 py-1.5 rounded-full text-3xl font-bold bg-[var(--brand-light)] text-[var(--brand)]">
              #{cleanedTag}
            </span>
          </h1>
          <p className="text-sm text-[var(--text-tertiary)] mt-3">
            {blogCount} blog{blogCount === 1 ? "" : "s"} with this tag
          </p>
        </div>
      )}

      {/* No Results */}
      {!data.length && (
        <div className="text-center py-20">
          <div className="text-5xl mb-5">🔍</div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
            No results for{" "}
            <span className="text-[var(--brand)] italic">#{cleanedTag}</span>
          </h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Make sure all words are spelled correctly or try a different tag.
          </p>
        </div>
      )}

      {/* Blog List */}
      <DisplayBlog data={data} />

      {/* Load More Button */}
      <div className="flex justify-center mt-8">
        <DisplayLoadMore data={data} hasMoreBlogs={hasMoreBlogs} setPageNo={setPageNo} />
      </div>
    </div>
  );
};

export default TagPage;
