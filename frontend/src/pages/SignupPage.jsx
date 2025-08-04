import React, { useState } from "react";
import { Mail, Phone, User } from "lucide-react";
import PasswordInput from "../components/PasswordInput";
import logo from "../assets/images/Vartalooplogo.png";
import AnimatedBackground from "../components/AnimateBackground";
import { useNavigate } from "react-router-dom";

const SignupPage = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [contactMethod, setContactMethod] = useState("email");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [signupSuccess, setSignupSuccess] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";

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
    else if (formData.password.length < 6)
      newErrors.password = "Password must be at least 6 characters";

    if (formData.password !== formData.confirmPassword)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    const baseUrl = import.meta.env.VITE_API_BASE;
    const endpoint = `${baseUrl}/api/auth/signup`;

    const payload = {
      name: formData.name,
      password: formData.password,
      [contactMethod]: formData[contactMethod],
    };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        alert(data.msg || "Signup failed");
        return;
      }

      setSignupSuccess(true);
      setTimeout(() => {
        navigate("/login");
      }, 2500);
    } catch (error) {
      console.error("Signup error:", error);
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
            <p className="text-purple-200">
              Create your account to get started
            </p>
          </div>

          {/* Full Name */}
          <div className="space-y-2 animate-slide-in">
            <label className="block text-purple-200 text-sm font-medium">
              Full Name
            </label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-purple-300 w-5 h-5" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-purple-300 focus:outline-none"
                placeholder="Enter your full name"
              />
            </div>
            {errors.name && (
              <p className="text-red-400 text-sm">{errors.name}</p>
            )}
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

          <PasswordInput
            label="Confirm Password"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            showPassword={showPassword}
            toggleShow={() => setShowPassword((prev) => !prev)}
            error={errors.confirmPassword}
          />

          <button
            onClick={handleSignup}
            className="mt-6 w-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-purple-600 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105 hover:shadow-lg animate-slide-in"
          >
            Create Account
          </button>

          {signupSuccess && (
            <p className="text-green-400 text-center mt-4 animate-slide-in">
              🎉 Signup successful! Redirecting to login...
            </p>
          )}

          <div className="mt-6 text-center animate-slide-in">
            <p className="text-purple-200">Already have an account?</p>
            <button
              onClick={() => navigate("/login")}
              className="text-purple-300 hover:text-white font-semibold transition-colors duration-300"
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
