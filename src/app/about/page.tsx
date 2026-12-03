import { prisma } from "@/lib/prisma";
import { getActiveSponsors } from "@/lib/sponsors";
import { theme } from "@/lib/theme";
import { SponsorLogo } from "@/components/SponsorLogo";

export const dynamic = "force-dynamic";

/** Per Julie's request: About the Artist, About Rescue Brew, Sponsors
 * (clickable logos), Second Chance Pet Adoptions. The Sponsors section
 * below is real, live data from the same source the homepage uses. The
 * other three sections are placeholders on purpose — DECISIONS.md already
 * flags these as blocked on real copy from the client, and writing
 * biographical/organizational text about real people or the nonprofit
 * without their actual words isn't something to guess at. */
export default async function AboutPage() {
  const contest = await prisma.contest.findFirst({ orderBy: { startsAt: "desc" } });
  const sponsors = contest
    ? await getActiveSponsors(contest.id)
    : { featured: [], supporter: [] };
  const hasSponsors = sponsors.featured.length > 0 || sponsors.supporter.length > 0;

  return (
    <main className="bg-brand-accent px-6 py-16">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-10 text-center text-4xl font-extrabold tracking-tight text-brand-primary-dark">
          About
        </h1>

        <AboutSection title="About the Artist" />
        <AboutSection title="About Rescue Brew" />

        <section className="mb-12">
          <h2 className="mb-4 text-xl font-semibold text-brand-primary-dark">Sponsors</h2>
          {hasSponsors ? (
            <div className="rounded-xl border border-neutral-200 bg-white p-6">
              {sponsors.featured.length > 0 && (
                <div className="mb-4 flex flex-wrap items-center justify-center gap-8">
                  {sponsors.featured.map((sponsor) => (
                    <SponsorLogo
                      key={sponsor.id}
                      name={sponsor.name}
                      logoUrl={sponsor.logoUrl}
                      linkUrl={sponsor.linkUrl}
                      size={140}
                    />
                  ))}
                </div>
              )}
              {sponsors.supporter.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-6">
                  {sponsors.supporter.map((sponsor) => (
                    <SponsorLogo
                      key={sponsor.id}
                      name={sponsor.name}
                      logoUrl={sponsor.logoUrl}
                      linkUrl={sponsor.linkUrl}
                      size={96}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-neutral-500">
              Sponsor logos will appear here once they&rsquo;re added in Admin &rarr; Sponsors.
            </p>
          )}
        </section>

        <section>
          <h2 className="mb-4 text-xl font-semibold text-brand-primary-dark">Second Chance Pet Adoptions</h2>
          <p className="text-sm text-neutral-600">
            Every entry fee and every vote in this contest is a donation to{" "}
            <a
              href={theme.org.website}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-brand-primary underline-offset-2 hover:underline"
            >
              {theme.org.name}
            </a>
            .
          </p>
        </section>
      </div>
    </main>
  );
}

function AboutSection({ title }: { title: string }) {
  return (
    <section className="mb-12">
      <h2 className="mb-4 text-xl font-semibold text-brand-primary-dark">{title}</h2>
      <p className="rounded-xl border border-dashed border-neutral-300 bg-white/60 p-6 text-sm italic text-neutral-400">
        Content coming soon.
      </p>
    </section>
  );
}
