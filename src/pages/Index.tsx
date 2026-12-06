import { Helmet } from "react-helmet-async";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RolePortals } from "@/components/home/RolePortals";
import { ScrollToTop } from "@/components/ScrollToTop";
import { attendanceSummary, createSeed, examAverage, SCHOOL_NAME } from "@/demo/data";
import {
  Users, BookOpen, UserCheck, BookMarked, Crown, UserPlus,
  ClipboardCheck, BarChart3, Bell, MessageSquare, Calendar,
  ArrowRight, ChevronDown,
} from "lucide-react";
import { FadeIn, FadeInView, StaggerContainer, StaggerItem } from "@/components/ui/motion-wrapper";
import { Button } from "@/components/ui/button";
import { useTranslation } from "react-i18next";
import heroImage from "@/assets/hero-classroom.jpg";

const roleConfigs = [
  { titleKey: "roles.student", descKey: "roleDescriptions.student", icon: Users, href: "/student/login", colorClass: "bg-role-student" },
  { titleKey: "roles.teacher", descKey: "roleDescriptions.teacher", icon: BookOpen, href: "/teacher/login", colorClass: "bg-role-teacher" },
  { titleKey: "roles.classTeacher", descKey: "roleDescriptions.classTeacher", icon: UserCheck, href: "/class-teacher/login", colorClass: "bg-role-class-teacher" },
  { titleKey: "roles.coordinator", descKey: "roleDescriptions.coordinator", icon: BookMarked, href: "/coordinator/login", colorClass: "bg-role-coordinator" },
  { titleKey: "roles.principal", descKey: "roleDescriptions.principal", icon: Crown, href: "/principal/login", colorClass: "bg-role-principal" },
  { titleKey: "roles.parent", descKey: "roleDescriptions.parent", icon: UserPlus, href: "/parent/login", colorClass: "bg-role-parent" },
];

const featureConfigs = [
  { icon: ClipboardCheck, titleKey: "features.dailyAttendance", descKey: "features.dailyAttendanceDesc" },
  { icon: BookOpen, titleKey: "features.homework", descKey: "features.homeworkDesc" },
  { icon: BarChart3, titleKey: "features.marksResults", descKey: "features.marksResultsDesc" },
  { icon: Bell, titleKey: "features.announcements", descKey: "features.announcementsDesc" },
  { icon: MessageSquare, titleKey: "features.communication", descKey: "features.communicationDesc" },
  { icon: Calendar, titleKey: "features.calendar", descKey: "features.calendarDesc" },
];

const seed = createSeed();
const sampleTiles = [
  { value: String(seed.students.length), label: "sample students in one class" },
  { value: `${attendanceSummary(seed).rate}%`, label: "class attendance over 10 school days" },
  { value: String(seed.homework.length), label: "homework tasks set" },
  { value: `${examAverage(seed)}%`, label: "average across three sample exams" },
];

const FAQ_COUNT = 12;

const Index = () => {
  const { t } = useTranslation();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showAllFaqs, setShowAllFaqs] = useState(false);

  const faqs = Array.from({ length: FAQ_COUNT }, (_, i) => ({
    q: t(`landing.faq${i + 1}q`),
    a: t(`landing.faq${i + 1}a`),
  }));

  return (
    <div className="min-h-screen flex flex-col homepage-narrow">
      <Helmet>
        <title>School Smart Pakistan — Complete School Management System</title>
        <meta name="description" content="School Smart Pakistan is a complete school management system for Pakistani schools. Manage students, teachers, attendance, homework, exams, and more with role-based dashboards for principals, teachers, students, and parents." />
        <meta name="keywords" content="school management system, Pakistan, school software, attendance management, homework tracking, student portal, teacher dashboard, parent portal, school ERP" />
        <meta property="og:title" content="School Smart Pakistan — Complete School Management System" />
        <meta property="og:description" content="A modern, comprehensive school management platform designed for Pakistani schools. Role-based dashboards, real-time chat, attendance tracking, and more." />
        <meta property="og:type" content="website" />
        <meta property="og:image" content="/og-image.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="School Smart Pakistan" />
        <meta name="twitter:description" content="Complete School Management System for Pakistani Schools" />
        <link rel="canonical" href="https://school-smart-pakistan.vercel.app/" />
      </Helmet>
      <Header />

      <main id="main-content">
      {/* Hero: dark full-bleed band, oversized type, curved bottom edge (Jaguar, ERA) */}
      <section className="relative z-40 overflow-hidden rounded-b-[2.5rem] bg-slate-950 pb-20 pt-10 text-white lg:rounded-b-[5rem] lg:pb-28 lg:pt-16">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-sky-500/25 blur-3xl" aria-hidden="true" />
        <div className="container relative z-10 mx-auto px-4">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <FadeIn delay={0.05} className="lg:col-span-7">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/30 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-sky-200">
                <span className="h-2 w-2 rounded-full bg-amber-300" />
                {t("landing.welcomeBadge")}
              </p>
              <h1 className="mb-6 text-5xl font-extrabold leading-[0.98] tracking-tight sm:text-6xl lg:text-7xl xl:text-8xl">
                Attendance, homework and marks <span className="text-amber-300">in one place</span>
              </h1>
              <p className="mb-8 max-w-xl text-lg leading-relaxed text-slate-200">
                {t("landing.heroSubtitle")}
              </p>
              <div className="flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-14 bg-amber-300 px-8 text-base font-bold text-slate-950 hover:bg-amber-200">
                  <Link to="/demo">Try the demo <ArrowRight className="ml-2 h-4 w-4" /></Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-14 border-2 border-white bg-transparent px-8 text-base font-bold text-white hover:bg-white hover:text-slate-950">
                  <a href="#portals">Preview the four roles</a>
                </Button>
              </div>
              <p className="mt-4 text-sm text-slate-300">The demo uses sample data saved in this browser. No account needed.</p>
            </FadeIn>
            <FadeIn delay={0.25} className="lg:col-span-5">
              <div className="overflow-hidden rounded-3xl border border-white/20 shadow-2xl">
                <img
                  src={heroImage}
                  alt="Students in classroom"
                  className="h-auto w-full object-cover"
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                />
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Sample numbers: one strong colour block, honestly labelled (Jaguar, ERA big number tiles) */}
      <section aria-labelledby="sample-numbers" className="relative z-30 -mt-10 rounded-b-[2.5rem] bg-amber-300 pb-20 pt-24 text-slate-950 lg:rounded-b-[5rem]">
        <div className="container mx-auto px-4">
          <FadeInView>
            <h2 id="sample-numbers" className="mb-2 text-sm font-extrabold uppercase tracking-widest">Sample numbers from the demo</h2>
            <p className="mb-8 max-w-2xl text-base font-medium">
              These come from {SCHOOL_NAME}, not from real schools. They show the kind of summary each role sees.
            </p>
          </FadeInView>
          <StaggerContainer className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {sampleTiles.map((tile) => (
              <StaggerItem key={tile.label}>
                <div className="h-full rounded-3xl bg-slate-950 p-5 text-white shadow-xl sm:p-7">
                  <div className="text-5xl font-extrabold leading-none tracking-tight text-amber-300 sm:text-6xl lg:text-7xl">{tile.value}</div>
                  <div className="mt-3 text-sm font-semibold text-slate-100 sm:text-base">{tile.label}</div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
          <p className="mt-5 text-sm font-semibold">Sample data. Not a claim about any real school.</p>
        </div>
      </section>

      {/* Role portals: strong colour block, cards open a side panel preview (Primland) */}
      <section id="portals" className="relative z-20 -mt-10 scroll-mt-16 rounded-b-[2.5rem] bg-sky-900 pb-20 pt-24 text-white lg:rounded-b-[5rem]">
        <div className="container mx-auto px-4">
          <FadeInView>
            <div className="mb-10 max-w-3xl">
              <h2 className="mb-3 text-4xl font-extrabold leading-tight tracking-tight lg:text-6xl">One portal, four views</h2>
              <p className="text-lg text-sky-100">
                Pick a role to preview its dashboard, then open the live demo for that role. No account needed.
              </p>
            </div>
          </FadeInView>
          <RolePortals />
          <div className="mt-10 border-t border-white/25 pt-6">
            <p className="mb-3 text-sm font-semibold text-sky-100">Already have an account? Sign in as:</p>
            <ul className="flex flex-wrap gap-2">
              {roleConfigs.map((role) => (
                <li key={role.titleKey}>
                  <Link to={role.href} className="inline-block rounded-full border border-white/60 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300">
                    {t(role.titleKey)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 -mt-10 scroll-mt-16 bg-card pb-20 pt-32">
        <div className="container mx-auto px-4">
          <FadeInView>
            <div className="text-center mb-14 max-w-2xl mx-auto">
              <span className="inline-block px-3 py-1 bg-primary/10 dark:bg-primary/15 text-primary rounded-full text-xs font-medium mb-3 border border-transparent dark:border-primary/20">{t("landing.portalFeatures")}</span>
              <h2 className="text-3xl lg:text-5xl font-extrabold text-foreground mb-3 tracking-tight">
                {t("landing.whatYouCanDo")}
              </h2>
              <p className="text-muted-foreground text-base">
                {t("landing.portalFeaturesDesc")}
              </p>
            </div>
          </FadeInView>

          <StaggerContainer className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {featureConfigs.map((feature) => (
              <StaggerItem key={feature.titleKey}>
                <div className="relative bg-card/80 dark:bg-card/70 backdrop-blur-xl rounded-xl p-6 border border-white/20 dark:border-white/[0.08] shadow-card hover:shadow-card-hover hover:-translate-y-2 transition-all duration-300 h-full group overflow-hidden dark:hover:border-primary/20 motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                  {/* Gradient border glow on hover */}
                  <div className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 bg-gradient-to-br from-primary/10 via-transparent to-accent/10 dark:from-primary/15 dark:to-accent/15" />
                  <div className="w-12 h-12 rounded-xl bg-primary/10 dark:bg-primary/15 flex items-center justify-center mb-4 group-hover:bg-primary/20 group-hover:scale-110 transition-all duration-300">
                    <feature.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold text-foreground mb-1.5">{t(feature.titleKey)}</h3>
                  <p className="text-sm text-foreground/80 leading-relaxed">{t(feature.descKey)}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 bg-card relative">
        <div className="container mx-auto px-4">
          <FadeInView>
            <div className="text-center mb-14 max-w-2xl mx-auto">
              <span className="inline-block px-3 py-1 bg-primary/10 dark:bg-primary/15 text-primary rounded-full text-xs font-medium mb-3 border border-transparent dark:border-primary/20">{t("landing.helpSupport")}</span>
              <h2 className="text-2xl lg:text-3xl font-extrabold text-foreground mb-3">
                {t("landing.faqTitle")}
              </h2>
              <p className="text-muted-foreground text-base">
                {t("landing.faqCommonIssues")}
              </p>
            </div>
          </FadeInView>

          <div className="max-w-3xl mx-auto space-y-3">
            {(showAllFaqs ? faqs : faqs.slice(0, 5)).map((faq, i) => (
              <FadeInView key={i} delay={i * 0.03}>
                <div className="bg-card/80 dark:bg-card/70 backdrop-blur-xl rounded-xl border border-white/20 dark:border-white/[0.08] overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 dark:hover:border-primary/15">
                  <button
                    className="w-full flex items-center justify-between p-5 text-left hover:bg-muted/50 transition-colors"
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  >
                    <span className="font-medium text-sm text-foreground pr-4">{faq.q}</span>
                    <ChevronDown className={`w-5 h-5 text-muted-foreground shrink-0 transition-transform duration-200 ${openFaq === i ? "rotate-180" : ""}`} />
                  </button>
                  {openFaq === i && (
                    <div className="px-5 pb-5 -mt-1">
                      <p className="text-muted-foreground text-xs leading-relaxed">{faq.a}</p>
                    </div>
                  )}
                </div>
              </FadeInView>
            ))}
          </div>

          {!showAllFaqs && faqs.length > 5 && (
            <FadeInView delay={0.2}>
              <div className="text-center mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowAllFaqs(true)}
                  className="gap-2"
                >
                  {t("landing.showMoreFaqs")}
                  <ChevronDown className="w-4 h-4" />
                </Button>
              </div>
            </FadeInView>
          )}

          <FadeInView delay={0.4}>
            <div className="text-center mt-10">
              <p className="text-muted-foreground text-sm">
                {t("landing.stillNeedHelp")}
              </p>
            </div>
          </FadeInView>
        </div>
      </section>

      </main>
      <Footer />
      <ScrollToTop />
    </div>
  );
};

export default Index;
