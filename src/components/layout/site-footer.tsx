import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import { Container } from "@/components/shared/container";
import { Logo } from "@/components/shared/logo";
import {
  FacebookIcon,
  GitHubIcon,
  LinkedInIcon,
  XLogoIcon,
} from "@/components/shared/icons";
import { NAV_LINKS } from "@/components/layout/nav-links";
import { getCopyrightYear } from "@/lib/site";

const CONTACT = {
  email: "hello@mentorlagbe.com",
  phone: "+880 1700-000000",
  phoneHref: "tel:+8801700000000",
  location: "Dhanmondi, Dhaka 1205, Bangladesh",
};

const ACCOUNT_LINKS = [
  { label: "Sign In", href: "/sign-in" },
  { label: "Sign Up", href: "/sign-up" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Update Profile", href: "/dashboard/profile" },
];

const SOCIALS = [
  { label: "MentorLagbe on X", href: "https://x.com/mentorlagbe", Icon: XLogoIcon },
  {
    label: "MentorLagbe on Facebook",
    href: "https://facebook.com/mentorlagbe",
    Icon: FacebookIcon,
  },
  {
    label: "MentorLagbe on LinkedIn",
    href: "https://linkedin.com/company/mentorlagbe",
    Icon: LinkedInIcon,
  },
  { label: "MentorLagbe on GitHub", href: "https://github.com/mentorlagbe", Icon: GitHubIcon },
];

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { label: string; href: string }[];
}) {
  return (
    <nav aria-label={title} className="space-y-4">
      <h3 className="font-heading text-sm font-semibold tracking-wide text-foreground">
        {title}
      </h3>
      <ul className="space-y-2.5">
        {links.map((link) => (
          <li key={`${title}-${link.href}`}>
            <Link
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export async function SiteFooter() {
  const year = await getCopyrightYear();

  return (
    <footer className="border-t border-border/70 bg-muted/30">
      <Container className="py-12 lg:py-16">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {/* Brand + socials */}
          <div className="space-y-5 sm:col-span-2 lg:col-span-1">
            <Logo size="lg" />

            <div className="space-y-1.5">
              <p className="font-heading text-sm font-semibold text-foreground">
                Find the right tutor, faster.
              </p>
              <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
                Bangladesh&apos;s tuition marketplace — post what you need, get matched
                with verified tutors, and manage everything from one dashboard.
              </p>
            </div>

            <ul className="flex flex-wrap items-center gap-2">
              {SOCIALS.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-background text-muted-foreground transition-colors outline-none hover:border-primary/30 hover:bg-primary/10 hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    <Icon className="size-4" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <FooterColumn title="Explore" links={NAV_LINKS} />
          <FooterColumn title="Account" links={ACCOUNT_LINKS} />

          {/* Contact */}
          <div className="space-y-4">
            <h3 className="font-heading text-sm font-semibold tracking-wide text-foreground">
              Contact
            </h3>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li>
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="inline-flex items-start gap-2.5 transition-colors hover:text-primary"
                >
                  <Mail className="mt-0.5 size-4 shrink-0" />
                  {CONTACT.email}
                </a>
              </li>
              <li>
                <a
                  href={CONTACT.phoneHref}
                  className="inline-flex items-start gap-2.5 transition-colors hover:text-primary"
                >
                  <Phone className="mt-0.5 size-4 shrink-0" />
                  {CONTACT.phone}
                </a>
              </li>
              <li className="inline-flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0" />
                <span>{CONTACT.location}</span>
              </li>
            </ul>
          </div>
        </div>
      </Container>

      <div className="border-t border-border/70">
        <Container className="flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} MentorLagbe. All rights reserved.</p>
          <p className="sm:text-right">
            Built for students, tutors &amp; guardians across Bangladesh.
          </p>
        </Container>
      </div>
    </footer>
  );
}
