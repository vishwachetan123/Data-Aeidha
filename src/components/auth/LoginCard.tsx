import { useState } from "react";
import { Eye, EyeOff, Mail, Lock } from "lucide-react";
import PasswordStrengthMeter from "./PasswordStrengthMeter";

interface LoginCardProps {
  isSignup?: boolean;
}

export default function LoginCard({ isSignup = false }: LoginCardProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      console.log(isSignup ? "Sign up" : "Log in", { email, password });
    }, 1500);
  };

  const handleSSOClick = (provider: string) => {
    console.log("SSO with:", provider);
  };

  return (
    <div className="w-full max-w-md">
      <div className="glass-card glass-card-hover p-8 md:p-10">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Welcome Back
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            {isSignup ? "Create your account to get started" : "Sign in to continue"}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email Input */}
          <div className="space-y-2">
            <label className="label-floating text-gray-700 dark:text-gray-300 block">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="work@email.com"
                className="input-focus w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                required
              />
            </div>
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <label className="label-floating text-gray-700 dark:text-gray-300 block">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="*********"
                className="input-focus w-full pl-12 pr-12 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
              >
                {showPassword ? (
                  <EyeOff className="w-5 h-5" />
                ) : (
                  <Eye className="w-5 h-5" />
                )}
              </button>
            </div>
            {/* {password && <PasswordStrengthMeter password={password} />} */} 
            {/* added for both login and signup */}
            {isSignup && (<p className= "text-sm text-gray-500 dark:text-gray-400 mt-1"> Use at least 8 characters with a mix of letters, numbers & symbols.</p>)}
            {isSignup && password && <PasswordStrengthMeter password={password} />}      {/* && boolean fun */} </div>

          {/* Confirm Password (Sign Up) */}
          {isSignup && (
            <div className="space-y-2">
              <label className="label-floating text-gray-700 dark:text-gray-300 block">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="*********"
                  className="input-focus w-full pl-12 pr-12 py-3 bg-white dark:bg-slate-800 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 transition-colors"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>
          )}

          {/* Remember Me / Forgot Password */}
          {!isSignup && (
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-gray-300 dark:border-gray-600 text-purple-600 dark:text-purple-500 focus:ring-purple-500 cursor-pointer"
                />
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Remember me
                </span>
              </label>
              <a
                href="#"
                className="text-sm font-medium text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors"
              >
                Forgot Password?
              </a>
            </div>
          )}

          {/* Primary Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="btn-primary-purple w-full py-3 mt-6 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                {isSignup ? "Creating Account..." : "Signing In..."}
              </>
            ) : isSignup ? (
              "Create Account"
            ) : (
              "Log In"
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-3 bg-white dark:bg-slate-900 text-gray-600 dark:text-gray-400">
              or continue with
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          
          {/* Google */}
          <button
    type="button"
    onClick={() => handleSSOClick("google")}
    className="sso-button bg-white dark:bg-slate-800 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-slate-700"
>
     <svg
     className="w-4 h-4"
     viewBox="0 0 48 48"
     xmlns="http://www.w3.org/2000/svg"
  >
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.34 17.74 9.5 24 9.5z"/>
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 3.02-2.26 5.58-4.78 7.3l7.73 6.01c4.51-4.18 7.09-10.36 7.09-17.78z"/>
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.9-5.81l-7.73-6.01c-2.15 1.45-4.92 2.3-8.17 2.3-6.26 0-11.57-3.84-13.47-9.19l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
  </svg>

  <span className="hidden sm:inline text-sm font-medium">
    Google
  </span>
</button>




        {/* SSO */}

        
        <button
  type="button"
  onClick={() => handleSSOClick("SSO")}
  className="sso-button bg-white dark:bg-slate-800 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white hover:bg-gray-50 dark:hover:bg-slate-700"
>
  <svg
    className="w-4 h-4"
    viewBox="0 0 24 24"
    fill="none"
    stroke="#2563EB"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {/* Shield */}
    <path d="M12 3l7 4v5c0 5-3.5 7.5-7 9-3.5-1.5-7-4-7-9V7l7-4z" />
    {/* Key */}
    <circle cx="12" cy="12" r="2" />
    <path d="M14 12h4l-1.5 1.5M18 12l-1.5-1.5" />
  </svg>

  <span className="hidden sm:inline text-sm font-medium">
    SSO
  </span>
</button>


          
           
          {/* LinkedIn */}
          <button
            type="button"
            onClick={() => handleSSOClick("linkedin")}
            
            className="sso-button bg-blue-700 dark:bg-blue-600 border border-blue-800 dark:border-blue-700 text-white hover:bg-blue-800 dark:hover:bg-blue-700 items-center gap-2 justify-center ml-100"

          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.225 0z" />
            </svg>
            <span className="hidden sm:inline text-sm font-medium">LinkedIn</span>
          </button>
          
          {/*Facebook */}
          <button
            type="button"
            onClick={() => handleSSOClick("facebook")}
            className="sso-button bg-blue-600 dark:bg-blue-500 border border-blue-700 dark:border-blue-600 text-white hover:bg-blue-700 dark:hover:bg-blue-600 items-center gap-2 justify-center ml-100"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.675 0H1.325C.593 0 0 .593 0 1.326v21.348C0 23.407.593 24 1.325 24H12.82v-9.294H9.692v-3.622h3.128V8.413c0-3.1 1.894-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.796.715-1.796 1.763v2.31h3.587l-.467 3.622h-3.12V24h6.116C23.407 24 24 23.407 24 22.674V1.326C24 .593 23.407 0 22.675 0z" />
            </svg>
            <span className="hidden sm:inline text-sm font-medium">Facebook</span>
          </button>
        </div>

        {/* Footer Links */}
        <div className="mt-8 text-center text-sm space-y-2">
          {isSignup ? (
            <p className="text-gray-600 dark:text-gray-400">
              Already have an account?{" "}
              <a href="/" className="font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors">
                Sign in
              </a>
            </p>
          ) : (
            <p className="text-gray-600 dark:text-gray-400">
              Don't have an account?{" "}
              <a href="/signup" className="font-semibold text-purple-600 dark:text-purple-400 hover:text-purple-700 dark:hover:text-purple-300 transition-colors">
                Sign up
              </a>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
