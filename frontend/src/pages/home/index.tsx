import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import type { RootState } from "@/stores/store";
import { Search, Sparkles, FileText, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: FileText,
    title: "Upload Your CV",
    description:
      "Upload your CV and let JobSparks automatically extract your skills, tools, and keywords to power intelligent job matching.",
  },
  {
    icon: Search,
    title: "Smart Job Search",
    description:
      "We search LinkedIn using your top CV keywords to surface the most relevant job openings — ranked by how well they match your profile.",
  },
  {
    icon: Sparkles,
    title: "Visa Sponsor Filter",
    description:
      "Instantly flag jobs from IND (NL) recognised sponsors so you can focus on opportunities that match your visa needs.",
  },
  {
    icon: Users,
    title: "Save Jobs",
    description:
      "Bookmark jobs you're interested in so you can revisit and compare them later.",
  },
];

export default function Home() {
  const user = useSelector((state: RootState) => state.auth.user);

  return (
    <div className="flex flex-col gap-20 py-10">
      {/* Hero */}
      <section className="text-center max-w-3xl mx-auto px-4">
        <div className="inline-flex items-center gap-2 text-sm font-medium px-3 py-1 rounded-full border border-indigo-500/30 bg-indigo-500/10 text-indigo-400 mb-6">
          <Sparkles className="w-3.5 h-3.5" />
          CV-powered LinkedIn job search
        </div>
        <h1 className="text-5xl font-bold leading-tight mb-6">
          Find jobs that{" "}
          <span className="bg-gradient-to-r from-indigo-500 via-violet-500 to-blue-500 bg-clip-text text-transparent">
            match your skills
          </span>
        </h1>
        <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
          JobSparks reads your CV, extracts your keywords, and searches LinkedIn
          to surface the best-matched opportunities — scored and filtered just for
          you.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          {user ? (
            <Link to="/profile">
              <Button
                size="lg"
                className="text-white!"
                style={{
                  background:
                    "linear-gradient(120deg, #646cff, #7f84ff 50%, #4f46e5)",
                }}
              >
                Go to My Profile
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/register">
                <Button
                  size="lg"
                  className="text-white!"
                  style={{
                    background:
                      "linear-gradient(120deg, #646cff, #7f84ff 50%, #4f46e5)",
                  }}
                >
                  Get Started
                </Button>
              </Link>
              <Link to="/login">
                <Button size="lg" variant="outline">
                  Sign In
                </Button>
              </Link>
            </>
          )}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-5xl mx-auto px-4 w-full">
        <h2 className="text-2xl font-semibold text-center mb-10">
          How it works
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-xl border border-border bg-card p-6 flex gap-4"
            >
              <div className="mt-0.5 shrink-0 w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center">
                <Icon className="w-5 h-5 text-indigo-400" />
              </div>
              <div>
                <h3 className="font-semibold mb-1">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className="text-center max-w-xl mx-auto px-4">
          <div className="rounded-2xl border border-border bg-card p-10">
            <h2 className="text-2xl font-bold mb-3">Ready to spark your job search?</h2>
            <p className="text-muted-foreground mb-6">
              Create a free account, upload your CV, and start finding matched jobs on LinkedIn in minutes.
            </p>
            <Link to="/register">
              <Button
                size="lg"
                className="text-white!"
                style={{
                  background:
                    "linear-gradient(120deg, #646cff, #7f84ff 50%, #4f46e5)",
                }}
              >
                Create Account
              </Button>
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
