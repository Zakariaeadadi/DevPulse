import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";

function VerifyEmail() {

  const [searchParams] = useSearchParams();
  const verificationStarted = useRef(false);
  const [message, setMessage] = useState("Vérification de votre adresse email...");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (verificationStarted.current) return;
    verificationStarted.current = true;

    const token = searchParams.get("token");

    if (!token) {
      setMessage("Lien de vérification invalide.");
      return;
    }

    axios
      .post("http://localhost:8080/api/auth/verify-email", null, {
        params: { token },
      })
      .then((response) => {
        setMessage(response.data);
        setSuccess(true);
      })
      .catch((error) => {
        setMessage(
          error.response?.data?.message || "La vérification a échoué."
        );
      });
  }, [searchParams]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center p-8">
        <h1 className="text-2xl font-bold mb-4">
          Vérification de l'email
        </h1>
        <p className={success ? "text-green-600" : "text-red-600"}>
          {message}
        </p>
      </div>
    </div>
  );
}

export default VerifyEmail;