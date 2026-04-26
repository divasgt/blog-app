import axios from "axios";
import toast from "react-hot-toast";
import { useState, useEffect, useRef } from "react";
import { Link, useParams } from "react-router-dom";
import { Button } from "@/shadcn-components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/shadcn-components/ui/tooltip";
import {
  removeSelectedBlog,
  addSelectedBlog,
  changeLikes,
} from "../utils/selectedBlogSlice";
import { useDispatch, useSelector } from "react-redux";
import { formatDate } from "../utils/formatDate";
import Comment from "../react-components/Comment";
import { setIsOpen } from "../utils/commentSlice";
import { handleSaveBlog, handleFollowCreator } from "../utils/helperFunc";
import DeleteConfirmation from "../react-components/DeleteConfirmation";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { prism } from "react-syntax-highlighter/dist/esm/styles/prism";
import { updateUser } from "../utils/userSlice";

const BlogPage = () => {
  const [blog, setBlog] = useState(null);
  const [isSaved, setIsSaved] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isFollowCreator, setIsFollowCreator] = useState(false);
  const [loadingTimeout, setLoadingTimeout] = useState(false);

  const { id } = useParams();
  const {
    token,
    email,
    id: userId,
    following,
  } = useSelector((state) => state.user);
  const { likedBy, comments, content, blogId } = useSelector(
    (state) => state.selectedBlog
  );
  const { isOpen } = useSelector((state) => state.comment);
  const dispatch = useDispatch();
  const controllerRef = useRef();

  const headingSizeMap = {
    1: "text-3xl",
    2: "text-2xl",
    3: "text-xl",
    4: "text-lg",
    5: "text-md",
    6: "text-sm",
  };

  const cleanHTML = (html) => {
    if (typeof html !== "string") return "";
    try {
      const parsed = JSON.parse(`"${html}"`);
      return parsed.replace(/\n/g, " ").replace(/&nbsp;/g, " ").replace(/\u200B/g, "").trim();
    } catch (err) {
      return html
        .replace(/\\"/g, '"')
        .replace(/\\/g, "")
        .replace(/\n/g, " ")
        .replace(/&nbsp;/g, " ")
        .replace(/\u200B/g, "")
        .trim();
    }
  };

  const countTotalComments = (comments) => {
    let count = 0;
    const countReplies = (commentList) => {
      for (const comment of commentList) {
        count += 1;
        if (comment.replies?.length) countReplies(comment.replies);
      }
    };
    countReplies(comments);
    return count;
  };

  const renderListItems = (items) =>
    items.map((item, idx) => (
      <li key={idx}>
        <div dangerouslySetInnerHTML={{ __html: cleanHTML(item.content) }} />
        {item.items?.length > 0 && (
          <ul className="list-disc pl-6 mt-2">{renderListItems(item.items)}</ul>
        )}
      </li>
    ));

  const detectLanguage = (code) => {
    if (!code || typeof code !== "string") return "text";
    const c = code.toLowerCase().trim();
    if (c.includes("function") || c.includes("const ") || c.includes("let ") || c.includes("=>") || c.includes("console.log")) return "javascript";
    if (c.includes("def ") || c.includes("print(") || c.includes("if __name__")) return "python";
    if (c.includes("<html") || c.includes("<div") || c.includes("<!doctype")) return "html";
    if (c.includes("{") && c.includes("}") && (c.includes(":") || c.includes("@media"))) return "css";
    if (c.includes("public class") || c.includes("System.out.println")) return "java";
    if (c.includes("#include") || c.includes("int main()")) return "c";
    if (c.startsWith("{") && c.endsWith("}") && c.includes('"')) return "json";
    if (c.includes("select ") || c.includes("insert into") || c.includes("create table")) return "sql";
    return "text";
  };

  const renderCodeBlock = (code, specifiedLanguage = null) => {
    if (!code) return null;
    const language = specifiedLanguage || detectLanguage(code);
    return (
      <div className="mb-6 rounded-2xl overflow-hidden border border-[var(--surface-border)]" style={{ boxShadow: "var(--shadow-md)" }}>
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-[var(--surface-border)]" style={{ background: "var(--surface-raised)" }}>
          <span className="text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">
            {language === "text" ? "Code" : language}
          </span>
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-400/60" />
            <div className="w-3 h-3 rounded-full bg-yellow-400/60" />
            <div className="w-3 h-3 rounded-full bg-green-400/60" />
          </div>
        </div>
        <SyntaxHighlighter
          language={language}
          style={prism}
          showLineNumbers={true}
          wrapLines={true}
          customStyle={{
            margin: 0,
            padding: "20px 24px",
            backgroundColor: "#f8fafc",
            fontSize: "13.5px",
            lineHeight: "1.7",
            fontFamily: '"SF Mono", "Monaco", "Inconsolata", "Roboto Mono", monospace',
            color: "#334155",
            border: "none",
          }}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    );
  };

  async function fetchBlog() {
    if (controllerRef.current) controllerRef.current.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    try {
      const { data: { blog } } = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/blogs/${id}`,
        { signal: controller.signal }
      );
      setBlog(blog);
      dispatch(addSelectedBlog(blog));
      setIsLiked(blog.likedBy?.includes(userId) || false);
      setIsSaved(blog.savedBy?.includes(userId) || false);
      let isFollowing =
        blog.creator?.followers?.includes(userId) ||
        blog.creator?.followers?.some(
          (f) => f._id === userId || f === userId
        );
      if (following && blog.creator?._id) {
        const reduxFollow = following.some(
          (u) => u._id === blog.creator._id || u === blog.creator._id
        );
        isFollowing = isFollowing || reduxFollow;
      }
      setIsFollowCreator(isFollowing);
    } catch (err) {
      if (axios.isCancel(err)) {
        toast.error("Request cancelled due to navigation/change");
      } else if (err.response) {
        setLoadingTimeout(true);
      }
    }
  }

  useEffect(() => {
    fetchBlog();
    return () => {
      if (controllerRef.current) controllerRef.current.abort();
      dispatch(setIsOpen(false));
      if (
        window.location.pathname !== `/edit/${id}` &&
        window.location.pathname !== `/blog/${id}`
      ) {
        dispatch(removeSelectedBlog());
      }
    };
  }, [id]);

  async function handleLike() {
    try {
      if (!token) return toast.error("You need to sign in first to like a blog!");
      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/blogs/like/${blog._id}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setIsLiked((prev) => !prev);
      dispatch(changeLikes(userId));
      dispatch(updateUser(res.data.user));
      toast.success(res.data.message);
    } catch (err) {
      setIsLiked((prev) => !prev);
      toast.error("Error liking blog");
    }
  }

  return (
    <div className="min-h-screen" style={{ background: "var(--background)" }}>
      {!blog ? (
        <div className="flex items-center justify-center min-h-[60vh]">
          {loadingTimeout ? (
            <div className="text-center space-y-3">
              <div className="text-5xl">😕</div>
              <p className="text-xl font-medium text-[var(--text-primary)]">Blog not found</p>
              <p className="text-sm text-[var(--text-secondary)]">This blog may have been deleted or doesn't exist.</p>
            </div>
          ) : (
            <div className="space-y-4 w-full max-w-2xl px-6">
              <div className="h-10 rounded-xl shimmer w-3/4 mx-auto" />
              <div className="h-5 rounded shimmer w-1/2 mx-auto" />
              <div className="h-56 rounded-2xl shimmer mt-8" />
              <div className="space-y-3 mt-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className={`h-4 rounded shimmer ${i === 3 ? "w-3/4" : "w-full"}`} />
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
          <div key={blog._id} className="space-y-8">
            {/* Title */}
            <header className="space-y-5">
              <h1 className="font-display text-3xl md:text-5xl font-bold text-[var(--text-primary)] leading-tight">
                {blog.title}
              </h1>

              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                {blog.tag.map((tag, index) => (
                  <Link key={index} to={`/tag/${tag}?exclude=${blogId}`}>
                    <span className="px-3.5 py-1.5 text-xs font-semibold rounded-full bg-[var(--brand-light)] text-[var(--brand)] hover:bg-[var(--brand)] hover:text-white transition-all cursor-pointer">
                      #{tag}
                    </span>
                  </Link>
                ))}
              </div>
            </header>

            {/* Author Section */}
            <div
              className="flex items-center justify-between py-5 border-y border-[var(--surface-border)]"
            >
              <div className="flex items-center gap-3.5">
                <Link to={`/@${blog.creator.username}`}>
                  <img
                    src={
                      blog?.creator?.profilePic
                        ? blog?.creator?.profilePic
                        : `https://api.dicebear.com/9.x/initials/svg?seed=${blog?.creator?.name}`
                    }
                    alt="Author"
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-[var(--surface-border)] hover:ring-[var(--brand)]/40 transition-all"
                  />
                </Link>
                <div>
                  <Link to={`/@${blog.creator.username}`}>
                    <h3 className="text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--brand)] transition-colors">
                      {blog?.creator?.name}
                    </h3>
                  </Link>
                  <div className="flex items-center gap-2 text-xs text-[var(--text-tertiary)] mt-0.5">
                    <span>{formatDate(blog.createdAt)}</span>
                    <span>·</span>
                    <span>6 min read</span>
                  </div>
                </div>
              </div>

              {/* Follow Button */}
              <button
                className={`px-5 py-2 text-sm font-semibold rounded-full transition-all cursor-pointer ${
                  isFollowCreator
                    ? "bg-[var(--surface-raised)] text-[var(--text-secondary)] border border-[var(--surface-border)] hover:border-red-400/40 hover:text-red-500"
                    : "btn-brand"
                }`}
              >
                {blog.creator?._id === userId ? (
                  <Link to="/edit-profile">Edit Profile</Link>
                ) : (
                  <span
                    onClick={() =>
                      handleFollowCreator(
                        blog.creator?._id,
                        token,
                        setIsFollowCreator,
                        dispatch
                      )
                    }
                  >
                    {isFollowCreator ? "Following" : "Follow"}
                  </span>
                )}
              </button>
            </div>

            {/* Cover Image */}
            <div className="overflow-hidden rounded-2xl" style={{ boxShadow: "var(--shadow-lg)" }}>
              <img
                src={blog.image}
                alt="Article cover"
                className="w-full object-cover hover:scale-[1.02] transition-transform duration-500"
              />
            </div>

            {/* Description / Pull Quote */}
            <div className="relative pl-6 py-2">
              <div className="absolute left-0 top-0 bottom-0 w-1 rounded-full" style={{ background: "linear-gradient(to bottom, #6366f1, #8b5cf6)" }} />
              <blockquote className="text-xl font-light text-[var(--text-secondary)] leading-relaxed italic">
                {blog.description}
              </blockquote>
            </div>

            {/* Edit Button */}
            {token && blog.creator.email === email && (
              <div className="flex justify-center">
                <Link to={`/edit/${blog.blogId}`}>
                  <button className="btn-brand px-8 py-2.5 rounded-full text-sm font-semibold cursor-pointer">
                    ✏️ Edit Article
                  </button>
                </Link>
              </div>
            )}

            {/* Interaction Bar */}
            <div
              className="flex items-center gap-5 py-4 px-5 rounded-2xl border border-[var(--surface-border)]"
              style={{ background: "var(--surface-raised)" }}
            >
              {/* Like */}
              <Tooltip>
                <TooltipTrigger>
                  <button
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                      isLiked
                        ? "bg-[var(--brand-light)] text-[var(--brand)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--brand)]"
                    }`}
                    onClick={handleLike}
                  >
                    <i className={`fi ${isLiked ? "fi-sr-thumbs-up" : "fi-rr-social-network"} text-base`} />
                    <span>{likedBy?.length}</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent><p>Like</p></TooltipContent>
              </Tooltip>

              {/* Comment */}
              <Tooltip>
                <TooltipTrigger>
                  <button
                    className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--brand)] hover:bg-[var(--brand-light)] transition-all cursor-pointer"
                    onClick={() => dispatch(setIsOpen())}
                  >
                    <i className="fi fi-sr-comment-alt text-base" />
                    <span>{countTotalComments(comments)}</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent><p>Comments</p></TooltipContent>
              </Tooltip>

              {/* Save */}
              <Tooltip>
                <TooltipTrigger>
                  <button
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                      isSaved
                        ? "bg-[var(--brand-light)] text-[var(--brand)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--brand)] hover:bg-[var(--brand-light)]"
                    }`}
                    onClick={() => handleSaveBlog(blog._id, token, setIsSaved, dispatch)}
                  >
                    <i className={`fi ${isSaved ? "fi-sr-bookmark" : "fi-rr-bookmark"} text-base`} />
                  </button>
                </TooltipTrigger>
                <TooltipContent><p>Save</p></TooltipContent>
              </Tooltip>

              {/* Delete */}
              <DeleteConfirmation type="blog" item={blog} />

              {/* Meta */}
              <div className="ml-auto flex items-center gap-2 text-xs text-[var(--text-tertiary)]">
                <span>{formatDate(blog.createdAt)}</span>
                <span>·</span>
                <span>6 min read</span>
              </div>
            </div>

            {/* Article Content */}
            <article className="prose max-w-none">
              <div className="space-y-6 text-[var(--text-primary)] leading-relaxed">
                {content.blocks.map((block) => {
                  switch (block.type) {
                    case "header": {
                      const Tag = `h${block.data.level}`;
                      return (
                        <Tag
                          key={block.id}
                          className={`mt-10 mb-4 font-bold text-[var(--text-primary)] ${headingSizeMap[block.data.level]}`}
                        >
                          <span dangerouslySetInnerHTML={{ __html: cleanHTML(block.data.text) }} />
                        </Tag>
                      );
                    }
                    case "paragraph":
                      return (
                        <p key={block.id} className="text-base sm:text-lg leading-relaxed text-[var(--text-secondary)] mb-5">
                          <span dangerouslySetInnerHTML={{ __html: cleanHTML(block.data.text) }} />
                        </p>
                      );
                    case "list": {
                      const ListTag = block.data.style === "ordered" ? "ol" : "ul";
                      return (
                        <ListTag
                          key={block.id}
                          className={`${ListTag === "ol" ? "list-decimal" : "list-disc"} pl-6 space-y-2 mb-5 text-[var(--text-secondary)]`}
                        >
                          {renderListItems(block.data.items)}
                        </ListTag>
                      );
                    }
                    case "code":
                      return <div key={block.id}>{renderCodeBlock(block.data.code)}</div>;
                    case "image":
                      return (
                        <figure key={block.id} className="my-10 text-center">
                          <img
                            src={block.data.file.url}
                            alt={block.data.caption || "image"}
                            className="rounded-2xl mx-auto"
                            style={{ boxShadow: "var(--shadow-lg)" }}
                          />
                          {block.data.caption && (
                            <figcaption className="text-sm mt-3 text-[var(--text-tertiary)] italic">
                              {block.data.caption}
                            </figcaption>
                          )}
                        </figure>
                      );
                    default:
                      return null;
                  }
                })}
              </div>
            </article>

            {/* Related Topics Footer */}
            <footer
              className="mt-16 pt-8 border-t border-[var(--surface-border)]"
            >
              <h3 className="text-sm font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-4">
                Related Topics
              </h3>
              <div className="flex flex-wrap gap-2">
                {blog.tag.map((tag, index) => (
                  <Link key={`footer-${index}`} to={`/tag/${tag}`}>
                    <span className="px-4 py-2 text-sm font-medium rounded-full border border-[var(--surface-border)] text-[var(--text-secondary)] hover:bg-[var(--brand-light)] hover:text-[var(--brand)] hover:border-[var(--brand)]/20 transition-all cursor-pointer">
                      #{tag}
                    </span>
                  </Link>
                ))}
              </div>
            </footer>

            {/* Comment Overlay */}
            {isOpen && (
              <div
                onClick={() => dispatch(setIsOpen(false))}
                className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 cursor-pointer"
                style={{ width: "calc(100% - 400px)" }}
              />
            )}

            {isOpen && <Comment />}
          </div>
        </div>
      )}
    </div>
  );
};

export default BlogPage;
