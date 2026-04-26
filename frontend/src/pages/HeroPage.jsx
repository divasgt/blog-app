import heroIllustration from "../assets/hero-illustration.png";

const HeroPage = ({ handleGetStarted }) => {
  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden relative" style={{ background: "var(--background)" }}>
      {/* Animated background blobs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="absolute -top-40 -right-40 w-[700px] h-[700px] rounded-full opacity-[0.07] dark:opacity-[0.06]"
          style={{ background: "radial-gradient(circle, #6366f1 0%, transparent 70%)" }}
        />
        <div
          className="absolute -bottom-60 -left-40 w-[600px] h-[600px] rounded-full opacity-[0.07] dark:opacity-[0.05]"
          style={{ background: "radial-gradient(circle, #8b5cf6 0%, transparent 70%)" }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full opacity-[0.04] dark:opacity-[0.03]"
          style={{ background: "radial-gradient(circle, #ec4899 0%, transparent 70%)" }}
        />
      </div>

      {/* Hero Section */}
      <div className="flex-1 flex flex-col-reverse lg:flex-row items-center justify-between px-6 sm:px-8 md:px-12 lg:px-24 py-16 sm:py-20 gap-10 lg:gap-16 max-w-7xl mx-auto w-full relative z-10">
        {/* Left Text */}
        <div className="w-full lg:max-w-2xl text-center lg:text-left space-y-6">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium border border-[var(--brand)]/20 bg-[var(--brand-light)] text-[var(--brand)]">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand)] animate-pulse" />
            Your personal blogging space
          </div>

          {/* Headline */}
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-tight text-[var(--text-primary)]">
            Share your story.{" "}
            <span className="gradient-text">Inspire</span>{" "}
            the world.
          </h1>

          {/* Description */}
          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-lg mx-auto lg:mx-0 leading-relaxed">
            WeBlog is your personal blogging space — share your thoughts,
            stories, and ideas with readers around the world. Discover trending
            blogs and connect with creators who inspire you.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start pt-2">
            <button
              onClick={handleGetStarted}
              className="btn-brand px-8 py-3.5 rounded-2xl text-base font-semibold cursor-pointer"
            >
              Get Started →
            </button>
            <button
              onClick={handleGetStarted}
              className="px-8 py-3.5 rounded-2xl text-base font-medium border border-[var(--surface-border)] text-[var(--text-secondary)] hover:border-[var(--brand)]/40 hover:text-[var(--brand)] transition-all cursor-pointer"
            >
              Explore Blogs
            </button>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-8 justify-center lg:justify-start pt-4">
            {[
              { value: "10K+", label: "Writers" },
              { value: "50K+", label: "Readers" },
              { value: "100K+", label: "Stories" },
            ].map((stat) => (
              <div key={stat.label} className="text-center lg:text-left">
                <div className="text-2xl font-bold text-[var(--text-primary)]">{stat.value}</div>
                <div className="text-sm text-[var(--text-tertiary)]">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Image */}
        <div className="w-full lg:w-1/2 flex justify-center lg:justify-end">
          <div className="relative">
            {/* Glow behind image */}
            <div
              className="absolute inset-0 scale-90 blur-3xl opacity-30"
              style={{ background: "radial-gradient(circle, #6366f1, #8b5cf6)" }}
            />
            <img
              src={heroIllustration}
              alt="WeBlog illustration"
              className="relative w-3/4 sm:w-2/3 lg:w-full max-w-lg h-auto object-contain animate-float"
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 border-t border-[var(--surface-border)] py-5 text-center text-sm text-[var(--text-tertiary)]">
        <p>© {new Date().getFullYear()} WeBlog — All rights reserved.</p>
      </footer>
    </div>
  );
};

export default HeroPage;
