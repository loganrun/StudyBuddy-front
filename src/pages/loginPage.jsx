import { useState } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useDispatch } from 'react-redux';
import { loginSuccess, loginError } from '../reducers/authReducer';
import { Eye, EyeOff, Mail, Lock, LogIn, ArrowLeft, Brain } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios'

const apiAuth = import.meta.env.VITE_AUTH_URL;

function LoginPage() {
  const nav = useNavigate()
  const { state: routeState } = useLocation() // { from }: where to go after logging in
  const dispatch = useDispatch();

  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validatePassword = (password) => {
    return password.length >= 6
  }

  const onChange = (e) => {
    const { name, value } = e.target
    const processedValue = name === 'email' ? value.toLowerCase().trim() : value

    setFormData({
      ...formData,
      [name]: processedValue
    })

    // Clear errors when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      })
    }
  }

  const onSubmit = async (e) => {
    e.preventDefault()

    // Reset errors
    setErrors({})

    // Validate form
    const newErrors = {}

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (!validatePassword(formData.password)) {
      newErrors.password = 'Password must be at least 6 characters long'
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setIsLoading(true)

    try {
      const response = await axios.post(apiAuth, formData);
      const user = response.data;

      dispatch(loginSuccess(user));
      nav(routeState?.from || '/dashboard')

    } catch (error) {
      setIsLoading(false)

      // Handle different types of errors
      if (error.response) {
        const status = error.response.status
        const message = error.response.data?.message || error.response.data?.error || 'Login failed'

        if (status === 401 || status === 400) {
          setErrors({ general: 'Invalid email or password' })
        } else if (status === 404) {
          setErrors({ general: 'Account not found' })
        } else {
          setErrors({ general: message })
        }
      } else if (error.request) {
        setErrors({ general: 'Network error. Please check your connection and try again.' })
      } else {
        setErrors({ general: 'An unexpected error occurred. Please try again.' })
      }

      dispatch(loginError(error.message));
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 flex">
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center p-8 sm:p-12 lg:p-24 relative">
        <Link to="/" className="absolute top-8 left-8 text-slate-400 hover:text-white flex items-center gap-2 transition-colors">
          <ArrowLeft className="w-5 h-5" /> Back to Home
        </Link>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-md w-full mx-auto"
        >
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-indigo-500/10 p-3 rounded-xl">
              <Brain className="w-8 h-8 text-indigo-500" />
            </div>
            <h1 className="text-2xl font-bold text-white">Study Buddy</h1>
          </div>

          <h2 className="text-4xl font-bold text-white mb-3">Welcome back! 👋</h2>
          <p className="text-slate-400 mb-8">Ready to continue your learning journey? Enter your details below.</p>

          <form onSubmit={onSubmit} className="space-y-6">
            {errors.general && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 text-red-400 text-sm">
                ⚠️ {errors.general}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={onChange}
                  className={`w-full bg-slate-800 border ${errors.email ? 'border-red-500' : 'border-slate-700'} rounded-xl py-3.5 pl-12 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all`}
                  placeholder="you@example.com"
                />
              </div>
              {errors.email && <p className="mt-2 text-sm text-red-400">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={onChange}
                  className={`w-full bg-slate-800 border ${errors.password ? 'border-red-500' : 'border-slate-700'} rounded-xl py-3.5 pl-12 pr-12 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all`}
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              {errors.password && <p className="mt-2 text-sm text-red-400">{errors.password}</p>}
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 rounded border-slate-700 bg-slate-800 text-indigo-600 focus:ring-indigo-500" />
                <span className="text-sm text-slate-400">Remember me</span>
              </label>
              <a href="#" className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors">Forgot password?</a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-xl transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-indigo-600/25 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Login <LogIn className="w-5 h-5" /></>
              )}
            </button>
          </form>

          <p className="text-center mt-8 text-slate-400">
            Don’t have an account? <Link to="/signup" state={routeState} className="text-indigo-400 font-bold hover:text-indigo-300 transition-colors">Sign up for free</Link>
          </p>

          <div className="mt-8 pt-8 border-t border-slate-800 text-center">
            <p className="text-slate-500 text-sm">
              Are you a teacher? <Link to="/tutorlogin" className="text-slate-400 hover:text-white font-medium transition-colors">Login here</Link>
            </p>
          </div>
        </motion.div>
      </div>

      {/* Right Side - Illustration */}
      <div className="hidden lg:block w-1/2 bg-slate-800 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-600/20 to-purple-600/20"></div>

        <div className="h-full flex flex-col items-center justify-center p-12 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mb-12 relative"
          >
            <div className="absolute -inset-8 bg-indigo-500/20 rounded-full blur-3xl animate-pulse"></div>
            <img
              src="https://img.freepik.com/free-vector/cute-robot-holding-clipboard-cartoon-vector-icon-illustration-science-technology-icon-isolated_138676-5184.jpg"
              alt="AI Robot Assistant"
              className="w-80 h-80 object-contain relative z-10 drop-shadow-2xl rounded-full"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
          >
            <h3 className="text-3xl font-bold text-white mb-4">Your Personal AI Tutor</h3>
            <p className="text-slate-400 text-lg max-w-md mx-auto">
              Get instant help with homework, create study plans, and master any subject with Study Buddy.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage