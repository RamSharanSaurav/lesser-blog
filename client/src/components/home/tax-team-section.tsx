import { CheckCircle2, UserRound, Zap } from "lucide-react";
import teamDavidImg from "@assets/team_david_clean.webp";
import teamVishweshImg from "@assets/team_vishwesh_clean.webp";
import teamJithendraImg from "@assets/team_jithendra_clean.webp";
import teamRobertImg from "@assets/team_robert_clean.webp";
import { COLUMN, DISPLAY, GUTTER, SectionIntro } from "./home-ui";

const teamMembers = [
  {
    id: "david",
    name: "David",
    credential: "CPA",
    experience: "8+ years experience",
    specialty: "Business tax planning & financial reporting",
    image: teamDavidImg,
  },
  {
    id: "vishwesh",
    name: "Vishwesh",
    credential: "CPA",
    experience: "10+ years experience",
    specialty: "RSU & equity taxation, complex returns",
    image: teamVishweshImg,
  },
  {
    id: "jithendra",
    name: "Jithendra",
    credential: "Enrolled Agent",
    experience: "6+ years experience",
    specialty: "Cross-border tax, FBAR & FATCA",
    image: teamJithendraImg,
  },
  {
    id: "robert",
    name: "Robert",
    credential: "Enrolled Agent",
    experience: "12+ years experience",
    specialty: "Tax resolution, wills & trusts",
    image: teamRobertImg,
  },
];

export function TaxTeamSection({
  headingId,
  testId,
  padding,
}: {
  headingId: string;
  testId: string;
  padding: string;
}) {
  return (
    <section id="team" className={`${GUTTER} ${padding} scroll-mt-[max(68px,calc(96*var(--fx)))]`} aria-labelledby={headingId} data-testid={testId}>
      <div className={`${COLUMN} flex flex-col gap-[clamp(32px,3.125vw,60px)]`}>
        <SectionIntro id={headingId} title={<>Built by <span className="text-[#28a291]">cross-border tax</span> professionals.</>}>
          <p>Our team understands both U.S. and Indian compliance frameworks.</p>
        </SectionIntro>
        <ul className="grid gap-[calc(32*var(--fx))] sm:grid-cols-2 xl:grid-cols-4">
          {teamMembers.map(({ id, image, name, credential, experience, specialty }) => (
            <li key={id} className={`overflow-hidden rounded-[calc(20*var(--fx))] bg-white shadow-[4px_4px_30px_rgba(0,0,0,0.08)]`}>
              <img src={image} alt={`${name}, ${credential} at Lesser Tax`} loading="lazy" className="aspect-[5/4] w-full object-cover object-[50%_30%] grayscale" />
              <div className="flex flex-col gap-4 p-[calc(32*var(--fx))]">
                <h3 className={`${DISPLAY} text-[length:max(19px,calc(32*var(--fx)))] leading-tight text-[#1d2826]`}>{name}</h3>
                <ul className="space-y-3 text-sm font-bold leading-6">
                  <li className="flex items-start gap-3"><UserRound className="mt-1 size-4 shrink-0 text-[#28a291]" aria-hidden="true" />{credential}</li>
                  <li className="flex items-start gap-3"><CheckCircle2 className="mt-1 size-4 shrink-0 text-[#28a291]" aria-hidden="true" />{experience}</li>
                  <li className="flex items-start gap-3"><Zap className="mt-1 size-4 shrink-0 text-[#28a291]" aria-hidden="true" />{specialty}</li>
                </ul>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

