import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { BookOpen, Video, Brain, ArrowRight, CheckCircle, Star, Quote, GraduationCap } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans selection:bg-indigo-500 selection:text-white">
      {/* Navigation */}
      <nav className="container mx-auto px-6 py-6 flex justify-between items-center gap-4">
        <div className="flex items-center gap-2 whitespace-nowrap">
          <Brain className="w-8 h-8 text-indigo-400" />
          <span className="text-2xl font-bold tracking-tight">Study Buddy</span>
        </div>
        {/* Phones: Educators only (the hero has the student buttons). Tablets add
            Log In and Get Started; wide screens add the section links. */}
        <div className="flex items-center gap-6 whitespace-nowrap">
          <a href="#features" className="hidden lg:inline text-slate-300 hover:text-white transition-colors">Features</a>
          <a href="#how-it-works" className="hidden lg:inline text-slate-300 hover:text-white transition-colors">How it Works</a>
          <Link
            to="/tutorsignup"
            className="inline-flex items-center gap-2 rounded-full border border-cyan-400/40 px-4 py-2 font-medium text-cyan-300 transition-colors hover:border-cyan-300 hover:bg-cyan-400/10 hover:text-white"
          >
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            <span className="sm:hidden">Educators</span>
            <span className="hidden sm:inline">Educators, Start Here</span>
          </Link>
          <div className="hidden md:block h-6 w-px bg-slate-700"></div>
          <Link to="/login" className="hidden md:inline text-slate-300 hover:text-white transition-colors font-medium">Log In</Link>
          <Link
            to="/signup"
            className="hidden md:inline-block bg-cyan-400 hover:bg-cyan-300 text-slate-900 font-semibold px-5 py-2.5 rounded-full transition-all transform hover:scale-105"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="container mx-auto px-6 py-20 md:py-32 flex flex-col md:flex-row items-center gap-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="md:w-1/2 space-y-8"
        >
          <div className="inline-block px-4 py-1.5 bg-indigo-500/10 border border-indigo-500/20 rounded-full text-indigo-300 text-sm font-medium mb-4">
            🚀 AI-Powered Learning for Grades K-12
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold leading-tight">
            Supercharge Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Learning</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-lg leading-relaxed">
            Master any subject with your personal AI tutor and connect with real teachers for live support. Homework just got a whole lot easier.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <Link
              to="/signup"
              className="flex items-center justify-center gap-2 bg-cyan-400 hover:bg-cyan-300 text-slate-900 px-8 py-4 rounded-full text-lg font-bold transition-all transform hover:scale-105 shadow-lg shadow-cyan-400/20"
            >
              Start Learning <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/login"
              className="flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-full text-lg font-bold transition-all border border-slate-700"
            >
              Log In
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="md:w-1/2 relative"
        >
          <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500 to-cyan-500 rounded-full blur-3xl opacity-20 animate-pulse"></div>
          <img
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1471&q=80"
            alt="Students studying together"
            className="relative rounded-2xl shadow-2xl border border-slate-700/50 w-full object-cover aspect-video"
          />

          {/* Floating Badge */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
            className="absolute -bottom-6 -left-6 bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-xl flex items-center gap-3"
          >
            <div className="bg-green-500/20 p-2 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-sm text-slate-400">Homework Status</p>
              <p className="font-bold text-white">Completed! 🎉</p>
            </div>
          </motion.div>
        </motion.div>
      </header>

      {/* Features Section */}
      <section id="features" className="py-24 bg-slate-800/50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose Study Buddy?</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">We combine the latest AI technology with human expertise to give you the best learning experience possible.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Brain className="w-8 h-8 text-purple-400" />}
              title="AI Homework Helper"
              description="Stuck on a problem? Our AI assistant explains concepts step-by-step, 24/7."
              color="bg-purple-500/10"
              borderColor="border-purple-500/20"
            />
            <FeatureCard
              icon={<Video className="w-8 h-8 text-pink-400" />}
              title="Live Tutoring"
              description="Connect with expert teachers for real-time video sessions when you need extra help."
              color="bg-pink-500/10"
              borderColor="border-pink-500/20"
            />
            <FeatureCard
              icon={<BookOpen className="w-8 h-8 text-cyan-400" />}
              title="Smart Study Plans"
              description="Get personalized study schedules tailored to your grade level and learning pace."
              color="bg-cyan-500/10"
              borderColor="border-cyan-500/20"
            />
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24">
        <div className="container mx-auto px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-16">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-12 relative">
            {/* Connector Line (Desktop) */}
            <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-indigo-500/0 via-indigo-500/50 to-indigo-500/0 -translate-y-1/2 z-0"></div>

            <Step
              number="1"
              title="Create an Account"
              description="Sign up in seconds and tell us your grade level."
            />
            <Step
              number="2"
              title="Choose Your Subject"
              description="Select what you want to learn or upload your homework."
            />
            <Step
              number="3"
              title="Start Learning"
              description="Get instant AI help or connect with a live tutor."
            />
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-24 bg-slate-900 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-10"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Loved by Students & Parents</h2>
            <p className="text-slate-400 max-w-2xl mx-auto">Don't just take our word for it. See what our community has to say about Study Buddy.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <TestimonialCard
              quote="Study Buddy has been a lifesaver for our family. My daughter's math grades improved in just a few weeks!"
              author="Sarah Jenkins"
              role="Parent of 5th Grader"
              delay={0}
            />
            <TestimonialCard
              quote="I used to hate homework, but the AI helper makes it actually fun. Plus, the tutors are super nice."
              author="Mike Thompson"
              role="8th Grade Student"
              delay={0.2}
            />
            <TestimonialCard
              quote="The live tutoring feature is fantastic. It's like having a private teacher on call whenever we need help."
              author="David Lee"
              role="Parent of High Schooler"
              delay={0.4}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24" aria-labelledby="cta-heading">
        <div className="container mx-auto px-6">
          <div className="relative overflow-clip rounded-3xl border border-slate-700/70 bg-slate-800/60 px-6 py-10 sm:px-8 sm:py-12 md:px-14 md:py-16">
            {/* Soft glows in the hero's indigo and cyan */}
            <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-indigo-600/30 blur-3xl"></div>
            <div aria-hidden="true" className="pointer-events-none absolute -bottom-28 right-0 h-72 w-72 rounded-full bg-cyan-500/20 blur-3xl"></div>

            <div className="relative grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
              <div>
                <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-cyan-300">Free to start</p>
                <h2 id="cta-heading" className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight text-balance">
                  Homework help tonight.{' '}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Better grades this term.</span>
                </h2>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-300 text-pretty">
                  Get step-by-step help from your AI study buddy whenever you’re stuck, keep your notes in one place, and join a real tutor when you need one.
                </p>

                <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center">
                  <Link
                    to="/signup"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-cyan-400 px-8 py-4 text-lg font-bold text-slate-900 shadow-lg shadow-cyan-400/20 transition-all hover:scale-105 hover:bg-cyan-300"
                  >
                    Start Learning <ArrowRight className="w-5 h-5" aria-hidden="true" />
                  </Link>
                  <Link
                    to="/tutorsignup"
                    className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-3 font-semibold text-slate-300 transition-colors hover:text-white"
                  >
                    <GraduationCap className="w-5 h-5" aria-hidden="true" /> I teach students
                  </Link>
                </div>
              </div>

              {/* A glimpse of a student's evening in the app */}
              <div aria-hidden="true" className="hidden lg:block">
                <div className="mx-auto max-w-sm rotate-1 rounded-2xl border border-slate-700 bg-slate-900/90 p-5 shadow-2xl shadow-black/40">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm font-semibold text-white">Tonight’s plan</span>
                    <span className="rounded-full bg-orange-500/15 px-2.5 py-1 text-xs font-semibold text-orange-300">🔥 6-day streak</span>
                  </div>
                  <ul className="space-y-2.5">
                    <li className="flex items-center gap-3 rounded-xl bg-slate-800/80 p-3">
                      <CheckCircle className="w-5 h-5 shrink-0 text-emerald-400" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-400 line-through">Algebra: 5 practice problems</p>
                        <p className="text-xs text-slate-500">Done with the AI helper</p>
                      </div>
                    </li>
                    <li className="flex items-center gap-3 rounded-xl bg-slate-800/80 p-3">
                      <BookOpen className="w-5 h-5 shrink-0 text-indigo-300" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white">Review chemistry notes</p>
                        <p className="text-xs text-slate-400">12 flashcards ready</p>
                      </div>
                    </li>
                    <li className="flex items-center gap-3 rounded-xl border border-indigo-500/40 bg-indigo-500/10 p-3">
                      <Video className="w-5 h-5 shrink-0 text-cyan-300" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white">Live session with your tutor</p>
                        <p className="text-xs text-cyan-300">Today, 6:00 PM</p>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 py-12 border-t border-slate-800">
        <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Brain className="w-6 h-6 text-indigo-400" />
            <span className="text-xl font-bold text-slate-300">Study Buddy</span>
          </div>
          <div className="text-slate-500 text-sm">
            © {new Date().getFullYear()} Study Buddy. All rights reserved.
          </div>
          <div className="flex gap-6">
            <Link to="/privacy" className="text-slate-400 hover:text-white transition-colors">Privacy</Link>
            <a href="#" className="text-slate-400 hover:text-white transition-colors">Terms</a>
            <a href="#" className="text-slate-400 hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description, color, borderColor }) => (
  <motion.div
    whileHover={{ y: -5 }}
    className={`p-8 rounded-2xl bg-slate-900 border ${borderColor} hover:shadow-2xl transition-all duration-300 group`}
  >
    <div className={`w-16 h-16 rounded-xl ${color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
      {icon}
    </div>
    <h3 className="text-xl font-bold mb-3 text-white">{title}</h3>
    <p className="text-slate-400 leading-relaxed">{description}</p>
  </motion.div>
);

const Step = ({ number, title, description }) => (
  <div className="relative z-10 flex flex-col items-center text-center">
    <div className="w-16 h-16 bg-slate-900 border-4 border-indigo-500 rounded-full flex items-center justify-center text-2xl font-bold text-white mb-6 shadow-xl">
      {number}
    </div>
    <h3 className="text-xl font-bold mb-2 text-white">{title}</h3>
    <p className="text-slate-400 max-w-xs">{description}</p>
  </div>
);

const TestimonialCard = ({ quote, author, role, delay }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    transition={{ duration: 0.5, delay }}
    className="bg-slate-800 p-8 rounded-2xl border border-slate-700 relative"
  >
    <Quote className="w-10 h-10 text-indigo-500/20 absolute top-6 right-6" />
    <div className="flex gap-1 mb-4">
      {[...Array(5)].map((_, i) => (
        <Star key={i} className="w-5 h-5 text-yellow-400 fill-yellow-400" />
      ))}
    </div>
    <p className="text-slate-300 mb-6 italic">"{quote}"</p>
    <div>
      <p className="font-bold text-white">{author}</p>
      <p className="text-indigo-400 text-sm">{role}</p>
    </div>
  </motion.div>
);

export default LandingPage;