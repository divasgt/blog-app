import { useState, useEffect, useRef } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/shadcn-components/ui/button";
import { useDispatch, useSelector } from "react-redux";
import EditorJS from "@editorjs/editorjs";
import Header from "@editorjs/header";
import EditorjsList from "@editorjs/list";
import CodeTool from "@editorjs/code";
import Marker from "@editorjs/marker";
import Embed from "@editorjs/embed";
import ImageTool from "@editorjs/image";
import { updateUser } from "../utils/userSlice";

const AddBlog = () => {
  const [blogData, setBlogData] = useState({
    title: "",
    description: "",
    image: null,
    content: "",
    draft: false,
    tag: [],
  });
  const [isButtonDisabled, setIsButtonDisabled] = useState(true);
  const [loading, setLoading] = useState(false);

  const { id } = useParams();
  const editorjsRef = useRef(null);
  const { token } = useSelector((slice) => slice.user);
  const { title, description, image, content, draft, tag } = useSelector(
    (slice) => slice.selectedBlog
  );

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const controllerRef = useRef(null);

  // Loading configuration based on operation type
  const getLoadingConfig = () => {
    if (id) {
      return {
        title: "Updating Blog...",
        description: "Please wait while we update your blog post.",
      };
    } else {
      return {
        title: blogData.draft ? "Saving as Draft..." : "Publishing Blog...",
        description: blogData.draft
          ? "Please wait while we save your blog as draft."
          : "Please wait while we publish your blog post.",
      };
    }
  };

  const handleBlogData = (e) => {
    if (blogData.title) {
      // enable button
      setIsButtonDisabled(false);
    }

    const { name, value, files } = e.target;
    if (name === "image") {
      setBlogData((prevData) => ({
        ...prevData,
        [name]: files[0],
      }));
    } else if (name === "tag") {
      setBlogData((prev) => ({ ...prev, tag: [...prev.tag, value] }));
    } else if (name === "draft") {
      setBlogData((prevData) => ({
        ...prevData,
        [name]: value === "true",
      }));
    } else {
      setBlogData((prevData) => ({
        ...prevData,
        [name]: value,
      }));
    }
  };

  useEffect(() => {
    if (id) {
      setBlogData({
        title,
        description,
        image,
        content,
        draft,
        tag: tag || [],
      });
    } else {
      setBlogData({
        title: "",
        description: "",
        image: null,
        content: "",
        draft: false,
        tag: [],
      });
    }
  }, [id, title, description, image, content, draft, tag]);

  // Cleanup function for abort controller
  useEffect(() => {
    return () => {
      if (controllerRef.current) {
        controllerRef.current.abort();
      }
    };
  }, []);

  useEffect(() => {
    if (editorjsRef.current === null) {
      initializeEditorjs();
    }
  }, []);

  function handleTagKeyDown(e) {
    if (e.code === "Space" || e.code === "Comma") {
      e.preventDefault();
      return;
    }

    // Multiple ways to detect Enter for mobile compatibility
    if (
      e.code === "Enter" ||
      e.key === "Enter" ||
      e.keyCode === 13 ||
      e.which === 13
    ) {
      e.preventDefault();
      addTag(e.target.value, e.target);
      return;
    }
  }

  // Add blur event for mobile devices (when user taps outside)
  function handleTagBlur(e) {
    const value = e.target.value.trim();
    if (value) {
      addTag(value, e.target);
    }
  }

  // Separate function to add tag (DRY principle)
  function addTag(tagValue, inputElement) {
    const newTag = tagValue.trim();

    if (!newTag) return;

    // Enable button
    setIsButtonDisabled(false);

    if (blogData.tag.length >= 10) {
      return toast.error("You've reached the maximum of 10 tags.");
    }

    if (blogData.tag.includes(newTag)) {
      return toast.error("This tag is already added. Try a different one.");
    }

    setBlogData((prev) => ({
      ...prev,
      tag: [...prev.tag, newTag],
    }));

    inputElement.value = "";
  }

  // Add click handler for manual tag addition (mobile fallback button)
  function handleAddTagClick() {
    const tagInput = document.querySelector('input[name="tag"]');
    if (tagInput && tagInput.value.trim()) {
      addTag(tagInput.value, tagInput);
    }
  }

  // form submit pr db call karwao -> create blog
  async function handlePostBlog(e) {
    e.preventDefault();
    // disable button
    setIsButtonDisabled(true);

    // loader start
    setLoading(true);

    let formData = new FormData();

    for (let [key, value] of Object.entries(blogData)) {
      if (key === "image") {
        formData.append(key, value);
      } else if (key === "content" || key === "tag" || key === "draft") {
        formData.append(key, JSON.stringify(value));
      } else {
        formData.append(key, value); // Strings like title & description
      }
    }

    blogData.content.blocks.forEach((block) => {
      if (block.type === "image") {
        formData.append("images", block.data.file.image);
      }
    });

    try {
      controllerRef.current = new AbortController();

      const res = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/blogs`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
          signal: controllerRef.current.signal,
        }
      );

      // redirect to home page
      if (res.status == 201) {
        toast.success(res.data.message);

        // Delay for smooth UX, then navigate
        setTimeout(() => {
          navigate("/");
        }, 1000);
      }
    } catch (err) {
      if (err.name === "CanceledError") {
        toast.error("Upload request cancelled");
      } else {
        toast.error(err.response?.data?.message || "Error creating blog");
      }
    } finally {
      // loader stop
      setLoading(false);
    }
  }

  // handle edit blog
  async function handleEditBlog(e) {
    // enable button
    setIsButtonDisabled(true);

    e.preventDefault();

    // loader start
    setLoading(true);

    let formData = new FormData();
    for (let [key, value] of Object.entries(blogData)) {
      if (key === "image") {
        formData.append(key, value);
      } else if (key === "content" || key === "tag" || key === "draft") {
        formData.append(key, JSON.stringify(value));
      } else {
        formData.append(key, value); // Strings like title & description
      }
    }

    // case-1 (if se handle hoga)
    // content edit, new image add

    // case-2 (else se handle hoga)
    // existing image (shown from DB) delete
    let existingImages = [];

    blogData.content.blocks.forEach((block) => {
      if (block.type === "image") {
        if (block.data.file.image) {
          formData.append("images", block.data.file.image);
        } else {
          existingImages.push({
            url: block.data.file.url,
            imageId: block.data.file.imageId,
          });
        }
      }
    });

    formData.append("existingImages", JSON.stringify(existingImages));

    try {
      controllerRef.current = new AbortController();

      const res = await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/blogs/${id}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
          signal: controllerRef.current.signal,
        }
      );

      //  redirect to home page
      if (res.status == 200) {
        toast.success(res.data.message);
        // update user
        dispatch(updateUser(res.data.user));

        // Delay for smooth UX, then navigate
        setTimeout(() => {
          navigate("/");
        }, 1000);
      }
    } catch (err) {
      if (err.name === "CanceledError") {
        toast.error("Update request cancelled");
      } else {
        toast.error(err.response?.data?.message || "Error updating blog");
      }
    } finally {
      // loader stop
      setLoading(false);
    }
  }

  function handleTagRemove(index) {
    // enable update button
    setIsButtonDisabled(false);

    const updatedTag = blogData.tag.filter((_, tagIndex) => index !== tagIndex);

    // set tag to blog data
    setBlogData((prev) => ({ ...prev, tag: updatedTag }));
  }

  const handleCancel = () => {
    if (controllerRef.current) {
      controllerRef.current.abort();
      controllerRef.current = null; // cleanup
    }
    navigate(-1);
  };

  const initializeEditorjs = () => {
    editorjsRef.current = new EditorJS({
      holder: editorjsRef.current,
      placeholder: "Write your blog content here...",
      data: id ? content : undefined,
      tools: {
        header: {
          class: Header,
          inlineToolbar: true,
          config: {
            placeholder: "Enter header",
            levels: [2, 3, 4],
            defaultLevel: 3,
          },
        },
        list: {
          class: EditorjsList,
          inlineToolbar: true,
        },
        image: {
          class: ImageTool,
          config: {
            captionPlaceholder: "Caption",
            uploader: {
              uploadByFile: async (image) => {
                return {
                  success: 1,
                  file: {
                    url: URL.createObjectURL(image),
                    image,
                  },
                };
              },
            },
          },
        },
        embed: {
          class: Embed,
          config: {
            services: {
              youtube: true,
              coub: true,
            },
          },
        },
        Marker: {
          class: Marker,
        },

        code: CodeTool,
      },
      onChange: async () => {
        const data = await editorjsRef.current.save();
        // set content in blog data
        (setBlogData((blogData) => ({
          ...blogData,
          content: data,
        })),
          setIsButtonDisabled(false));
      },
    });
  };

  const loadingConfig = getLoadingConfig();

  return (
    <>
      {/* Loading overlay */}
      {loading && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center">
          <div
            className="p-8 rounded-2xl shadow-2xl max-w-sm w-full mx-4 text-center"
            style={{ background: "var(--card)" }}
          >
            <div
              className="w-14 h-14 rounded-full border-4 border-t-transparent animate-spin mx-auto mb-5"
              style={{ borderColor: "var(--brand) transparent var(--brand) var(--brand)" }}
            />
            <h3 className="text-lg font-semibold text-[var(--text-primary)] mb-1">
              {loadingConfig.title}
            </h3>
            <p className="text-sm text-[var(--text-secondary)]">
              {loadingConfig.description}
            </p>
          </div>
        </div>
      )}

      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12" style={{ minHeight: "100vh" }}>
        {/* Page Header */}
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-[var(--text-primary)] leading-tight">
            {id ? "Refine Your Words" : "Craft Your Story"}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-tertiary)]">
            {id ? "Update your existing article below." : "Share your thoughts with the world."}
          </p>
        </div>

        <form className="space-y-8" onSubmit={id ? handleEditBlog : handlePostBlog}>
          {/* Title */}
          <div
            className="border-b-2 border-[var(--surface-border)] focus-within:border-[var(--brand)] transition-colors pb-2"
          >
            <input
              id="title"
              type="text"
              name="title"
              value={blogData.title}
              onChange={handleBlogData}
              className="w-full text-3xl sm:text-4xl py-2 bg-transparent focus:outline-none text-[var(--text-primary)] placeholder-[var(--text-tertiary)] font-bold"
              placeholder="Your blog title..."
              disabled={loading}
            />
          </div>

          {/* Description */}
          <div>
            <textarea
              id="description"
              name="description"
              value={blogData.description}
              onChange={handleBlogData}
              className="w-full text-base bg-transparent focus:outline-none text-[var(--text-secondary)] placeholder-[var(--text-tertiary)] resize-none"
              rows="3"
              placeholder="Write a compelling short description..."
              disabled={loading}
            />
          </div>

          {/* Cover Image Upload */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-3">
              Cover Image
            </label>
            <div
              className="relative overflow-hidden rounded-2xl border-2 border-dashed border-[var(--surface-border)] hover:border-[var(--brand)]/50 transition-colors"
              style={{ background: "var(--surface-raised)" }}
            >
              <label
                htmlFor="image"
                className={`block ${loading ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
              >
                {blogData.image ? (
                  <img
                    alt="Cover Preview"
                    className="max-w-full h-auto mx-auto rounded-xl"
                    src={
                      typeof blogData.image === "string"
                        ? blogData.image
                        : URL.createObjectURL(blogData.image)
                    }
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-48 gap-3">
                    <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: "var(--brand-light)" }}>
                      <i className="fi fi-rr-picture text-xl" style={{ color: "var(--brand)" }} />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-medium text-[var(--text-secondary)]">
                        Click to upload cover image
                      </p>
                      <p className="text-xs text-[var(--text-tertiary)] mt-0.5">PNG, JPG up to 5MB</p>
                    </div>
                  </div>
                )}
              </label>
              <input
                id="image"
                accept=".png, .jpg, .jpeg"
                type="file"
                name="image"
                onChange={handleBlogData}
                className="hidden"
                disabled={loading}
              />
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider">
              Tags
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                name="tag"
                inputMode="text"
                enterKeyHint="done"
                className="flex-1 border border-[var(--surface-border)] focus:border-[var(--brand)]/60 focus:ring-2 focus:ring-[var(--brand)]/20 focus:outline-none rounded-xl px-4 py-2.5 text-sm bg-[var(--surface-raised)] text-[var(--text-primary)] placeholder-[var(--text-tertiary)] transition-all"
                onKeyDown={handleTagKeyDown}
                onBlur={handleTagBlur}
                placeholder="Add a tag and press Enter"
                disabled={loading}
              />
              <button
                type="button"
                onClick={handleAddTagClick}
                disabled={loading}
                className={`sm:hidden px-4 py-2.5 text-sm rounded-xl font-medium transition-all ${
                  loading ? "opacity-50 cursor-not-allowed bg-[var(--surface-raised)] text-[var(--text-tertiary)]" : "btn-brand cursor-pointer"
                }`}
              >
                Add
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {blogData?.tag?.map((tag, index) => (
                <div key={index} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-[var(--brand-light)] text-[var(--brand)] border border-[var(--brand)]/20">
                  <span>#{tag}</span>
                  <button
                    type="button"
                    onClick={() => !loading && handleTagRemove(index)}
                    className={`flex items-center ${loading ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:text-red-500 transition-colors"}`}
                  >
                    <i className="fi fi-sr-cross-circle text-xs" />
                  </button>
                </div>
              ))}
            </div>

            <p className="text-[10px] text-[var(--text-tertiary)]">
              Up to {10 - blogData.tag.length} more tag{10 - blogData.tag.length !== 1 ? "s" : ""} remaining
            </p>
          </div>

          {/* Draft Selector */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-2">
              Visibility
            </label>
            <select
              name="draft"
              value={blogData.draft}
              onChange={handleBlogData}
              className="w-full border border-[var(--surface-border)] focus:border-[var(--brand)]/60 focus:ring-2 focus:ring-[var(--brand)]/20 focus:outline-none rounded-xl px-4 py-2.5 bg-[var(--surface-raised)] text-[var(--text-primary)] text-sm transition-all"
              disabled={loading}
            >
              <option value={false}>🌐 Public (Publish Now)</option>
              <option value={true}>📝 Private (Save as Draft)</option>
            </select>
          </div>

          {/* EditorJS */}
          <div>
            <label className="block text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider mb-3">
              Content
            </label>
            <div className={loading ? "pointer-events-none opacity-50" : ""}>
              <div
                id="editorjs"
                className="border border-[var(--surface-border)] rounded-2xl px-4 py-6 min-h-[320px] transition-all"
                style={{ background: "var(--card)" }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-2 flex flex-col sm:flex-row sm:justify-end items-center gap-3">
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3 rounded-xl text-sm font-semibold border-2 border-red-400/50 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all cursor-pointer disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isButtonDisabled || loading}
              className={`w-full sm:w-auto px-8 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                isButtonDisabled || loading
                  ? "bg-[var(--surface-raised)] text-[var(--text-tertiary)] cursor-not-allowed border border-[var(--surface-border)]"
                  : "btn-brand cursor-pointer"
              }`}
            >
              {loading && (
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              )}
              {loading
                ? "Please wait..."
                : blogData.draft
                  ? "💾 Save as Draft"
                  : id
                    ? "✅ Update Blog"
                    : "🚀 Publish Blog"}
            </button>
          </div>
        </form>
      </div>
    </>
  );
};

export default AddBlog;
