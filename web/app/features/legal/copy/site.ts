import config from '#config' with { type: 'json' };

export interface LegalSite {
  name: string;
  url: string;
  owner: string;
  supportEmail: string;
  legal: {
    operator: string;
    effectiveDate: string;
  };
}

export const legalSite = config.site satisfies LegalSite;
