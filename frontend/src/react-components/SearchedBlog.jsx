import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import DisplayBlog from "./DisplayBlog";
import { usePagination } from "../hooks/usePagination";
import DisplayLoadMore from "./DisplayLoadMore";

const SearchedBlog = () => {
  const [searchParams] = useSearchParams();
  const [pageNo, setPageNo] = useState(1);

  const q = searchParams.get("q");

  const { data, blogCount, hasMoreBlogs } = usePagination(
    "search-query",
    undefined,
    { q },
    undefined,
    pageNo,
    1
  );

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      {/* Results Header */}
      {data.length !== 0 && (
        <div className="mb-8 pb-6 border-b border-[var(--surface-border)]">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-tertiary)] mb-2">
            Search Results
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]">
            <span className="text-[var(--text-secondary)] font-normal">Results for </span>
            <span className="text-[var(--brand)] italic">"{q}"</span>
          </h1>
          <p className="text-sm text-[var(--text-tertiary)] mt-1.5">
            {blogCount} blog{blogCount !== 1 && "s"} found
          </p>
        </div>
      )}

      {/* No Results */}
      {!data.length && (
        <div className="text-center py-20">
          <div className="text-5xl mb-5">😶</div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] mb-2">
            No results for{" "}
            <span className="text-[var(--brand)] italic">"{q}"</span>
          </h1>
          <ul className="text-sm text-[var(--text-secondary)] space-y-1 mt-3">
            <li>• Check for spelling errors</li>
            <li>• Try different or more general keywords</li>
            <li>• Try fewer words</li>
          </ul>
        </div>
      )}

        {/* Display matching blogs */}
      <DisplayBlog data={data} />

      <div className="flex justify-center mt-8">
        <DisplayLoadMore data={data} hasMoreBlogs={hasMoreBlogs} setPageNo={setPageNo} />
      </div>
    </div>
  );
};

export default SearchedBlog;
