// What a website pop-up already asked, written as the answers the Lesser app's
// onboarding asks later, so a visitor is not asked the same thing twice.
//
// The values are the app's own ids (lib/onboarding/constants.ts in the portal):
// country codes, "what do you need help with" slugs and "tell us about yourself"
// slugs. The portal accepts only ids it knows and ignores the rest, so a wrong
// id here is dropped, not saved. A change here needs the same change in the
// portal's lib/auth/signup-prefill.ts tests.

export interface SignupAnswers {
  /** Country codes for "Where do you pay taxes?", e.g. "US", "IN". */
  taxCountries?: string[];
  /** "What do you need help with?" slugs, e.g. "tax_filing". */
  needHelp?: string[];
  /** "Tell us about yourself" slugs, e.g. "business_owner". */
  profileDetails?: string[];
}

const BUSINESS: SignupAnswers = { needHelp: ["business_tax"], profileDetails: ["business_owner"] };

/** The onboarding answers a pop-up's choice already gives. Nothing when the pop-up asked nothing. */
export function signupAnswers(popup: "marketplace" | "business" | "offers", choice?: string): SignupAnswers | undefined {
  switch (popup) {
    case "marketplace":
      if (choice === "US tax filing") return { taxCountries: ["US"], needHelp: ["tax_filing"] };
      if (choice === "India tax filing") return { taxCountries: ["IN"], needHelp: ["india_tax_filing"] };
      if (choice === "Business taxes") return BUSINESS;
      return undefined;
    case "business":
      // Form 1120, 1120-S and 1065 are all business returns.
      return choice ? BUSINESS : undefined;
    case "offers":
      // "Your <employer> offer": the visitor works for a salary.
      return { profileDetails: ["employee_w2"] };
  }
}
