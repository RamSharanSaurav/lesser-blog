// Content of /tools/tax-glossary: the US and India tax terms Lesser Tax
// customers run into, in plain words. Plain data, shared by the page and its
// DefinedTermSet structured data in shared/page-meta.ts.
//
// General US tax knowledge, written for learning. A CPA should check any
// change to the numbers here (22% withholding, $10,000 FBAR limit).

export interface GlossaryLink {
  href: string;
  text: string;
}

export interface GlossaryTerm {
  id: string;
  term: string;
  /** The full name when `term` is an acronym or form number. */
  full?: string;
  /** One-line meaning. */
  short: string;
  /** The longer explanation, told through one example person, Priya. */
  details: string[];
  links?: GlossaryLink[];
}

export interface GlossaryGroup {
  id: string;
  title: string;
  lead: string;
  terms: GlossaryTerm[];
}

const blog = (slug: string) => `/blog/${slug}`;

export const GLOSSARY_PATH = "/tools/tax-glossary";

export const GLOSSARY: GlossaryGroup[] = [
  {
    id: "stock-pay",
    title: "Stock pay",
    lead: "Shares and options that tech companies give as part of pay.",
    terms: [
      {
        id: "rsu",
        term: "RSU",
        full: "Restricted Stock Unit",
        short: "Company shares given as pay. They count as salary on the day they vest.",
        details: [
          "When Priya joins, the company promises her shares, say 400. This is the grant. She owns nothing yet.",
          "If she leaves before they vest, the unvested shares disappear. That is the \"restricted\" part.",
          "On the vest day, the market value of the shares is taxed like salary. If 25 shares vest at $200 each, $5,000 is added to her taxable pay that day, even if she sells nothing.",
          "If she sells later at a higher price, only the rise since the vest day is taxed again, as a capital gain.",
        ],
        links: [
          { href: "/tools/rsu-calculator", text: "Work out the tax on your RSUs" },
          { href: blog("rsu-taxes-h1b-2026"), text: "RSU taxes on H-1B" },
        ],
      },
      {
        id: "vest",
        term: "Vest",
        short: "The moment something promised to you becomes fully yours.",
        details: [
          "The condition is usually staying employed.",
          "A common schedule is four years, with nothing for the first year (the \"cliff\"), then a slice every three months.",
          "Each slice that is released has vested: the shares are hers and she can sell them.",
        ],
      },
      {
        id: "grant",
        term: "Grant",
        short: "The company's promise of shares or options, with conditions.",
        details: ["Made when she joins or gets a raise. Nothing is hers until it vests."],
      },
      {
        id: "capital-gain",
        term: "Capital gain",
        short: "Profit on an investment when you sell it for more than it was worth.",
        details: ["For RSUs, it is the rise in price between the vest day and the sale day."],
        links: [{ href: "/tax-ticker", text: "See the tax if you sell a stock today" }],
      },
      {
        id: "stock-option",
        term: "Stock option",
        short: "The right to buy a company share at a fixed price.",
        details: [
          "The fixed price is the strike price, set on the grant day.",
          "An option is not a share until you use it.",
        ],
      },
      {
        id: "exercise",
        term: "Exercise",
        short: "Using an option: paying the strike price to get the share.",
        details: ["If the strike is $10 and the share is now worth $50, the $40 difference is called the spread."],
      },
      {
        id: "nso",
        term: "NSO",
        full: "Non-qualified stock option",
        short: "A stock option whose spread is taxed as salary.",
        details: ["The spread is taxed as salary on the day she exercises."],
        links: [{ href: blog("nsos-h-1b-tax-at-exercise-after-move"), text: "NSOs on H-1B: tax at exercise" }],
      },
      {
        id: "iso",
        term: "ISO",
        full: "Incentive stock option",
        short: "A stock option with no regular tax when you exercise it.",
        details: [
          "If she holds the shares long enough, the profit gets the lower capital gains rate.",
          "The catch: the spread counts under AMT, so she can owe tax on shares she has not sold.",
        ],
        links: [{ href: blog("iso-amt-leaving-us-2026"), text: "ISO exercises, AMT and leaving the U.S." }],
      },
      {
        id: "amt",
        term: "AMT",
        full: "Alternative Minimum Tax",
        short: "A second, parallel way of working out your tax.",
        details: ["ISO spreads count under it, which is how ISO holders can get a tax bill without selling."],
      },
    ],
  },
  {
    id: "paying-tax",
    title: "Paying tax",
    lead: "How tax is collected during the year and settled in April.",
    terms: [
      {
        id: "irs",
        term: "IRS",
        full: "Internal Revenue Service",
        short: "The US federal tax agency.",
        details: ["It collects federal tax. Most states also have their own tax agency and their own tax."],
      },
      {
        id: "withholding",
        term: "Withholding",
        short: "Tax your employer takes from each paycheck and sends to the IRS in advance.",
        details: ["The US collects tax during the year, not at the end. Her employer estimates her tax and sends it for her."],
        links: [{ href: "/tools/tax-estimator", text: "Check if your withholding is enough" }],
      },
      {
        id: "w-2",
        term: "W-2",
        short: "The yearly form from your employer showing your pay and the tax already taken out.",
        details: ["A one-page form she gets each January. Total pay includes vested RSUs."],
      },
      {
        id: "tax-return",
        term: "Tax return",
        full: "Form 1040",
        short: "The yearly form where you work out your real tax.",
        details: [
          "Filing is sending it in, due around 15 April.",
          "If more was withheld than her real tax, she gets a refund.",
          "If less was withheld, she pays the balance due.",
        ],
      },
      {
        id: "rsu-withholding-gap",
        term: "RSU withholding gap",
        short: "The surprise tax bill in April on stock pay.",
        details: [
          "Employers usually withhold a flat 22% on RSUs.",
          "A high earner's real rate on that income can be well above that, so the shortfall shows up in April.",
        ],
        links: [{ href: "/tools/rsu-calculator", text: "See your RSU withholding gap" }],
      },
      {
        id: "estimated-payments",
        term: "Estimated payments",
        short: "Payments you send the IRS yourself, four times a year.",
        details: ["They cover income that withholding misses. Skipping them when required leads to a penalty."],
      },
    ],
  },
  {
    id: "who-does-the-work",
    title: "Who does the work",
    lead: "The two licences that let someone prepare your return and speak to the IRS for you.",
    terms: [
      {
        id: "cpa",
        term: "CPA",
        full: "Certified Public Accountant",
        short: "An accountant licensed by a US state.",
        details: [
          "Has passed a national exam. Covers tax, accounting and business finance.",
          "Can prepare returns and speak to the IRS for a client.",
        ],
        links: [{ href: "/dashboard/tax-experts", text: "Meet Lesser Tax CPAs" }],
      },
      {
        id: "ea",
        term: "EA",
        full: "Enrolled Agent",
        short: "A tax specialist licensed directly by the IRS.",
        details: [
          "Narrower than a CPA, but focused entirely on tax.",
          "Can prepare returns and speak to the IRS for a client.",
        ],
      },
    ],
  },
  {
    id: "visa-status",
    title: "Visa status",
    lead: "Why your immigration status changes what the US taxes.",
    terms: [
      {
        id: "h-1b",
        term: "H-1B",
        short: "A temporary work visa tied to an employer.",
        details: ["Most H-1B workers spend enough days in the US to count as US tax residents."],
      },
      {
        id: "green-card",
        term: "Green card",
        short: "Permanent residency in the US.",
        details: ["Green card holders are US tax residents."],
      },
      {
        id: "us-tax-resident",
        term: "US tax resident",
        short: "Someone the US taxes on income from everywhere in the world.",
        details: [
          "You become one with a green card, or by spending enough days in the country.",
          "Once resident, the US taxes income from everywhere, including India.",
        ],
        links: [{ href: blog("nri-india-income-us-tax-return"), text: "Do I report India income on my U.S. return?" }],
      },
    ],
  },
  {
    id: "india-side",
    title: "India side",
    lead: "Money and accounts in India that the US wants reported.",
    terms: [
      {
        id: "fbar",
        term: "FBAR",
        full: "Foreign Bank Account Report (FinCEN Form 114)",
        short: "A yearly report of your bank and financial accounts outside the US.",
        details: [
          "Required if all of them added together went above $10,000 at any point in the year.",
          "It is filed with FinCEN, part of the US Treasury, not with the tax return.",
          "It is only a report, with no tax due, but the penalties for skipping it are heavy.",
        ],
        links: [{ href: blog("fbar-form-8938-indian-accounts"), text: "FBAR and Form 8938 for Indian bank accounts" }],
      },
      {
        id: "fatca",
        term: "FATCA",
        full: "Form 8938",
        short: "A second report of foreign assets, filed with your tax return.",
        details: ["It has higher limits than FBAR. Many people must file both."],
      },
      {
        id: "pfic",
        term: "PFIC",
        full: "Passive Foreign Investment Company",
        short: "The US category that Indian mutual funds fall into.",
        details: [
          "Gains are taxed at harsh rates, with extra paperwork (Form 8621).",
          "This surprises many people running monthly SIPs.",
        ],
        links: [{ href: blog("form-8621-indian-mutual-funds-file-it-costs"), text: "Form 8621 for Indian mutual funds" }],
      },
      {
        id: "nri",
        term: "NRI",
        full: "Non-Resident Indian",
        short: "India's label for an Indian citizen living abroad.",
        details: ["It changes how India taxes them."],
        links: [{ href: "/nris", text: "US and India tax filing for NRIs" }],
      },
      {
        id: "itr",
        term: "ITR",
        full: "Income Tax Return (India)",
        short: "The Indian income tax return.",
        details: ["Priya may need one for rent, interest or gains in India, alongside her US return."],
        links: [{ href: "/marketplace", text: "File your India tax return" }],
      },
    ],
  },
];

export const GLOSSARY_COUNT = GLOSSARY.reduce((n, g) => n + g.terms.length, 0);
