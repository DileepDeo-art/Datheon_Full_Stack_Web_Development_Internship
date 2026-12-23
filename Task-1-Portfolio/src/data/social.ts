export interface SocialLinks {
  github: {
    url: string;
    username: string;
    label: string;
    configured: true;
  };
  linkedin: {
    url: string;
    handleLabel: string;
    label: string;
    configured: true;
  };
  email: {
    address: string;
    label: string;
    configured: true;
  };
}

/**
 * Verified personal social & contact registry for Dileep Prasad Deo — DILEEP.DEO.
 */
export const social: SocialLinks = {
  github: {
    url: 'https://github.com/DileepDeo-art',
    username: 'DileepDeo-art',
    label: 'GitHub',
    configured: true,
  },
  linkedin: {
    url: 'https://www.linkedin.com/in/dileep-prasad-deo-3380103a8/',
    handleLabel: 'in/dileep-prasad-deo-3380103a8',
    label: 'LinkedIn',
    configured: true,
  },
  email: {
    address: 'dileepdeo2006@gmail.com',
    label: 'Email',
    configured: true,
  },
};
