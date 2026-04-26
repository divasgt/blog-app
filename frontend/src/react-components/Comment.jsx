import { Button } from "@/shadcn-components/ui/button";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { setIsOpen } from "../utils/commentSlice";
import {
  addNewComment,
  deleteCommentAndReply,
  setCommentLike,
  setReplies,
  setUpdatedComments,
} from "../utils/selectedBlogSlice";
import { useState } from "react";
import axios from "axios";
import { formatDate } from "../utils/formatDate";

const Comment = () => {
  const [comment, setComment] = useState("");

  // For toggling reply box per comment
  const [activeReply, setActiveReply] = useState(null);

  // states for 3 dots popoup
  const [currentPopup, setCurrentPopup] = useState(null);

  // states for edit comment div show
  const [currentEditComment, setCurrentEditComment] = useState(null);

  const dispatch = useDispatch();
  const { token, id: userId } = useSelector((state) => state.user);
  const {
    _id: id,
    comments,
    creator: { _id: creatorId },
  } = useSelector((state) => state.selectedBlog);

  async function handleComment() {
    try {
      if (!token) return toast.error("You need to sign in first to add a comment!");
      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/blogs/comment/${id}`,
        { comment },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      dispatch(addNewComment(res.data.newComment));
      toast.success(res.data.message);
      setComment("");
    } catch (err) {
      toast.error(err.response.data.message);
    }
  }

  return (
    <div
      className="fixed top-0 right-0 h-screen w-full sm:w-[400px] z-50 flex flex-col"
      style={{
        background: "var(--card)",
        borderLeft: "1px solid var(--surface-border)",
        boxShadow: "var(--shadow-xl)",
      }}
    >
      {/* Header */}
      <div
        className="flex items-center justify-between px-6 py-4 border-b"
        style={{ borderColor: "var(--surface-border)" }}
      >
        <div>
          <h2 className="text-base font-semibold text-[var(--text-primary)]">
            Responses
          </h2>
          <p className="text-xs text-[var(--text-tertiary)]">{comments.length} comments</p>
        </div>
        <button
          onClick={() => dispatch(setIsOpen(false))}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-raised)] transition-all cursor-pointer"
        >
          <i className="fi fi-br-cross text-sm" />
        </button>
      </div>

      {/* Comment Input */}
      <div className="px-6 py-4 border-b" style={{ borderColor: "var(--surface-border)" }}>
        <textarea
          rows={3}
          placeholder="What are your thoughts?"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className="w-full bg-[var(--surface-raised)] border border-[var(--surface-border)] focus:border-[var(--brand)]/60 focus:ring-2 focus:ring-[var(--brand)]/20 p-3.5 rounded-xl text-sm text-[var(--text-primary)] placeholder-[var(--text-tertiary)] focus:outline-none resize-none transition-all"
        />
        <button
          onClick={handleComment}
          disabled={!comment.trim()}
          className="mt-2.5 w-full btn-brand py-2.5 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          style={{ background: comment.trim() ? undefined : "var(--surface-raised)", color: comment.trim() ? undefined : "var(--text-tertiary)", boxShadow: comment.trim() ? undefined : "none" }}
        >
          Post Response
        </button>
      </div>

      {/* Comments List */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <DisplayComments
          comments={comments}
          token={token}
          blogId={id}
          userId={userId}
          activeReply={activeReply}
          setActiveReply={setActiveReply}
          currentPopup={currentPopup}
          setCurrentPopup={setCurrentPopup}
          currentEditComment={currentEditComment}
          setCurrentEditComment={setCurrentEditComment}
          creatorId={creatorId}
        />
      </div>
    </div>
  );
};

// display comments
const DisplayComments = ({
  comments,
  token,
  blogId,
  userId,
  activeReply,
  setActiveReply,
  currentPopup,
  setCurrentPopup,
  currentEditComment,
  setCurrentEditComment,
  creatorId,
}) => {
  const [reply, setReply] = useState("");

  // edit comment
  const [updatedCommentContent, setUpdatedCommentContent] = useState("");
  const dispatch = useDispatch();

  // Toggle reply box for a specific comment
  function handleActiveReply(id) {
    setActiveReply((prev) => (prev === id ? null : id));
  }

  // Handle comment like
  async function handleCommentLike(commentId) {
    try {
      await axios.patch(
        `${import.meta.env.VITE_BACKEND_URL}/blogs/like-comment/${commentId}`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      dispatch(setCommentLike({ commentId, userId }));
    } catch (err) {
      toast.error(err?.response?.data?.message);
    }
  }

  // Handle comment like
  async function handleCommentUpdate(commentId) {
    try {
      const res = await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/blogs/edit-comment/${commentId}`,
        { updatedCommentContent },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message);
      dispatch(setUpdatedComments(res.data.updatedComment));
    } catch (err) {
      toast.error(err.response.data.message);
    } finally {
      // khaali kardo textarea ko
      setUpdatedCommentContent("");
      // comment ko phir se dikha do
      setCurrentEditComment(null);
    }
  }

  // handle comment delete
  async function handleCommentDelete(commentId) {
    try {
      const res = await axios.delete(
        `${import.meta.env.VITE_BACKEND_URL}/blogs/comment/${commentId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(res.data.message);
      dispatch(deleteCommentAndReply(commentId));
    } catch (err) {
      toast.error(err.response.data.message);
    }
  }

  async function handleReply(parentCommentId) {
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/comment/${parentCommentId}/${blogId}`,
        { reply },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReply(null);
      setActiveReply(null);

      // dispatch action
      dispatch(setReplies(res.data.newReply));
    } catch (err) {
      toast.error(err.response.data.message);
    }
  }

  return (
    <>
      {comments.map((comment) => (
        <div key={comment._id} className="py-4 border-b border-[var(--surface-border)] last:border-b-0">
          {currentEditComment === comment._id ? (
            <div className="space-y-2">
              <textarea
                rows={3}
                value={updatedCommentContent}
                onChange={(e) => setUpdatedCommentContent(e.target.value)}
                placeholder="Edit your response..."
                className="w-full border border-[var(--surface-border)] focus:border-[var(--brand)]/60 focus:ring-2 focus:ring-[var(--brand)]/20 px-3.5 py-2.5 rounded-xl text-sm text-[var(--text-primary)] bg-[var(--surface-raised)] focus:outline-none resize-none"
              />
              <div className="flex justify-end gap-2">
                {/* Cancel Button */}
                <button
                  onClick={() => { setCurrentEditComment(null); setUpdatedCommentContent(""); }}
                  className="px-4 py-1.5 text-xs font-medium text-[var(--text-secondary)] bg-[var(--surface-raised)] rounded-lg hover:bg-[var(--surface-border)] transition-all cursor-pointer"
                >
                  Cancel
                </button>

                {/* Update Button */}
                <button
                  onClick={() => handleCommentUpdate(comment._id)}
                  className="px-4 py-1.5 text-xs font-medium btn-brand rounded-lg cursor-pointer"
                >
                  Update
                </button>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 relative group">
              {/* Avatar */}
              <img
                src={
                  comment?.user?.profilePic
                    ? comment?.user?.profilePic
                    : `https://api.dicebear.com/9.x/initials/svg?seed=${comment?.user?.name}`
                }
                alt="avatar"
                className="w-8 h-8 rounded-full object-cover ring-1 ring-[var(--surface-border)] flex-shrink-0"
              />

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">{comment.user.name}</p>
                  <p className="text-xs text-[var(--text-tertiary)]">{formatDate(comment.createdAt)}</p>
                </div>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{comment.comment}</p>

                {/* Actions */}
                <div className="flex items-center gap-4 mt-2.5 text-xs">
                  <button
                    onClick={() => handleCommentLike(comment._id)}
                    className={`flex items-center gap-1 font-medium transition-colors cursor-pointer ${
                      comment.likedBy.includes(userId)
                        ? "text-[var(--brand)]"
                        : "text-[var(--text-tertiary)] hover:text-[var(--brand)]"
                    }`}
                  >
                    <i className={`fi ${comment.likedBy.includes(userId) ? "fi-sr-thumbs-up" : "fi-rr-social-network"} text-sm`} />
                    <span>{comment.likedBy.length}</span>
                  </button>

                  <button
                    onClick={() => handleActiveReply(comment._id)}
                    className="flex items-center gap-1 text-[var(--text-tertiary)] hover:text-[var(--brand)] font-medium transition-colors cursor-pointer"
                  >
                    <i className="fi fi-sr-comments text-sm" />
                    <span>{comment.replies.length} replies</span>
                  </button>
                </div>

                {/* Reply Input */}
                {activeReply === comment._id && (
                  <div className="mt-3 space-y-2">
                    <input
                      type="text"
                      value={reply}
                      placeholder="Write a reply..."
                      onChange={(e) => setReply(e.target.value)}
                      className="w-full border border-[var(--surface-border)] focus:border-[var(--brand)]/60 focus:ring-2 focus:ring-[var(--brand)]/20 px-3.5 py-2.5 rounded-xl text-sm text-[var(--text-primary)] bg-[var(--surface-raised)] focus:outline-none"
                    />
                    <button
                      onClick={() => handleReply(comment._id)}
                      className="px-4 py-1.5 text-xs font-semibold btn-brand rounded-lg cursor-pointer"
                    >
                      Reply
                    </button>
                  </div>
                )}

                {/* Nested Replies */}
                {comment.replies.length > 0 && (
                  <div className="pl-4 mt-3 border-l-2 border-[var(--surface-border)]">
                    <DisplayComments
                      comments={comment.replies}
                      userId={userId}
                      blogId={blogId}
                      token={token}
                      activeReply={activeReply}
                      setActiveReply={setActiveReply}
                      currentPopup={currentPopup}
                      setCurrentPopup={setCurrentPopup}
                      currentEditComment={currentEditComment}
                      setCurrentEditComment={setCurrentEditComment}
                      creatorId={creatorId}
                    />
                  </div>
                )}
              </div>

              {/* 3-dot menu */}
              {(userId === comment.user._id || userId === creatorId) && (
                <div className="absolute top-0 right-0">
                  <div className="relative">
                    <button
                      className="w-7 h-7 flex items-center justify-center rounded-lg text-[var(--text-tertiary)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-raised)] opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                      onClick={() =>
                        setCurrentPopup((prev) => (prev === comment._id ? null : comment._id))
                      }
                    >
                      <i className="fi fi-sr-menu-dots text-sm" />
                    </button>

                    {currentPopup === comment._id && (
                      <div
                        className="absolute right-0 mt-1 w-44 rounded-xl overflow-hidden z-10 border border-[var(--surface-border)]"
                        style={{ background: "var(--card)", boxShadow: "var(--shadow-lg)" }}
                      >
                        {comment.user._id === userId && (
                          <button
                            onClick={() => {
                              setUpdatedCommentContent(comment.comment);
                              setCurrentEditComment(comment._id);
                              setCurrentPopup(null);
                            }}
                            className="w-full px-4 py-2.5 text-sm text-left text-[var(--text-secondary)] hover:bg-[var(--surface-raised)] hover:text-[var(--text-primary)] transition-all cursor-pointer"
                          >
                            Edit Response
                          </button>
                        )}
                        <button
                          onClick={() => handleCommentDelete(comment._id)}
                          className="w-full px-4 py-2.5 text-sm text-left text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 hover:text-red-600 transition-all cursor-pointer"
                        >
                          Delete Response
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </>
  );
};

export default Comment;
