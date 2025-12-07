"use client"

import type React from "react"

import { useState, useEffect, useCallback } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import {
  Check,
  ChevronRight,
  Menu,
  X,
  Moon,
  Sun,
  ArrowRight,
  Star,
  Zap,
  Shield,
  Users,
  BarChart,
  Layers,
  FileText,
  BarChart3,
  Activity,
  Paperclip,
  Calendar,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { useTheme } from "next-themes"

export default function LandingPage() {
  const [isScrolled, setIsScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true)
      } else {
        setIsScrolled(false)
      }
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark")
  }

  // Smooth scroll function
  const handleSmoothScroll = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault()
      const href = e.currentTarget.getAttribute("href")

      if (href?.startsWith("#")) {
        const targetId = href.substring(1)
        const targetElement = document.getElementById(targetId)

        if (targetElement) {
          // Close mobile menu if open
          if (mobileMenuOpen) {
            setMobileMenuOpen(false)
          }

          // Smooth scroll to the target element
          targetElement.scrollIntoView({
            behavior: "smooth",
            block: "start",
          })

          // Update URL without page reload
          window.history.pushState({}, "", href)
        }
      }
    },
    [mobileMenuOpen],
  )

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  }

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  const features = [
    {
      title: "Project Management",
      description: "Create and manage projects with due dates, status tracking, and team collaboration.",
      icon: <FileText className="size-5" />,
    },
    {
      title: "Task Organization",
      description: "Break down projects into manageable tasks with priorities, assignments, and deadlines.",
      icon: <BarChart3 className="size-5" />,
    },
    {
      title: "Team Collaboration",
      description: "Invite team members, assign roles, and work together on projects effectively.",
      icon: <Users className="size-5" />,
    },
    {
      title: "Activity Tracking",
      description: "Monitor all actions with comprehensive activity logs and notifications.",
      icon: <Activity className="size-5" />,
    },
    {
      title: "File Management",
      description: "Upload and share files directly related to projects and tasks.",
      icon: <Paperclip className="size-5" />,
    },
    {
      title: "Calendar & Scheduling",
      description: "Plan meetings, set deadlines, and track important dates in one place.",
      icon: <Calendar className="size-5" />,
    },
  ]

  return (
    <div className="flex min-h-[100dvh] flex-col scroll-smooth">
      <header
        className={`sticky top-0 z-50 w-full backdrop-blur-lg transition-all duration-300 ${isScrolled ? "bg-background/80 shadow-sm" : "bg-transparent"}`}
      >
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2 font-bold">
            <div className="size-8 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground">
              Z
            </div>
            <span>Ztudentpack</span>
          </div>
          <nav className="hidden md:flex gap-8">
            <Link
              href="#features"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              onClick={handleSmoothScroll}
            >
              Features
            </Link>
            <Link
              href="#testimonials"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              onClick={handleSmoothScroll}
            >
              Testimonials
            </Link>
            <Link
              href="#pricing"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              onClick={handleSmoothScroll}
            >
              Pricing
            </Link>
            <Link
              href="#faq"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              onClick={handleSmoothScroll}
            >
              FAQ
            </Link>
          </nav>
          <div className="hidden md:flex gap-4 items-center">
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full">
              {mounted && theme === "dark" ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
              <span className="sr-only">Toggle theme</span>
            </Button>
            <Link
              href="/login"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Log in
            </Link>
            <Button className="rounded-full" asChild>
              <Link href="/register">
                Get Started
                <ChevronRight className="ml-1 size-4" />
              </Link>
            </Button>
          </div>
          <div className="flex items-center gap-4 md:hidden">
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="rounded-full">
              {mounted && theme === "dark" ? <Sun className="size-[18px]" /> : <Moon className="size-[18px]" />}
            </Button>
            <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
              <span className="sr-only">Toggle menu</span>
            </Button>
          </div>
        </div>
        {/* Mobile menu */}
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="md:hidden absolute top-16 inset-x-0 bg-background/95 backdrop-blur-lg border-b"
          >
            <div className="container py-4 flex flex-col gap-4">
              <Link href="#features" className="py-2 text-sm font-medium" onClick={handleSmoothScroll}>
                Features
              </Link>
              <Link href="#testimonials" className="py-2 text-sm font-medium" onClick={handleSmoothScroll}>
                Testimonials
              </Link>
              <Link href="#pricing" className="py-2 text-sm font-medium" onClick={handleSmoothScroll}>
                Pricing
              </Link>
              <Link href="#faq" className="py-2 text-sm font-medium" onClick={handleSmoothScroll}>
                FAQ
              </Link>
              <div className="flex flex-col gap-2 pt-2 border-t">
                <Link href="/login" className="py-2 text-sm font-medium" onClick={() => setMobileMenuOpen(false)}>
                  Log in
                </Link>
                <Button className="rounded-full" asChild>
                  <Link href="/register" onClick={() => setMobileMenuOpen(false)}>
                    Get Started
                    <ChevronRight className="ml-1 size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </header>
      <main className="flex-1">
        {/* Hero Section */}
        <section className="w-full py-20 md:py-32 lg:py-40 overflow-hidden">
          <div className="container px-4 md:px-6 relative">
            <div className="absolute inset-0 -z-10 h-full w-full bg-white dark:bg-black bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1f1f1f_1px,transparent_1px),linear-gradient(to_bottom,#1f1f1f_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]"></div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="text-center max-w-3xl mx-auto mb-12"
            >
              <Badge className="mb-4 rounded-full px-4 py-1.5 text-sm font-medium" variant="secondary">
                For Students & Teams
              </Badge>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                Streamline Your Academic & Project Workflow
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
                The all-in-one platform that helps students and teams manage projects, tasks, and collaborate efficiently.
                Organize your academic and professional work in one place.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="rounded-full h-12 px-8 text-base" asChild>
                  <Link href="/register">
                    Get Started
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full h-12 px-8 text-base" asChild>
                  <Link href="/dashboard">
                    View Dashboard
                  </Link>
                </Button>
              </div>
              <div className="flex items-center justify-center gap-4 mt-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Check className="size-4 text-primary" />
                  <span>Free to use</span>
                </div>
                <div className="flex items-center gap-1">
                  <Check className="size-4 text-primary" />
                  <span>For students & teams</span>
                </div>
                <div className="flex items-center gap-1">
                  <Check className="size-4 text-primary" />
                  <span>Easy to get started</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="relative mx-auto max-w-5xl"
            >
              <div className="rounded-xl overflow-hidden shadow-2xl border border-border/40 bg-gradient-to-b from-background to-muted/20">
                <Image
                  src="https://cdn.dribbble.com/userupload/12302729/file/original-fa372845e394ee85bebe0389b9d86871.png?resize=1504x1128&vertical=center"
                  width={1280}
                  height={720}
                  alt="SaaSify dashboard"
                  className="w-full h-auto"
                  priority
                />
                <div className="absolute inset-0 rounded-xl ring-1 ring-inset ring-black/10 dark:ring-white/10"></div>
              </div>
              <div className="absolute -bottom-6 -right-6 -z-10 h-[300px] w-[300px] rounded-full bg-gradient-to-br from-primary/30 to-secondary/30 blur-3xl opacity-70"></div>
              <div className="absolute -top-6 -left-6 -z-10 h-[300px] w-[300px] rounded-full bg-gradient-to-br from-secondary/30 to-primary/30 blur-3xl opacity-70"></div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="w-full py-20 md:py-32">
          <div className="container px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center space-y-4 text-center mb-12"
            >
              <Badge className="rounded-full px-4 py-1.5 text-sm font-medium" variant="secondary">
                Features
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Everything You Need to Succeed</h2>
              <p className="max-w-[800px] text-muted-foreground md:text-lg">
                Our comprehensive platform provides all the tools you need to streamline your workflow, boost
                productivity, and achieve your goals.
              </p>
            </motion.div>

            <motion.div
              variants={container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              {features.map((feature, i) => (
                <motion.div key={i} variants={item}>
                  <Card className="h-full overflow-hidden border-border/40 bg-gradient-to-b from-background to-muted/10 backdrop-blur transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-primary/5">
                    <CardContent className="p-6 flex flex-col h-full">
                      <div className="size-10 rounded-full bg-primary/10 dark:bg-primary/20 flex items-center justify-center text-primary mb-4">
                        {feature.icon}
                      </div>
                      <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                      <p className="text-muted-foreground">{feature.description}</p>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="w-full py-20 md:py-32 bg-muted/30 relative overflow-hidden">
          <div className="absolute inset-0 -z-10 h-full w-full bg-white dark:bg-black bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1f1f1f_1px,transparent_1px),linear-gradient(to_bottom,#1f1f1f_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000_40%,transparent_100%)]"></div>

          <div className="container px-4 md:px-6 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center space-y-4 text-center mb-16"
            >
              <Badge className="rounded-full px-4 py-1.5 text-sm font-medium" variant="secondary">
                How It Works
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Simple Process, Powerful Results</h2>
              <p className="max-w-[800px] text-muted-foreground md:text-lg">
                Get started in minutes and see the difference our platform can make for your business.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-3 gap-8 md:gap-12 relative">
              <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-border to-transparent -translate-y-1/2 z-0"></div>

              {[
                {
                  step: "01",
                  title: "Sign Up",
                  description: "Create your account in seconds. Free to use for students and teams.",
                },
                {
                  step: "02",
                  title: "Create Projects",
                  description: "Start new projects, set deadlines, and organize your work effectively.",
                },
                {
                  step: "03",
                  title: "Add Tasks & Collaborate",
                  description: "Break projects into tasks, assign team members, and track progress.",
                },
              ].map((step, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className="relative z-10 flex flex-col items-center text-center space-y-4 group cursor-pointer transition-all duration-300 hover:scale-[1.05] p-6 rounded-2xl hover:bg-background/50 hover:shadow-lg hover:shadow-primary/10"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary/70 text-primary-foreground text-xl font-bold shadow-lg transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-primary/20">
                    {step.step}
                  </div>
                  <h3 className="text-xl font-bold transition-colors duration-300 group-hover:text-primary">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground transition-colors duration-300 group-hover:text-foreground/80">
                    {step.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="w-full py-20 md:py-32">
          <div className="container px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center space-y-4 text-center mb-12"
            >
              <Badge className="rounded-full px-4 py-1.5 text-sm font-medium" variant="secondary">
                Testimonials
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Loved by Teams Worldwide</h2>
              <p className="max-w-[800px] text-muted-foreground md:text-lg">
                Don't just take our word for it. See what our customers have to say about their experience.
              </p>
            </motion.div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  quote:
                    "Ztudentpack has transformed how I manage my academic projects. I can organize tasks, track progress, and collaborate with classmates effectively.",
                  author: "Alex Johnson",
                  role: "University Student",
                  rating: 5,
                },
                {
                  quote:
                    "The task management features have helped me stay on top of all my assignments and deadlines. No more forgotten due dates!",
                  author: "Maria Chen",
                  role: "Graduate Student",
                  rating: 5,
                },
                {
                  quote:
                    "As a project manager, I love how I can manage both my academic and professional projects in one place. The team collaboration features are excellent.",
                  author: "David Rodriguez",
                  role: "Working Professional & Student",
                  rating: 5,
                },
                {
                  quote:
                    "The activity tracking feature helps me stay focused and motivated. I can see my progress over time and celebrate achievements.",
                  author: "Sarah Kim",
                  role: "College Student",
                  rating: 5,
                },
                {
                  quote:
                    "Working on group projects has never been easier. The team collaboration tools keep everyone on the same page and organized.",
                  author: "James Wilson",
                  role: "Student Team Lead",
                  rating: 5,
                },
                {
                  quote:
                    "This platform has become my go-to for managing all my projects, both academic and personal. Highly recommend for students!",
                  author: "Lisa Patel",
                  role: "Full-time Student",
                  rating: 5,
                },
              ].map((testimonial, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.05 }}
                >
                  <Card className="h-full overflow-hidden border-border/40 bg-gradient-to-b from-background to-muted/10 backdrop-blur transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-primary/5 hover:border-primary/20">
                    <CardContent className="p-6 flex flex-col h-full group">
                      <div className="flex mb-4 transition-all duration-300 group-hover:scale-105">
                        {Array(testimonial.rating)
                          .fill(0)
                          .map((_, j) => (
                            <Star
                              key={j}
                              className="size-4 text-yellow-500 fill-yellow-500 transition-all duration-300 group-hover:scale-110"
                            />
                          ))}
                      </div>
                      <p className="text-lg mb-6 flex-grow transition-colors duration-300 group-hover:text-foreground">
                        {testimonial.quote}
                      </p>
                      <div className="flex items-center gap-4 mt-auto pt-4 border-t border-border/40">
                        <div className="size-10 rounded-full bg-muted flex items-center justify-center text-foreground font-medium transition-all duration-300 group-hover:scale-110 group-hover:bg-primary/10 group-hover:text-primary">
                          {testimonial.author.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium transition-colors duration-300 group-hover:text-primary">
                            {testimonial.author}
                          </p>
                          <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="w-full py-20 md:py-32 bg-muted/30 relative overflow-hidden">
          <div className="absolute inset-0 -z-10 h-full w-full bg-white dark:bg-black bg-[linear-gradient(to_right,#f0f0f0_1px,transparent_1px),linear-gradient(to_bottom,#f0f0f0_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#1f1f1f_1px,transparent_1px),linear-gradient(to_bottom,#1f1f1f_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_80%_50%_at_50%_50%,#000_40%,transparent_100%)]"></div>

          <div className="container px-4 md:px-6 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center space-y-4 text-center mb-16"
            >
              <Badge
                className="rounded-full px-4 py-1.5 text-sm font-medium bg-primary/10 text-primary border-primary/20"
                variant="secondary"
              >
                Pricing
              </Badge>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                Simple, Transparent Pricing
              </h2>
              <p className="max-w-[800px] text-muted-foreground md:text-xl leading-relaxed">
                Choose the plan that's right for your business. All plans include a 14-day free trial.
              </p>
            </motion.div>

            <div className="mx-auto max-w-6xl">
              <Tabs defaultValue="monthly" className="w-full">
                <div className="flex justify-center mb-12">
                  <TabsList className="rounded-full p-1.5 bg-background/60 backdrop-blur-sm border shadow-lg">
                    <TabsTrigger
                      value="monthly"
                      className="rounded-full px-8 py-2.5 text-sm font-medium transition-all"
                    >
                      Monthly
                    </TabsTrigger>
                    <TabsTrigger
                      value="annually"
                      className="rounded-full px-8 py-2.5 text-sm font-medium transition-all"
                    >
                      Annually
                      <span className="ml-2 inline-flex items-center rounded-full bg-green-100 dark:bg-green-900/30 px-2 py-0.5 text-xs font-medium text-green-800 dark:text-green-300">
                        Save 20%
                      </span>
                    </TabsTrigger>
                  </TabsList>
                </div>
                <TabsContent value="monthly">
                  <div className="grid gap-8 lg:grid-cols-3 lg:gap-8">
                    {[
                      {
                        name: "Starter",
                        price: "$29",
                        description: "Perfect for small teams and startups getting started.",
                        features: [
                          "Up to 5 team members",
                          "Basic analytics dashboard",
                          "5GB cloud storage",
                          "Email support",
                          "Basic integrations",
                        ],
                        cta: "Start Free Trial",
                        highlight: false,
                      },
                      {
                        name: "Professional",
                        price: "$79",
                        description: "Ideal for growing businesses that need more power.",
                        features: [
                          "Up to 20 team members",
                          "Advanced analytics & reports",
                          "25GB cloud storage",
                          "Priority email support",
                          "Full API access",
                          "Advanced integrations",
                        ],
                        cta: "Start Free Trial",
                        highlight: true,
                        popular: true,
                      },
                      {
                        name: "Enterprise",
                        price: "$199",
                        description: "For large organizations with complex requirements.",
                        features: [
                          "Unlimited team members",
                          "Custom analytics & dashboards",
                          "Unlimited cloud storage",
                          "24/7 phone & email support",
                          "Advanced API access",
                          "Custom integrations",
                          "Dedicated account manager",
                        ],
                        cta: "Contact Sales",
                        highlight: false,
                      },
                    ].map((plan, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: i * 0.1 }}
                        className="relative"
                      >
                        {plan.popular && (
                          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                            <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-4 py-1.5 rounded-full text-sm font-medium shadow-lg">
                              Most Popular
                            </div>
                          </div>
                        )}
                        <Card
                          className={`relative overflow-hidden h-full transition-all duration-300 hover:scale-[1.02] ${
                            plan.highlight
                              ? "border-2 border-primary/50 shadow-2xl shadow-primary/10 bg-gradient-to-b from-background via-background to-primary/5"
                              : "border border-border/40 shadow-xl hover:shadow-2xl bg-gradient-to-b from-background to-muted/20"
                          } backdrop-blur-sm`}
                        >
                          <CardContent className="p-8 flex flex-col h-full">
                            <div className="text-center mb-8">
                              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                              <div className="flex items-baseline justify-center mb-4">
                                <span className="text-5xl font-bold tracking-tight">{plan.price}</span>
                                <span className="text-muted-foreground ml-2 text-lg">/month</span>
                              </div>
                              <p className="text-muted-foreground leading-relaxed">{plan.description}</p>
                            </div>

                            <div className="flex-grow">
                              <ul className="space-y-4 mb-8">
                                {plan.features.map((feature, j) => (
                                  <li key={j} className="flex items-start">
                                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center mr-3 mt-0.5">
                                      <Check className="w-3 h-3 text-primary" />
                                    </div>
                                    <span className="text-sm leading-relaxed">{feature}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <Button
                              className={`w-full h-12 rounded-full font-medium transition-all duration-300 ${
                                plan.highlight
                                  ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl"
                                  : "bg-muted hover:bg-muted/80 text-foreground border border-border/40 hover:border-border"
                              }`}
                              variant={plan.highlight ? "default" : "outline"}
                              asChild
                            >
                              <Link href="/register">
                                {plan.cta}
                                {plan.cta === "Start Free Trial" && <ArrowRight className="ml-2 w-4 h-4" />}
                              </Link>
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </TabsContent>
                <TabsContent value="annually">
                  <div className="grid gap-8 lg:grid-cols-3 lg:gap-8">
                    {[
                      {
                        name: "Starter",
                        price: "$23",
                        originalPrice: "$29",
                        description: "Perfect for small teams and startups getting started.",
                        features: [
                          "Up to 5 team members",
                          "Basic analytics dashboard",
                          "5GB cloud storage",
                          "Email support",
                          "Basic integrations",
                        ],
                        cta: "Start Free Trial",
                        highlight: false,
                      },
                      {
                        name: "Professional",
                        price: "$63",
                        originalPrice: "$79",
                        description: "Ideal for growing businesses that need more power.",
                        features: [
                          "Up to 20 team members",
                          "Advanced analytics & reports",
                          "25GB cloud storage",
                          "Priority email support",
                          "Full API access",
                          "Advanced integrations",
                        ],
                        cta: "Start Free Trial",
                        highlight: true,
                        popular: true,
                      },
                      {
                        name: "Enterprise",
                        price: "$159",
                        originalPrice: "$199",
                        description: "For large organizations with complex requirements.",
                        features: [
                          "Unlimited team members",
                          "Custom analytics & dashboards",
                          "Unlimited cloud storage",
                          "24/7 phone & email support",
                          "Advanced API access",
                          "Custom integrations",
                          "Dedicated account manager",
                        ],
                        cta: "Contact Sales",
                        highlight: false,
                      },
                    ].map((plan, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: i * 0.1 }}
                        className="relative"
                      >
                        {plan.popular && (
                          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 z-10">
                            <div className="bg-gradient-to-r from-primary to-primary/80 text-primary-foreground px-4 py-1.5 rounded-full text-sm font-medium shadow-lg">
                              Most Popular
                            </div>
                          </div>
                        )}
                        <Card
                          className={`relative overflow-hidden h-full transition-all duration-300 hover:scale-[1.02] ${
                            plan.highlight
                              ? "border-2 border-primary/50 shadow-2xl shadow-primary/10 bg-gradient-to-b from-background via-background to-primary/5"
                              : "border border-border/40 shadow-xl hover:shadow-2xl bg-gradient-to-b from-background to-muted/20"
                          } backdrop-blur-sm`}
                        >
                          <CardContent className="p-8 flex flex-col h-full">
                            <div className="text-center mb-8">
                              <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                              <div className="flex items-baseline justify-center mb-2">
                                <span className="text-5xl font-bold tracking-tight">{plan.price}</span>
                                <span className="text-muted-foreground ml-2 text-lg">/month</span>
                              </div>
                              <div className="flex items-center justify-center gap-2 mb-4">
                                <span className="text-sm text-muted-foreground line-through">{plan.originalPrice}</span>
                                <span className="text-sm font-medium text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-2 py-0.5 rounded-full">
                                  Save 20%
                                </span>
                              </div>
                              <p className="text-muted-foreground leading-relaxed">{plan.description}</p>
                            </div>

                            <div className="flex-grow">
                              <ul className="space-y-4 mb-8">
                                {plan.features.map((feature, j) => (
                                  <li key={j} className="flex items-start">
                                    <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center mr-3 mt-0.5">
                                      <Check className="w-3 h-3 text-primary" />
                                    </div>
                                    <span className="text-sm leading-relaxed">{feature}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>

                            <Button
                              className={`w-full h-12 rounded-full font-medium transition-all duration-300 ${
                                plan.highlight
                                  ? "bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl"
                                  : "bg-muted hover:bg-muted/80 text-foreground border border-border/40 hover:border-border"
                              }`}
                              variant={plan.highlight ? "default" : "outline"}
                              asChild
                            >
                              <Link href="/register">
                                {plan.cta}
                                {plan.cta === "Start Free Trial" && <ArrowRight className="ml-2 w-4 h-4" />}
                              </Link>
                            </Button>
                          </CardContent>
                        </Card>
                      </motion.div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            </div>

            {/* Additional pricing info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="mt-16 text-center"
            >
              <div className="inline-flex items-center gap-8 text-sm text-muted-foreground bg-background/60 backdrop-blur-sm border rounded-full px-6 py-3 shadow-lg">
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>14-day free trial</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>No setup fees</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>Cancel anytime</span>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="w-full py-20 md:py-32">
          <div className="container px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center space-y-4 text-center mb-12"
            >
              <Badge className="rounded-full px-4 py-1.5 text-sm font-medium" variant="secondary">
                FAQ
              </Badge>
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight">Frequently Asked Questions</h2>
              <p className="max-w-[800px] text-muted-foreground md:text-lg">
                Find answers to common questions about our platform.
              </p>
            </motion.div>

            <div className="mx-auto max-w-3xl">
              <Accordion type="single" collapsible className="w-full">
                {[
                  {
                    question: "Is Ztudentpack really free to use?",
                    answer:
                      "Yes! Ztudentpack is completely free for students and teams. We believe that effective project management tools should be accessible to everyone without financial barriers.",
                  },
                  {
                    question: "What can I do with Ztudentpack?",
                    answer:
                      "You can create and manage projects, organize tasks with due dates and priorities, collaborate with team members, track your activity, manage files, and use our calendar features for scheduling.",
                  },
                  {
                    question: "How does the team collaboration work?",
                    answer:
                      "You can invite team members to your projects, assign tasks, share files, leave comments, and track activity. Everyone on the team stays updated with notifications and progress tracking.",
                  },
                  {
                    question: "Is my data secure?",
                    answer:
                      "We take security seriously. All your data is securely stored and transmitted using industry-standard security practices. Your academic and project information is protected at all times.",
                  },
                  {
                    question: "Can I use Ztudentpack for academic projects?",
                    answer:
                      "Absolutely! Ztudentpack is designed specifically for both academic and professional projects. The assignment management features make it especially useful for students.",
                  },
                  {
                    question: "How do I get started?",
                    answer:
                      "Simply sign up for an account, and you'll have immediate access to all features. No setup fees, no hidden costs – just start creating projects and organizing your tasks!",
                  },
                ].map((faq, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.3, delay: i * 0.05 }}
                  >
                    <AccordionItem value={`item-${i}`} className="border-b border-border/40 py-2">
                      <AccordionTrigger className="text-left font-medium hover:no-underline">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-muted-foreground">{faq.answer}</AccordionContent>
                    </AccordionItem>
                  </motion.div>
                ))}
              </Accordion>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="w-full py-20 md:py-32 bg-gradient-to-br from-primary to-primary/80 text-primary-foreground relative overflow-hidden">
          <div className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:4rem_4rem]"></div>
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>

          <div className="container px-4 md:px-6 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="flex flex-col items-center justify-center space-y-6 text-center"
            >
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold tracking-tight">
                Start Managing Your Projects Today
              </h2>
              <p className="mx-auto max-w-[700px] text-primary-foreground/80 md:text-xl">
                Join students and teams who are already organizing their work more efficiently with Ztudentpack.
                Get started for free in less than a minute.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 mt-4">
                <Button size="lg" variant="secondary" className="rounded-full h-12 px-8 text-base" asChild>
                  <Link href="/register">
                    Create Free Account
                    <ArrowRight className="ml-2 size-4" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="rounded-full h-12 px-8 text-base bg-transparent border-white text-white hover:bg-white/10"
                  asChild
                >
                  <Link href="/dashboard">
                    View Dashboard
                  </Link>
                </Button>
              </div>
              <div className="flex items-center justify-center gap-4 mt-4">
                <p className="text-sm text-primary-foreground/80">
                  Free forever. No credit card required. Start organizing today.
                </p>
              </div>
            </motion.div>
          </div>
        </section>
      </main>
      <footer className="w-full border-t bg-background/95 backdrop-blur-sm">
        <div className="container flex flex-col gap-8 px-4 py-10 md:px-6 lg:py-16">
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-bold">
                <div className="size-8 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center text-primary-foreground">
                  Z
                </div>
                <span>Ztudentpack</span>
              </div>
              <p className="text-sm text-muted-foreground">
                The all-in-one project management platform for students and teams. Organize tasks, collaborate effectively, and boost productivity.
              </p>
              <div className="flex gap-4">
                <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5"
                  >
                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                  </svg>
                  <span className="sr-only">Facebook</span>
                </Link>
                <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5"
                  >
                    <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
                  </svg>
                  <span className="sr-only">Twitter</span>
                </Link>
                <Link href="#" className="text-muted-foreground hover:text-foreground transition-colors">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="size-5"
                  >
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path>
                    <rect width="4" height="12" x="2" y="9"></rect>
                    <circle cx="4" cy="4" r="2"></circle>
                  </svg>
                  <span className="sr-only">LinkedIn</span>
                </Link>
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="text-sm font-bold">Product</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link
                    href="#features"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    onClick={handleSmoothScroll}
                  >
                    Features
                  </Link>
                </li>
                <li>
                  <Link
                    href="#pricing"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                    onClick={handleSmoothScroll}
                  >
                    Pricing
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard/projects" className="text-muted-foreground hover:text-foreground transition-colors">
                    Projects
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="text-sm font-bold">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/docs" className="text-muted-foreground hover:text-foreground transition-colors">
                    Documentation
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="text-muted-foreground hover:text-foreground transition-colors">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/tutorials" className="text-muted-foreground hover:text-foreground transition-colors">
                    Tutorials
                  </Link>
                </li>
                <li>
                  <Link href="/support" className="text-muted-foreground hover:text-foreground transition-colors">
                    Support
                  </Link>
                </li>
              </ul>
            </div>
            <div className="space-y-4">
              <h4 className="text-sm font-bold">Company</h4>
              <ul className="space-y-2 text-sm">
                <li>
                  <Link href="/about" className="text-muted-foreground hover:text-foreground transition-colors">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-muted-foreground hover:text-foreground transition-colors">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-muted-foreground hover:text-foreground transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-muted-foreground hover:text-foreground transition-colors">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row justify-between items-center border-t border-border/40 pt-8">
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} Ztudentpack. All rights reserved.
            </p>
            <div className="flex gap-4">
              <Link href="/privacy" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                Terms of Service
              </Link>
              <Link href="/cookies" className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                Cookie Policy
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
