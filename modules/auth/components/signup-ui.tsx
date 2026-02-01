"use client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useSession, useSignUp } from "@clerk/nextjs";
import { OAuthStrategy } from "@clerk/types";
import { AtomIcon, GithubIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { useEffect, useState } from "react";

export const SignupUI = () => {
    const { signUp } = useSignUp();
    const [isLoading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const { session } = useSession();

    useEffect(() => {
        if (session) {
            redirect("/dashboard");
        }
    });

    const signUpWith = (strategy: OAuthStrategy) => {
        setLoading(true);
        setError("");
        return signUp
            ?.authenticateWithRedirect({
                strategy,
                redirectUrl: "/sign-in/continue",
                redirectUrlComplete: "/dashboard",
            })
            .then((res) => {
                console.log(res);
            })
            .catch((err) => {
                setError(err.errors[0].message);
                setLoading(false);
                console.log(err.errors);
                console.error(err, null, 2);
            });
    };

    return (
        <div className="bg-black flex w-full min-h-screen flex-col items-center justify-center gap-6 p-6 md:p-10">
            <div className="flex flex-col md:flex-row w-full  gap-6 rounded-xl shadow-lg overflow-hidden">
                {/* Left Section */}
                <div className="flex flex-col justify-center flex-1  p-6 md:p-10 gap-6">
                    <div className="flex items-center gap-3 mb-8">
                        <AtomIcon size={64} className="text-blue-500" />
                        <span className="font-extrabold text-5xl text-blue-500">
                            Code Pilot
                        </span>
                    </div>
                    <div className="space-y-6">
                        <h1 className="text-white text-4xl md:text-5xl font-bold leading-tight">
                            Automated reviews that feel human —
                            <br /> but scale infinitely.
                        </h1>
                        <p className="text-gray-400 text-lg">
                            Supercharge your team to ship faster with the most
                            advanced AI code reviews.
                        </p>
                    </div>
                </div>

                {/* Right Section */}
                <div className="flex flex-col justify-center flex-1 p-8 md:p-12 gap-10">
                    <div className="space-y-3">
                        <h2 className="text-5xl md:text-5xl text-white font-bold">
                            Welcome to Code Audit!
                        </h2>
                        <p className="text-slate-400">
                            Create your account using following provider
                        </p>
                    </div>

                    <div className="flex flex-col gap-6">
                        {error && (
                            <Alert variant="destructive">
                                <AlertTitle>Error</AlertTitle>
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                        <Button
                            onClick={() => signUpWith("oauth_github")}
                            disabled={isLoading}
                            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-semibold flex items-center justify-center gap-3 transition-all duration-200"
                        >
                            {isLoading ? (
                                <span className="animate-spin border-2 border-white border-t-transparent rounded-full w-5 h-5" />
                            ) : (
                                <GithubIcon size={28} />
                            )}
                            {isLoading
                                ? "Signing up..."
                                : "Sign up with GitHub"}
                        </Button>
                        <div id="clerk-captcha" />

                        <div
                            className={`text-center text-white ${
                                isLoading ? "pointer-events-none" : ""
                            }`}
                        >
                            <p>
                                <Link href="/login">
                                    Already have an{" "}
                                    <span className="font-bold text-blue-500">
                                        account
                                    </span>
                                    ?{" "}
                                    <span className="text-blue-500 font-medium cursor-pointer hover:underline">
                                        Login
                                    </span>
                                </Link>
                            </p>
                            <p className="mt-2">
                                <span className="text-blue-500 font-medium cursor-pointer hover:underline">
                                    Self-hosted service
                                </span>
                            </p>
                        </div>
                    </div>

                    <Separator className="bg-gray-700" />
                </div>
            </div>
        </div>
    );
};
