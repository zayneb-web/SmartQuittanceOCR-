// Company logo mapping configuration
export const COMPANY_LOGOS = {
  // Abshore (default)
  abshore: {
    name: "Abshore",
    logo: "abshore.png",
    displayName: "Abshore",
  },

  // UPCAR
  upcar: {
    name: "UPCAR Assurances",
    logo: "unnamed.png",
    displayName: "UPCAR",
  },

  // Maghrebia
  maghrebia: {
    name: "Maghrebia",
    logo: "téléchargement.jpeg",
    displayName: "Maghrebia",
  },

  // Zitouna Takaful
  zitouna: {
    name: "Zitouna Takaful",
    logo: "logo_ZT_.png",
    displayName: "ZITOUNA TAKAFUL",
  },

  // Star Assurances
  star: {
    name: "Star Assurances",
    logo: "Star-assurance.png",
    displayName: "STAR ASSURANCES",
  },

  // Carte Assurances
  carte: {
    name: "Carte Assurances",
    logo: "new logo.png",
    displayName: "CARTE ASSURANCES",
  },

  // El Amana Takaful
  "el amana": {
    name: "El Amana Takaful",
    logo: "images (3).png",
    displayName: "El Amana Takaful",
  },

  // Alternative names for El Amana
  elamana: {
    name: "El Amana Takaful",
    logo: "images (3).png",
    displayName: "El Amana Takaful",
  },
};

// Function to get company logo based on company/agency name
export const getCompanyLogo = (companyName) => {
  if (!companyName) return COMPANY_LOGOS.abshore.logo;

  const normalizedName = companyName.toLowerCase().trim();

  // Check for exact matches first
  for (const [key, company] of Object.entries(COMPANY_LOGOS)) {
    if (normalizedName.includes(key)) {
      return company.logo;
    }
  }

  // Check for partial matches
  if (normalizedName.includes("upcar")) {
    return COMPANY_LOGOS.upcar.logo;
  } else if (normalizedName.includes("maghrebia")) {
    return COMPANY_LOGOS.maghrebia.logo;
  } else if (normalizedName.includes("zitouna")) {
    return COMPANY_LOGOS.zitouna.logo;
  } else if (normalizedName.includes("star")) {
    return COMPANY_LOGOS.star.logo;
  } else if (normalizedName.includes("carte")) {
    return COMPANY_LOGOS.carte.logo;
  } else if (
    normalizedName.includes("el amana") ||
    normalizedName.includes("elamana")
  ) {
    return COMPANY_LOGOS["el amana"].logo;
  }

  // Default to Abshore
  return COMPANY_LOGOS.abshore.logo;
};

// Function to get company display name
export const getCompanyDisplayName = (companyName) => {
  if (!companyName) return COMPANY_LOGOS.abshore.displayName;

  const normalizedName = companyName.toLowerCase().trim();

  for (const [key, company] of Object.entries(COMPANY_LOGOS)) {
    if (normalizedName.includes(key)) {
      return company.displayName;
    }
  }

  // Check for partial matches
  if (normalizedName.includes("upcar")) {
    return COMPANY_LOGOS.upcar.displayName;
  } else if (normalizedName.includes("maghrebia")) {
    return COMPANY_LOGOS.maghrebia.displayName;
  } else if (normalizedName.includes("zitouna")) {
    return COMPANY_LOGOS.zitouna.displayName;
  } else if (normalizedName.includes("star")) {
    return COMPANY_LOGOS.star.displayName;
  } else if (normalizedName.includes("carte")) {
    return COMPANY_LOGOS.carte.displayName;
  } else if (
    normalizedName.includes("el amana") ||
    normalizedName.includes("elamana")
  ) {
    return COMPANY_LOGOS["el amana"].displayName;
  }

  // Default to Abshore
  return COMPANY_LOGOS.abshore.displayName;
};
