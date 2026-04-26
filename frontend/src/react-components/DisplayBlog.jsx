import { Link } from "react-router-dom";
import { formatDate } from "../utils/formatDate";
import { handleSaveBlog } from "../utils/helperFunc";
import { useSelector } from "react-redux";

const DisplayBlog = ({ data }) => {
  const { token } = useSelector((state) => state.user);

  return (
    <div className="divide-y divide-[var(--surface-border)]">
      {data.map((blog) => (
        <article
          key={blog?.blogId}
          className="py-7 group hover:bg-[var(--surface-raised)] transition-all duration-200 rounded-2xl px-4 -mx-4 cursor-pointer"
        >
          {/* Author Row */}
          <div className="flex items-center gap-2.5 mb-4">
            <Link
              to={`/@${blog?.creator?.username}`}
              className="flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--brand)] font-medium transition-colors"
              onClick={(e) => e.stopPropagation()}
            >
              <img
                src={
                  blog.creator?.profilePic
                    ? blog.creator.profilePic
                    : `https://api.dicebear.com/9.x/initials/svg?seed=${blog?.creator?.name}`
                }
                alt="avatar"
                className="w-6 h-6 rounded-full object-cover ring-1 ring-[var(--surface-border)]"
              />
              <span className="truncate">{blog?.creator?.name}</span>
            </Link>
            <span className="text-[var(--text-tertiary)] text-xs">·</span>
            <span className="text-xs text-[var(--text-tertiary)] hidden sm:inline">
              {formatDate(blog?.createdAt)}
            </span>
          </div>

          {/* Main Content */}
          <Link to={`/blog/${blog?.blogId}`} className="block">
            <div className="flex gap-4 sm:gap-6">
              {/* Text */}
              <div className="flex-1 min-w-0">
                <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)] leading-snug mb-2.5 line-clamp-2 group-hover:text-[var(--brand)] transition-colors">
                  {blog?.title}
                </h2>

                <p className="text-[var(--text-secondary)] leading-relaxed line-clamp-2 mb-4 hidden sm:block text-sm">
                  {blog?.description}
                </p>

                <div className="sm:hidden mb-4">
                  <p className="text-[var(--text-secondary)] text-sm leading-relaxed line-clamp-1">
                    {blog?.description}
                  </p>
                </div>

                {/* Meta row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4 text-xs text-[var(--text-tertiary)]">
                    {/* Likes */}
                    <div className="flex items-center gap-1">
                      <i className="fi fi-rr-social-network text-xs" />
                      <span>{blog?.likedBy?.length}</span>
                    </div>
                    {/* Comments */}
                    <div className="flex items-center gap-1">
                      <i className="fi fi-sr-comment-alt text-xs" />
                      <span>{blog?.comments?.length || 0}</span>
                    </div>
                    {/* Tags */}
                    <div className="hidden sm:flex flex-wrap gap-1.5">
                      {blog?.tag?.slice(0, 2).map((tag, index) => (
                        <span
                          key={index}
                          className="px-2.5 py-0.5 text-xs rounded-full bg-[var(--brand-light)] text-[var(--brand)] font-medium"
                        >
                          {tag}
                        </span>
                      ))}
                      {blog?.tag?.length > 2 && (
                        <span className="text-xs text-[var(--text-tertiary)]">
                          +{blog.tag.length - 2}
                        </span>
                      )}
                    </div>
                    {/* Mobile: single tag */}
                    <div className="sm:hidden">
                      {blog?.tag?.length > 0 && (
                        <span className="px-2.5 py-0.5 text-xs rounded-full bg-[var(--brand-light)] text-[var(--brand)] font-medium">
                          {blog.tag[0]}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Save Button */}
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleSaveBlog(blog._id, token);
                    }}
                    className="p-1.5 rounded-lg text-[var(--text-tertiary)] hover:text-[var(--brand)] hover:bg-[var(--brand-light)] transition-all flex-shrink-0"
                  >
                    <i className="fi fi-rr-bookmark text-base" />
                  </button>
                </div>

                {/* Mobile date */}
                <div className="sm:hidden mt-2.5 text-xs text-[var(--text-tertiary)]">
                  {formatDate(blog.createdAt)}
                </div>
              </div>

              {/* Thumbnail */}
              <div className="w-20 h-20 sm:w-28 sm:h-28 md:w-32 md:h-32 flex-shrink-0 ml-auto">
                <img
                  src={blog.image}
                  alt={blog.title}
                  className="w-full h-full object-cover rounded-xl group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
            </div>
          </Link>
        </article>
      ))}
    </div>
  );
};

export default DisplayBlog;