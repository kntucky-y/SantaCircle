import { LightString } from "@/components/art/light-string";
import { HeroCircle } from "@/components/landing/hero-circle";
import { NightScene } from "@/components/landing/night-scene";
import { Questions } from "@/components/landing/questions";
import { Reveal } from "@/components/landing/reveal";
import { Steps } from "@/components/landing/steps";
import { WhoSeesWhat } from "@/components/landing/who-sees-what";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ButtonLink } from "@/components/ui/button";

const HEADLINE = ["Everyone", "draws", "one", "name"];

export default function HomePage() {
  return (
    <>
      <SiteHeader>
        <ButtonLink href="/login" variant="plain">
          Sign in
        </ButtonLink>
      </SiteHeader>
      <LightString />
      <main className="mx-auto grid w-full max-w-5xl gap-24 overflow-x-clip px-4 pb-24 sm:px-6 md:gap-32">
        <section className="grid items-center gap-12 pt-6 md:min-h-[calc(100dvh-14rem)] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-6 md:pt-0">
          <div>
            <h1 className="text-[2.75rem] leading-[1.05] font-semibold sm:text-6xl">
              {HEADLINE.map((word, index) => (
                <span key={word} className="rise inline-block" style={{ animationDelay: `${index * 60}ms` }}>
                  {word}
                  {index < HEADLINE.length - 1 && " "}
                </span>
              ))}
            </h1>
            <p className="rise mt-6 max-w-prose text-lg text-muted" style={{ animationDelay: "160ms" }}>
              Run your Secret Santa from the group chat. Share one link, draw names together, and keep the secret even from yourself.
            </p>
            <div className="rise mt-8 flex flex-wrap gap-3" style={{ animationDelay: "240ms" }}>
              <ButtonLink href="/events/new" className="min-h-12 px-6 text-lg">
                Start a circle
              </ButtonLink>
              <ButtonLink href="#how" variant="plain" className="min-h-12 text-lg">
                See how it works
              </ButtonLink>
            </div>
          </div>
          <HeroCircle />
        </section>

        <section id="how" className="grid gap-12 md:gap-24">
          <Reveal className="md:text-center">
            <h2 className="text-3xl leading-tight font-semibold sm:text-4xl">From group chat to gift box</h2>
          </Reveal>
          <Steps />
        </section>

        <section>
          <WhoSeesWhat />
        </section>

        <section className="grid gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
          <Reveal>
            <h2 className="text-3xl leading-tight font-semibold sm:text-4xl">Good to know</h2>
          </Reveal>
          <Questions />
        </section>

        <NightScene />
      </main>
      <SiteFooter />
    </>
  );
}
