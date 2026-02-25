"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function SignInPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        setError("Email ou mot de passe incorrect");
      } else {
        router.push("/dashboard");
      }
    } catch (error) {
      setError("Une erreur est survenue");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Panneau gauche - Branding */}
      <motion.div
        initial={{ x: -100, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-afg-navy via-afg-navy to-[#000842] relative overflow-hidden"
      >
        {/* Motif de fond animé */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-96 h-96 bg-afg-green rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-afg-green rounded-full blur-3xl animate-pulse delay-1000" />
        </div>

        <div className="relative z-10 flex flex-col justify-center px-16 text-white">
          {/* Logo placeholder */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mb-12"
          >
            <div className="w-48 h-24 bg-white/10 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-white/20">
              <span className="text-3xl font-bold">AFG BANK</span>
            </div>
          </motion.div>

          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-5xl font-bold mb-6 leading-tight"
          >
            Gestion des
            <br />
            <span className="text-afg-green">Comptes Bancaires</span>
          </motion.h1>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="text-xl text-gray-300 leading-relaxed"
          >
            Plateforme sécurisée pour l'enregistrement et la consultation des
            données clients AFG Bank
          </motion.p>

          {/* Statistiques */}
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="mt-16 grid grid-cols-3 gap-8"
          >
            <div className="text-center">
              <div className="text-4xl font-bold text-afg-green mb-2">24/7</div>
              <div className="text-sm text-gray-400">Disponibilité</div>
            </div>
            <div className="text-center border-x border-white/10">
              <div className="text-4xl font-bold text-afg-green mb-2">100%</div>
              <div className="text-sm text-gray-400">Sécurisé</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-afg-green mb-2">∞</div>
              <div className="text-sm text-gray-400">Données</div>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Panneau droit - Formulaire */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <motion.div
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          {/* Logo mobile */}
          <div className="lg:hidden mb-8 text-center">
            <div className="inline-block w-32 h-16 bg-afg-navy rounded-lg flex items-center justify-center">
              <span className="text-xl font-bold text-white">AFG BANK</span>
            </div>
          </div>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <h2 className="text-3xl font-bold text-afg-navy mb-2">Connexion</h2>
            <p className="text-gray-600 mb-8">
              Accédez à votre espace sécurisé
            </p>
          </motion.div>

          <motion.form
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            onSubmit={handleSubmit}
            className="space-y-6"
          >
            {error && (
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="bg-afg-red/10 border border-afg-red/30 text-afg-red px-4 py-3 rounded-lg text-sm"
              >
                {error}
              </motion.div>
            )}

            <div>
              <label htmlFor="email" className="label">
                Adresse email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="votre.email@afgbank.com"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="label">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
                required
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-afg-green border-gray-300 rounded focus:ring-afg-green"
                />
                <span className="ml-2 text-gray-700">Se souvenir de moi</span>
              </label>
              <a
                href="#"
                className="text-afg-navy hover:text-afg-green font-medium transition-colors"
              >
                Mot de passe oublié ?
              </a>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary relative overflow-hidden group"
            >
              <span className="relative z-10">
                {isLoading ? "Connexion..." : "Se connecter"}
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-afg-green to-[#009900] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </button>
          </motion.form>

          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="mt-8 text-center text-sm text-gray-600"
          >
            <p>© 2024 AFG Bank. Tous droits réservés.</p>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
