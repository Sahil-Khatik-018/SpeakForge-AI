import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { loginWithGoogle } = useAuth();

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      await loginWithGoogle(credentialResponse.credential);

      console.log("✅ SpeakForge Login Successful");
    } catch (error) {
      console.error(
        "❌ Login Failed:",
        error.response?.data || error.message
      );
    }
  };

  console.log("GOOGLE CLIENT ID:", import.meta.env.VITE_GOOGLE_CLIENT_ID);

  return (
    <main>
      <h1>SpeakForge AI</h1>

      <p>Build better communication through practice.</p>

      <GoogleLogin
        onSuccess={handleGoogleSuccess}
        onError={() => {
          console.error("❌ Google Login Failed");
        }}
      />
    </main>
  );
}

export default Login;