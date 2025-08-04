import React, { useState } from "react";
import { Mail, Phone } from "lucide-react";
import PasswordInput from "../components/PasswordInput";
import logo from "../assets/images/Vartalooplogo.png";
import AnimatedBackground from "../components/AnimateBackground";
import PropTypes from "prop-types";

const LoginPage = ({ onLoginSuccess }) => {
  const [contactMethod, setContactMethod] = useState("email");
  const [formData, setFormData] = useState({
    email: "",
    phone: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
    if (loginError) setLoginError("");
  };

  const validateForm = () => {
    const newErrors = {};
    if (contactMethod === "email") {
      if (!formData.email.trim()) newErrors.email = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(formData.email))
        newErrors.email = "Please enter a valid email";
    } else {
      if (!formData.phone.trim()) newErrors.phone = "Phone number is required";
      else if (!/^\+?[\d\s-()]{10,}$/.test(formData.phone))
        newErrors.phone = "Please enter a valid phone number";
    }
    if (!formData.password) newErrors.password = "Password is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    if (!validateForm()) return;

    setLoading(true);
    setLoginError("");

    const baseUrl = import.meta.env.VITE_API_BASE || "http://localhost:5000";
    try {
      const response = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          password: formData.password,
          [contactMethod]: formData[contactMethod],
        }),
      });

      if (!response.ok) {
        return setLoginError(
          response.status === 401
            ? "Invalid credentials. Please check and try again."
            : `Server error: ${response.status}`
        );
      }

      const data = await response.json();
      if (!data.token) return setLoginError("No token returned from server.");

      localStorage.setItem("token", data.token);

      // fetch user profile after login
      const profileRes = await fetch(`${baseUrl}/api/auth/profile`, {
        headers: { Authorization: `Bearer ${data.token}` },
      });
      const profile = await profileRes.json();

      if (!profile?.name) return setLoginError("Failed to fetch user profile.");

      // Call parent callback with username
      onLoginSuccess(profile.name);
    } catch (error) {
      console.error("Login error:", error);
      setLoginError("Cannot connect to server. Check if backend is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-br from-purple-900 via-purple-800 to-indigo-900">
      <AnimatedBackground />
      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="bg-white/10 backdrop-blur-lg rounded-3xl p-8 border border-white/20 w-full max-w-md animate-fade-in">
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-purple-400 to-indigo-500 rounded-full flex items-center justify-center animate-bounce">
              <img
                src={logo}
                alt="Logo"
                className="w-full h-full object-cover rounded-full"
              />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Vartaloop</h1>
            <p className="text-purple-200">Welcome back! Sign in to continue</p>
          </div>

          {/* Contact Method */}
          <div className="space-y-2 animate-slide-in mt-6">
            <label className="block text-purple-200 text-sm font-medium">
              Contact Method
            </label>
            <div className="flex bg-white/10 rounded-xl p-1">
              {["email", "phone"].map((method) => (
                <button
                  key={method}
                  onClick={() => setContactMethod(method)}
                  type="button"
                  className={`flex-1 flex items-center justify-center py-2 px-4 rounded-lg ${
                    contactMethod === method
                      ? "bg-purple-500 text-white"
                      : "text-purple-300 hover:text-white"
                  }`}
                >
                  {method === "email" ? (
                    <Mail className="w-4 h-4 mr-2" />
                  ) : (
                    <Phone className="w-4 h-4 mr-2" />
                  )}
                  {method.charAt(0).toUpperCase() + method.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Email or Phone */}
          <div className="space-y-2 animate-slide-in mt-6">
            <label className="block text-purple-200 text-sm font-medium">
              {contactMethod === "email" ? "Email Address" : "Phone Number"}
            </label>
            <div className="relative">
              {contactMethod === "email" ? (
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-purple-300 w-5 h-5" />
              ) : (
                <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-purple-300 w-5 h-5" />
              )}
              <input
                type={contactMethod === "email" ? "email" : "tel"}
                name={contactMethod}
                value={formData[contactMethod]}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none"
                placeholder={
                  contactMethod === "email"
                    ? "Enter your email"
                    : "Enter your phone number"
                }
              />
            </div>
            {errors[contactMethod] && (
              <p className="text-red-400 text-sm">{errors[contactMethod]}</p>
            )}
          </div>

          <PasswordInput
            label="Password"
            name="password"
            value={formData.password}
            onChange={handleInputChange}
            showPassword={showPassword}
            toggleShow={() => setShowPassword((prev) => !prev)}
            error={errors.password}
          />

          {loginError && (
            <p className="text-red-400 text-center mt-2">{loginError}</p>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            className={`mt-6 w-full ${
              loading ? "opacity-70 cursor-not-allowed" : ""
            } bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-purple-600 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 hover:shadow-lg animate-slide-in`}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

          <div className="mt-6 text-center animate-slide-in">
            <p className="text-purple-200">Don't have an account?</p>
            <button className="text-purple-300 hover:text-white font-semibold transition-colors duration-300">
              Sign Up
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

LoginPage.propTypes = {
  onLoginSuccess: PropTypes.func.isRequired,
};

export default LoginPage;
