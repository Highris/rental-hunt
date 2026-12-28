import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import AuthLayout from "../components/auth/AuthLayout.jsx";
import "./AuthForm.css";

const CODE_LENGTH = 6;

export default function VerifyOtpPage() {
  const { verifyOtp, pendingVerification } = useAuth();
  const navigate = useNavigate();
  const [digits, setDigits] = useState(Array(CODE_LENGTH).fill(""));
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const inputsRef = useRef([]);

  function handleChange(index, value) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = digit;
    setDigits(next);
    if (digit && index < CODE_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function handleKeyDown(index, e) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const user = await verifyOtp(digits.join(""));
      navigate(`/dashboard/${user.role}`, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="Almost there"
      title="Verify your phone"
      subtitle={
        pendingVerification?.identifier
          ? `Enter the 6-digit code we sent to ${pendingVerification.identifier}.`
          : "Enter the 6-digit code sent to your phone."
      }
    >
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="otp-inputs">
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (inputsRef.current[i] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(i, e.target.value)}
              onKeyDown={(e) => handleKeyDown(i, e)}
            />
          ))}
        </div>

        {error && <p className="auth-error">{error}</p>}

        <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
          {submitting ? "Verifying…" : "Verify & Continue"}
        </button>

        <button type="button" className="auth-resend" onClick={() => console.log("Resend OTP")}>
          Didn't get a code? Resend
        </button>
      </form>
    </AuthLayout>
  );
}
