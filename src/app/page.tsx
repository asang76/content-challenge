import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MapPin, Users, Sparkles, Clapperboard } from "lucide-react";

export default async function LandingPage() {
  const session = await getServerSession(authOptions);

  return (
    <div className="flex flex-col min-h-screen">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative container py-20 md:py-32 text-center space-y-6 overflow-hidden">
          <div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 -z-10 h-[32rem] w-[32rem] -translate-x-1/2 -translate-y-1/3 rounded-full bg-primary/20 blur-3xl dark:bg-primary/25"
          />
          <span className="inline-flex items-center gap-2 rounded-full border px-4 py-1 text-sm text-muted-foreground">
            <Sparkles className="h-4 w-4 text-primary" /> AI-powered challenge ideas
          </span>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight max-w-3xl mx-auto">
            Never run out of content challenge ideas again
          </h1>
          <p className="text-lg text-muted-foreground max-w-xl mx-auto">
            Tell us where you are, who&apos;s filming, and what kind of challenge you want.
            Our AI agent designs a unique, location-aware challenge built for your next video.
          </p>
          <div className="flex justify-center gap-3">
            {session ? (
              <Button size="lg" asChild>
                <Link href="/dashboard">Go to Dashboard</Link>
              </Button>
            ) : (
              <GoogleSignInButton size="lg">Sign In to Get Started</GoogleSignInButton>
            )}
            <Button size="lg" variant="outline" asChild>
              <Link href="/dashboard">Generate a Challenge</Link>
            </Button>
          </div>
        </section>

        {/* Overview */}
        <section className="container pb-24 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="space-y-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent">
                <MapPin className="h-5 w-5 text-accent-foreground" />
              </span>
              <CardTitle className="text-lg">Location-Aware</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Challenges account for local culture, attractions, and whether you&apos;re
              filming in a city, suburb, or the countryside.
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="space-y-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent">
                <Users className="h-5 w-5 text-accent-foreground" />
              </span>
              <CardTitle className="text-lg">Built for Your Crew</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Solo creator or a large group — challenges are tailored to your participant
              count and group dynamics.
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="space-y-3">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-accent">
                <Clapperboard className="h-5 w-5 text-accent-foreground" />
              </span>
              <CardTitle className="text-lg">Content-Ready</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              Every challenge includes steps, difficulty variations, and a &quot;why it
              works&quot; note so you know exactly why it&apos;ll land.
            </CardContent>
          </Card>
        </section>
      </main>

      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        Challenge Generator — built for content creators.
      </footer>
    </div>
  );
}
