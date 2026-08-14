import React, { createContext, useContext, useEffect, useState } from "react";

const DEFAULT_CONFIG = {
  pricing: {
    headline: "Flexible plans for every team",
    description: "Customize pricing, billing cycles, and feature tiers from this editor.",
    price: "₹699",
    buttonLabel: "Start Free Trial",
    features: "Unlimited projects, Team analytics, Priority support, AI assistance",
    plans: [
      {
        id: "trial",
        name: "Try For Free",
        badge: "Autopay trial",
        priceMonthly: "₹2",
        priceYearly: "₹2",
        cadenceMonthly: "/ week",
        cadenceYearly: "/ week",
        description: "Free for 1 week with a refundable ₹2 Autopay setup hold.",
        features: ["7-day free trial", "₹2 refundable setup", "Autopay onboarding"],
        buttonLabel: "Start 7-Day Trial",
        featured: false,
      },
      {
        id: "starter",
        name: "Starter",
        badge: "For lean teams",
        priceMonthly: "₹399",
        priceYearly: "₹4,070",
        cadenceMonthly: "/ month",
        cadenceYearly: "/ year",
        description: "Core messaging and basic support tools.",
        features: ["Shared workspace", "Messaging tools", "Basic analytics"],
        buttonLabel: "Choose Starter",
        featured: false,
      },
      {
        id: "pro",
        name: "Pro",
        badge: "Most popular",
        priceMonthly: "₹699",
        priceYearly: "₹8,388",
        cadenceMonthly: "/ month",
        cadenceYearly: "/ year",
        description: "AI features and priority support for growing teams.",
        features: ["Everything in Starter", "AI workflows & assist", "Priority support", "Custom branding"],
        buttonLabel: "Get Pro Access",
        featured: true,
      },
      {
        id: "enterprise",
        name: "Enterprise",
        badge: "Scale confidently",
        priceMonthly: "₹999",
        priceYearly: "₹11,988",
        cadenceMonthly: "/ month",
        cadenceYearly: "/ year",
        description: "Advanced controls, custom domain, and rollout support.",
        features: ["Dedicated manager", "Custom domain setup", "24/7 SLA support", "Unlimited seats"],
        buttonLabel: "Contact Enterprise",
        featured: false,
      },
    ],
  },
  platform: {
    headline: "Platform-ready experience",
    description: "Showcase the tools and integrations your team needs.",
    items: ["Web dashboard", "Mobile support", "API access"],
  },
  workflow: {
    headline: "Streamlined workflow",
    steps: ["Connect your team", "Automate approvals", "Track activity in real time"],
  },
  security: {
    headline: "Built with enterprise security",
    description: "A clear public homepage that keeps login and registration focused and secure.",
    bullets: ["End-to-end encryption", "Role-based access control", "Continuous monitoring"],
  },
  review: {
    headline: "Teams respond better when the product already feels trustworthy",
    name: "Jessica Lee",
    role: "Product Manager",
    company: "Growth Brand",
    quote: "The frontend editor makes it easy to tailor appearance and content in real time.",
    rating: 5,
  },
  faq: {
    headline: "Short answers for the public experience",
    questions: [
      { question: "Can I edit pricing directly?", answer: "Yes, simply update the pricing section fields and save your settings." },
      { question: "Does this affect the actual product?", answer: "Yes, changes saved here are instantly reflected on your live landing page." },
      { question: "Can I change the site appearance?", answer: "Yes, use the Appearance tab to change accent and background styling." },
    ],
  },
  appearance: {
    accentColor: "#6366f1",
    backgroundColor: "#0f172a",
    cardStyle: "Rounded cards",
    buttonStyle: "Solid button",
  },
  login: {
    headline: "Secure team sign in",
    subtext: "Access your workspace with email and password.",
    emailPlaceholder: "Email address",
    passwordPlaceholder: "Password",
    buttonLabel: "Sign in",
  },
  footer: {
    brandName: "REALBELL Campaign",
    brandShort: "RB",
    tagline: "Campaign Platform",
    description: "REALBELL Business Campaign AI Platform empowers businesses to automate customer engagement and scale seamlessly.",
    email: "realbelltechnologies@gmail.com",
    phone: "+91 63774 25973",
    productLinks: ["Features", "Pricing", "API Docs", "Changelog"],
    companyLinks: ["About Us", "Blog", "Careers", "Contact"],
    supportLinks: ["Help Center", "Tutorials", "Community"],
    bottomText: "© 2026–2030 REALBELL TECHNOLOGIES. All Rights Reserved.",
  },
};

const STORAGE_KEY = "rbtchatFrontendConfig";

function mergeConfig(defaults, saved) {
  if (!saved || typeof saved !== "object") return defaults;
  const result = { ...defaults };
  for (const key of Object.keys(defaults)) {
    if (saved[key] !== undefined) {
      if (
        typeof defaults[key] === "object" &&
        !Array.isArray(defaults[key]) &&
        defaults[key] !== null
      ) {
        result[key] = mergeConfig(defaults[key], saved[key]);
      } else {
        result[key] = saved[key];
      }
    }
  }

  // Guarantee pricing.plans array exists and is populated
  if (!result.pricing.plans || !Array.isArray(result.pricing.plans) || result.pricing.plans.length === 0) {
    result.pricing.plans = defaults.pricing.plans;
  }

  return result;
}

const FrontendConfigContext = createContext(null);

export function FrontendConfigProvider({ children }) {
  const [config, setConfig] = useState(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return mergeConfig(DEFAULT_CONFIG, JSON.parse(saved));
      }
    } catch (e) {
      // fallback
    }
    return DEFAULT_CONFIG;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch (e) {
      // ignore
    }
  }, [config]);

  const resetConfig = () => {
    setConfig(DEFAULT_CONFIG);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      // ignore
    }
  };

  const saveConfig = (newConfig) => {
    const next = typeof newConfig === "function" ? newConfig(config) : newConfig;
    setConfig(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {
      // ignore
    }
  };

  return (
    <FrontendConfigContext.Provider value={{ config, setConfig: saveConfig, resetConfig }}>
      {children}
    </FrontendConfigContext.Provider>
  );
}

export function useFrontendConfig() {
  const ctx = useContext(FrontendConfigContext);
  if (!ctx) {
    throw new Error("useFrontendConfig must be used within FrontendConfigProvider");
  }
  return ctx;
}

export { DEFAULT_CONFIG };
