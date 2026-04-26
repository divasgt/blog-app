const DisplayLoadMore = ({ data, hasMoreBlogs, setPageNo }) => {
  return (
    <div className="flex justify-center mt-6">
      {data.length > 0 && hasMoreBlogs && (
        <button
          onClick={() => setPageNo((prev) => prev + 1)}
          className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-semibold border border-[var(--surface-border)] text-[var(--text-secondary)] hover:text-[var(--brand)] hover:border-[var(--brand)]/40 hover:bg-[var(--brand-light)] transition-all cursor-pointer"
        >
          <i className="fi fi-rr-arrow-down text-sm" />
          Load More
        </button>
      )}
    </div>
  );
};

export default DisplayLoadMore;
