import { getBlogPostBySlug, getBlogPosts, extractHeadings } from "@/lib/blog";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { PostHeader } from "../components/post-header";
import { PostSidebar } from "../components/post-sidebar";
import { mdxComponents } from "../components/mdx-components";
import { Metadata } from "next";

type Params = Promise<{ slug: string }>;

// Per-post Open Graph / Twitter tags. Posts not listed here keep the site-wide defaults from the root layout.
const SITE_URL = "https://martlet.ai";
const OPEN_GRAPH_BY_SLUG: Record<string, Pick<Metadata, "openGraph" | "twitter">> = {
  "radv-audit-readiness-for-health-plans": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/radv-audit-readiness-for-health-plans`,
      title: "RADV Audit Readiness for Health Plans | Martlet AI",
      description:
        "Strengthen RADV audit readiness with Martlet AI's AI-driven workflows, reducing financial risks and improving documentation accuracy for health plans.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/radv-audit-readiness-for-health-plans/radv-audit-readiness-for-health-plans-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "How Martlet AI makes HCCs audit-ready: HCC match, MEAT support, source citation, and packet validity turn diagnosis data into defensible, CMS-ready evidence",
        },
      ],
      publishedTime: "2025-12-15T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Product",
    },
    twitter: {
      card: "summary_large_image",
      title: "RADV Audit Readiness for Health Plans | Martlet AI",
      description:
        "Strengthen RADV audit readiness with Martlet AI's AI-driven workflows, reducing financial risks and improving documentation accuracy for health plans.",
      images: [
        `${SITE_URL}/assets/blog/radv-audit-readiness-for-health-plans/radv-audit-readiness-for-health-plans-infographic.jpg`,
      ],
    },
  },
  "radv-audit-readiness-what-compliance-teams-should-ask-their-vendors": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/radv-audit-readiness-what-compliance-teams-should-ask-their-vendors`,
      title: "Key Questions Compliance Teams Should Ask Their Vendors | Martlet AI",
      description:
        "Ensure your HCC coding platform is audit-ready with Martlet AI's guide to RADV audit readiness. Learn key questions to ask vendors and improve compliance.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/radv-audit-readiness-what-compliance-teams-should-ask-their-vendors/radv-audit-readiness-what-compliance-teams-should-ask-their-vendors-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Martlet AI RADV Readiness: 100% traceability, HCC V28 current rules, and 10 years of audit logs — every coding decision should stand up to audit",
        },
      ],
      publishedTime: "2025-12-15T00:00:00Z",
      authors: [`${SITE_URL}/author/ritwik-jain`],
      section: "Product",
    },
    twitter: {
      card: "summary_large_image",
      title: "Key Questions Compliance Teams Should Ask Their Vendors | Martlet AI",
      description:
        "Ensure your HCC coding platform is audit-ready with Martlet AI's guide to RADV audit readiness. Learn key questions to ask vendors and improve compliance.",
      images: [
        `${SITE_URL}/assets/blog/radv-audit-readiness-what-compliance-teams-should-ask-their-vendors/radv-audit-readiness-what-compliance-teams-should-ask-their-vendors-infographic.jpg`,
      ],
    },
  },
  "how-healthcare-specific-language-models-are-transforming-hedis": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/how-healthcare-specific-language-models-are-transforming-hedis`,
      title: "How Healthcare-Specific Language Models Transform HEDIS & Stars | Martlet AI",
      description:
        "Enhance HEDIS and Stars performance with healthcare-specific NLP and LLMs that automate data extraction and improve quality reporting accuracy.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/how-healthcare-specific-language-models-are-transforming-hedis/how-healthcare-specific-language-models-are-transforming-hedis-infographic.jpg`,
          width: 1200,
          height: 647,
          alt: "How Martlet AI turns clinical data into HEDIS quality signals: unstructured clinical data becomes structured, auditable HEDIS/Stars evidence",
        },
      ],
      publishedTime: "2026-02-03T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Product",
    },
    twitter: {
      card: "summary_large_image",
      title: "How Healthcare-Specific Language Models Transform HEDIS & Stars | Martlet AI",
      description:
        "Enhance HEDIS and Stars performance with healthcare-specific NLP and LLMs that automate data extraction and improve quality reporting accuracy.",
      images: [
        `${SITE_URL}/assets/blog/how-healthcare-specific-language-models-are-transforming-hedis/how-healthcare-specific-language-models-are-transforming-hedis-infographic.jpg`,
      ],
    },
  },
  "hcc-coding": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/hcc-coding`,
      title: "HCC Coding: Hierarchical Condition Categories Explained",
      description:
        "Learn what HCC coding is, how it supports risk adjustment, and why accurate Hierarchical Condition Category coding is essential for value-based healthcare payment models.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/hcc-coding/hcc-coding-infographic.jpg`,
          width: 1200,
          height: 647,
          alt: "Hierarchical Condition Category (HCC) coding maps documented diagnoses to risk-adjusted categories",
        },
      ],
      publishedTime: "2026-06-10T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "HCC Coding: Hierarchical Condition Categories Explained",
      description:
        "Learn what HCC coding is, how it supports risk adjustment, and why accurate Hierarchical Condition Category coding is essential for value-based healthcare payment models.",
      images: [`${SITE_URL}/assets/blog/hcc-coding/hcc-coding-infographic.jpg`],
    },
  },
  "risk-adjustment-coding": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/risk-adjustment-coding`,
      title: "Risk Adjustment Coding | Martlet AI",
      description:
        "Learn how risk adjustment coding works, how RAF scores are calculated, and why accurate coding is critical for healthcare reimbursement.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/risk-adjustment-coding/risk-adjustment-coding-infographic.jpg`,
          width: 1200,
          height: 647,
          alt: "Risk adjustment coding translates documented diagnoses into risk-adjusted payment",
        },
      ],
      publishedTime: "2026-06-17T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Risk Adjustment Coding | Martlet AI",
      description:
        "Learn how risk adjustment coding works, how RAF scores are calculated, and why accurate coding is critical for healthcare reimbursement.",
      images: [`${SITE_URL}/assets/blog/risk-adjustment-coding/risk-adjustment-coding-infographic.jpg`],
    },
  },
  "ai-in-medical-coding-and-billing": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/ai-in-medical-coding-and-billing`,
      title: "AI in Medical Coding and Billing | Martlet AI",
      description:
        "Explore how artificial intelligence is transforming medical coding and billing, including automation, accuracy improvements, workflow impacts, and implementation challenges.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/ai-in-medical-coding-and-billing/ai-in-medical-coding-and-billing-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Martlet AI across the HCC coding lifecycle: prospective capture, retrospective validation, and RADV audit readiness",
        },
      ],
      publishedTime: "2026-06-18T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "AI in Medical Coding and Billing | Martlet AI",
      description:
        "Explore how artificial intelligence is transforming medical coding and billing, including automation, accuracy improvements, workflow impacts, and implementation challenges.",
      images: [`${SITE_URL}/assets/blog/ai-in-medical-coding-and-billing/ai-in-medical-coding-and-billing-infographic.jpg`],
    },
  },
  "ai-risk-adjustment-in-healthcare": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/ai-risk-adjustment-in-healthcare`,
      title: "AI Risk Adjustment in Healthcare | Martlet AI",
      description:
        "Learn how artificial intelligence is transforming risk adjustment in healthcare, including clinical documentation, coding accuracy, and prediction of patient risk scores.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/ai-risk-adjustment-in-healthcare/ai-risk-adjustment-in-healthcare-infographic.jpg`,
          width: 1200,
          height: 647,
          alt: "AI Risk Adjustment: from diagnosis capture to claim validation — Martlet Clinical NLP, larger population, real-time coding, denial prevention",
        },
      ],
      publishedTime: "2026-06-23T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "AI Risk Adjustment in Healthcare | Martlet AI",
      description:
        "Learn how artificial intelligence is transforming risk adjustment in healthcare, including clinical documentation, coding accuracy, and prediction of patient risk scores.",
      images: [`${SITE_URL}/assets/blog/ai-risk-adjustment-in-healthcare/ai-risk-adjustment-in-healthcare-infographic.jpg`],
    },
  },
  "risk-adjustment-factor": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/risk-adjustment-factor`,
      title: "Risk Adjustment Factor (RAF) Scores | Martlet AI",
      description:
        "Learn what the Risk Adjustment Factor (RAF) is, how RAF scores are calculated using HCC coding, and why they matter for healthcare reimbursement.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/risk-adjustment-factor/risk-adjustment-factor-infographic.jpg`,
          width: 1200,
          height: 647,
          alt: "Risk Adjustment Factor (RAF) infographic",
        },
      ],
      publishedTime: "2026-06-25T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Risk Adjustment Factor (RAF) Scores | Martlet AI",
      description:
        "Learn what the Risk Adjustment Factor (RAF) is, how RAF scores are calculated using HCC coding, and why they matter for healthcare reimbursement.",
      images: [`${SITE_URL}/assets/blog/risk-adjustment-factor/risk-adjustment-factor-infographic.jpg`],
    },
  },
  "prospective-vs-retrospective-risk-adjustment": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/prospective-vs-retrospective-risk-adjustment`,
      title: "Prospective vs Retrospective Risk Adjustment | Martlet AI",
      description:
        "Learn the difference between prospective and retrospective risk adjustment, how each approach works, and how they affect RAF scores and healthcare reimbursement.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/prospective-vs-retrospective-risk-adjustment/prospective-vs-retrospective-risk-adjustment-infographic.jpg`,
          width: 1200,
          height: 647,
          alt: "Prospective vs Retrospective Risk Adjustment infographic",
        },
      ],
      publishedTime: "2026-06-30T00:00:00Z",
      authors: [`${SITE_URL}/author/ritwik-jain`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Prospective vs Retrospective Risk Adjustment | Martlet AI",
      description:
        "Learn the difference between prospective and retrospective risk adjustment, how each approach works, and how they affect RAF scores and healthcare reimbursement.",
      images: [
        `${SITE_URL}/assets/blog/prospective-vs-retrospective-risk-adjustment/prospective-vs-retrospective-risk-adjustment-infographic.jpg`,
      ],
    },
  },
  "hcc-v28": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/hcc-v28`,
      title: "HCC v28 Explained: Changes to the CMS Risk Adjustment Model",
      description:
        "Learn what HCC v28 is, how it differs from earlier HCC models, and how the new CMS risk adjustment model affects RAF scores and Medicare Advantage payments.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/hcc-v28/hcc-v28-infographic.jpg`,
          width: 1200,
          height: 647,
          alt: "HCC v28 infographic",
        },
      ],
      publishedTime: "2026-07-02T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "HCC v28 Explained: Changes to the CMS Risk Adjustment Model",
      description:
        "Learn what HCC v28 is, how it differs from earlier HCC models, and how the new CMS risk adjustment model affects RAF scores and Medicare Advantage payments.",
      images: [`${SITE_URL}/assets/blog/hcc-v28/hcc-v28-infographic.jpg`],
    },
  },
  "hcc-risk-adjustment-coding": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/hcc-risk-adjustment-coding`,
      title: "HCC Risk Adjustment Coding in Healthcare",
      description:
        "Learn how HCC risk adjustment coding works, how diagnoses influence RAF scores, and why accurate coding is critical for healthcare reimbursement.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/hcc-risk-adjustment-coding/hcc-risk-adjustment-coding-infographic.jpg`,
          width: 1200,
          height: 647,
          alt: "HCC Risk Adjustment Coding infographic",
        },
      ],
      publishedTime: "2026-07-07T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "HCC Risk Adjustment Coding in Healthcare",
      description:
        "Learn how HCC risk adjustment coding works, how diagnoses influence RAF scores, and why accurate coding is critical for healthcare reimbursement.",
      images: [`${SITE_URL}/assets/blog/hcc-risk-adjustment-coding/hcc-risk-adjustment-coding-infographic.jpg`],
    },
  },
  "medicare-advantage-rates": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/medicare-advantage-rates`,
      title: "Medicare Advantage Rates and How Payments Are Calculated",
      description:
        "Learn what Medicare Advantage rates are, how CMS calculates payments to health plans, and how risk adjustment and benchmarks affect reimbursement.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/medicare-advantage-rates/medicare-advantage-rates-infographic.jpg`,
          width: 1200,
          height: 647,
          alt: "Medicare Advantage Rates infographic",
        },
      ],
      publishedTime: "2026-07-09T00:00:00Z",
      authors: [`${SITE_URL}/author/ritwik-jain`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Medicare Advantage Rates and How Payments Are Calculated",
      description:
        "Learn what Medicare Advantage rates are, how CMS calculates payments to health plans, and how risk adjustment and benchmarks affect reimbursement.",
      images: [`${SITE_URL}/assets/blog/medicare-advantage-rates/medicare-advantage-rates-infographic.jpg`],
    },
  },
  "what-are-hcc-coding-gaps": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/what-are-hcc-coding-gaps`,
      title: "What Are HCC Coding Gaps | Martlet AI",
      description:
        "Learn what HCC coding gaps are, why they occur in risk adjustment programs, and how they affect RAF scores and healthcare reimbursement.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/what-are-hcc-coding-gaps/hcc-coding-gaps-infographic.jpg`,
          width: 1200,
          height: 647,
          alt: "What Are HCC Coding Gaps: causes, impact, and solutions",
        },
      ],
      publishedTime: "2026-07-14T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "What Are HCC Coding Gaps | Martlet AI",
      description:
        "Learn what HCC coding gaps are, why they occur in risk adjustment programs, and how they affect RAF scores and healthcare reimbursement.",
      images: [`${SITE_URL}/assets/blog/what-are-hcc-coding-gaps/hcc-coding-gaps-infographic.jpg`],
    },
  },
  "rxhcc-risk-adjustment": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/rxhcc-risk-adjustment`,
      title: "RxHCC Risk Adjustment | Martlet AI",
      description:
        "Learn what RxHCC is, how the RxHCC risk adjustment model works, and how it affects Medicare Part D payments and prescription drug cost predictions.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/rxhcc-risk-adjustment/rxhcc-risk-adjustment-infographic.jpg`,
          width: 1200,
          height: 647,
          alt: "Key aspects of RxHCC risk adjustment: purpose, how it works, data source, hierarchy system, and 2025-2026 updates",
        },
      ],
      publishedTime: "2026-07-16T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "RxHCC Risk Adjustment | Martlet AI",
      description:
        "Learn what RxHCC is, how the RxHCC risk adjustment model works, and how it affects Medicare Part D payments and prescription drug cost predictions.",
      images: [`${SITE_URL}/assets/blog/rxhcc-risk-adjustment/rxhcc-risk-adjustment-infographic.jpg`],
    },
  },
  "certified-risk-adjustment-coder": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/certified-risk-adjustment-coder`,
      title: "Certified Risk Adjustment Coder (CRC) | Martlet AI",
      description:
        "Learn what a Certified Risk Adjustment Coder (CRC) does, how CRC certification works, and why risk adjustment coding is critical for healthcare reimbursement.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/certified-risk-adjustment-coder/certified-risk-adjustment-coder-infographic.jpg`,
          width: 1200,
          height: 647,
          alt: "Certified Risk Adjustment Coder (CRC): what they do and how certification works",
        },
      ],
      publishedTime: "2026-07-21T00:00:00Z",
      authors: [`${SITE_URL}/author/ritwik-jain`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Certified Risk Adjustment Coder (CRC) | Martlet AI",
      description:
        "Learn what a Certified Risk Adjustment Coder (CRC) does, how CRC certification works, and why risk adjustment coding is critical for healthcare reimbursement.",
      images: [`${SITE_URL}/assets/blog/certified-risk-adjustment-coder/certified-risk-adjustment-coder-infographic.jpg`],
    },
  },
  "cms-hcc-v28-100-percent": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/cms-hcc-v28-100-percent`,
      title: "CMS-HCC V28 at 100%: How 2026 Changes Risk Adjustment | Martlet AI",
      description:
        "In 2026, CMS-HCC V28 runs at full weight, with 115 HCCs, 7,770 mapped codes, and 2,027 fewer payable diagnoses. See what changed and how to adapt your coding.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/cms-hcc-v28-100-percent/cms-hcc-v28-100-percent-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "CMS-HCC V28 at 100% (2026): more HCCs, fewer payable diagnosis codes, greater documentation specificity",
        },
      ],
      publishedTime: "2026-07-23T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "CMS-HCC V28 at 100%: How 2026 Changes Risk Adjustment | Martlet AI",
      description:
        "In 2026, CMS-HCC V28 runs at full weight, with 115 HCCs, 7,770 mapped codes, and 2,027 fewer payable diagnoses. See what changed and how to adapt your coding.",
      images: [`${SITE_URL}/assets/blog/cms-hcc-v28-100-percent/cms-hcc-v28-100-percent-infographic.jpg`],
    },
  },
  "add-only-hcc-coding": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/add-only-hcc-coding`,
      title: "Add-Only HCC Coding: Why $673.7M in DOJ Settlements Changed Everything | Martlet AI",
      description:
        "Two settlements in 3 months: $117.7M + $556M. Why add-only programs are now high-risk. Learn two-way HCC review requirements, MEAT standards, and how to rebuild compliance.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/add-only-hcc-coding/add-only-hcc-coding-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Add-Only HCC Review Creates One-Way Compliance Risk: validate additions and deletions with equal evidence",
        },
      ],
      publishedTime: "2026-07-28T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Add-Only HCC Coding: Why $673.7M in DOJ Settlements Changed Everything | Martlet AI",
      description:
        "Two settlements in 3 months: $117.7M + $556M. Why add-only programs are now high-risk. Learn two-way HCC review requirements, MEAT standards, and how to rebuild compliance.",
      images: [`${SITE_URL}/assets/blog/add-only-hcc-coding/add-only-hcc-coding-infographic.jpg`],
    },
  },
  "cms-unlinked-chart-reviews-medicare-advantage": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/cms-unlinked-chart-reviews-medicare-advantage`,
      title: "CMS Ends Unlinked Chart Reviews in MA: The $7.12B HCC Change | Martlet AI",
      description:
        "CMS finalized excluding unlinked chart review and audio-only diagnoses from CY2027 risk scores, a $7.12B change. What it means for your HCC coding pipeline.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/cms-unlinked-chart-reviews-medicare-advantage/cms-unlinked-chart-reviews-medicare-advantage-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "The End of Unlinked Chart Reviews: CMS now requires HCCs to be linked and documented at the encounter level",
        },
      ],
      publishedTime: "2026-07-30T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "CMS Ends Unlinked Chart Reviews in MA: The $7.12B HCC Change | Martlet AI",
      description:
        "CMS finalized excluding unlinked chart review and audio-only diagnoses from CY2027 risk scores, a $7.12B change. What it means for your HCC coding pipeline.",
      images: [`${SITE_URL}/assets/blog/cms-unlinked-chart-reviews-medicare-advantage/cms-unlinked-chart-reviews-medicare-advantage-infographic.jpg`],
    },
  },
  "in-house-vs-outsourced-hcc-coding": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/in-house-vs-outsourced-hcc-coding`,
      title: "In-house vs outsourced HCC coding in 2026: the cost model | Martlet AI",
      description:
        "Automated in-house HCC coding costs about $1.4M per million charts vs $4.2M outsourced. See the cost model and who repays CMS when the codes fail audit.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/in-house-vs-outsourced-hcc-coding/in-house-vs-outsourced-hcc-coding-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "The Accountability Gap: vendors earn contingency fees on chart reviews that find new HCCs, but the MA organization signs the CMS attestation and carries the settlement, repayment, and audit exposure",
        },
      ],
      publishedTime: "2026-08-04T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "In-house vs outsourced HCC coding in 2026: the cost model | Martlet AI",
      description:
        "Automated in-house HCC coding costs about $1.4M per million charts vs $4.2M outsourced. See the cost model and who repays CMS when the codes fail audit.",
      images: [`${SITE_URL}/assets/blog/in-house-vs-outsourced-hcc-coding/in-house-vs-outsourced-hcc-coding-infographic.jpg`],
    },
  },
  "in-house-hcc-coding-break-even": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/in-house-hcc-coding-break-even`,
      title: "In-House HCC Coding: Where the Break-Even Lands | Martlet AI",
      description:
        "Model the break-even on bringing HCC coding in-house: direct cost, RAF capture lift, and audit liability, run for a 200,000-life Medicare Advantage plan.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/in-house-hcc-coding-break-even/in-house-hcc-coding-break-even-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "When In-House HCC Coding Pays Off: the cost advantage shifts at 100K–150K Medicare Advantage lives",
        },
      ],
      publishedTime: "2026-08-06T00:00:00Z",
      authors: [`${SITE_URL}/author/ritwik-jain`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "In-House HCC Coding: Where the Break-Even Lands | Martlet AI",
      description:
        "Model the break-even on bringing HCC coding in-house: direct cost, RAF capture lift, and audit liability, run for a 200,000-life Medicare Advantage plan.",
      images: [`${SITE_URL}/assets/blog/in-house-hcc-coding-break-even/in-house-hcc-coding-break-even-infographic.jpg`],
    },
  },
  "healthcare-specific-vs-frontier-llms-hcc-coding": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/healthcare-specific-vs-frontier-llms-hcc-coding`,
      title: "Healthcare-specific vs frontier LLMs: the 8.6-point HCC gap | Martlet AI",
      description:
        "Healthcare-specific medical LLMs outperform frontier models by up to 8.6 points on 13 clinical benchmarks. What that gap costs your HCC coding accuracy.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/healthcare-specific-vs-frontier-llms-hcc-coding/healthcare-specific-vs-frontier-llms-hcc-coding-infographic.png`,
          width: 1200,
          height: 628,
          alt: "The Clinical Model Advantage: healthcare-specific LLMs consistently outperform general models across key clinical benchmarks — 8.6 point peak accuracy gap, 18-36 months to match clinical performance",
        },
      ],
      publishedTime: "2026-08-11T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Healthcare-specific vs frontier LLMs: the 8.6-point HCC gap | Martlet AI",
      description:
        "Healthcare-specific medical LLMs outperform frontier models by up to 8.6 points on 13 clinical benchmarks. What that gap costs your HCC coding accuracy.",
      images: [`${SITE_URL}/assets/blog/healthcare-specific-vs-frontier-llms-hcc-coding/healthcare-specific-vs-frontier-llms-hcc-coding-infographic.png`],
    },
  },
  "two-way-retrospective-hcc-coding": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/two-way-retrospective-hcc-coding`,
      title: "Two-way retrospective HCC coding: the 2026 standard | Martlet AI",
      description:
        "A $117.7M DOJ settlement made one-way chart review a liability. See what two-way HCC coding requires and how to phase the redesign this cycle.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/two-way-retrospective-hcc-coding/two-way-retrospective-hcc-coding-infographic.png`,
          width: 1200,
          height: 628,
          alt: "Two-Way Retrospective Coding: retrospective review produces both add and delete outputs, backed by MEAT criteria and the V28 map",
        },
      ],
      publishedTime: "2026-08-13T00:00:00Z",
      authors: [`${SITE_URL}/author/ritwik-jain`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Two-way retrospective HCC coding: the 2026 standard | Martlet AI",
      description:
        "A $117.7M DOJ settlement made one-way chart review a liability. See what two-way HCC coding requires and how to phase the redesign this cycle.",
      images: [`${SITE_URL}/assets/blog/two-way-retrospective-hcc-coding/two-way-retrospective-hcc-coding-infographic.png`],
    },
  },
  "cms-hcc-v28-production-mapping": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/cms-hcc-v28-production-mapping`,
      title: "HCC V28 in Production: 2,000 Codes That No Longer Count | Martlet AI",
      description:
        "V28 now drives 100% of MA risk-adjustment payment. Why hard-coded model versions break RADV backfill, and how payment-year-aware mapping fixes it.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/cms-hcc-v28-production-mapping/cms-hcc-v28-production-mapping-infographic.png`,
          width: 1200,
          height: 628,
          alt: "V28 Removed More Than 2,000 Codes: ~9,797 valid ICD-10-CM codes under V24 to 7,770 under V28, an aggregate 5.8% risk score reduction",
        },
      ],
      publishedTime: "2026-08-18T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "HCC V28 in Production: 2,000 Codes That No Longer Count | Martlet AI",
      description:
        "V28 now drives 100% of MA risk-adjustment payment. Why hard-coded model versions break RADV backfill, and how payment-year-aware mapping fixes it.",
      images: [`${SITE_URL}/assets/blog/cms-hcc-v28-production-mapping/cms-hcc-v28-production-mapping-infographic.png`],
    },
  },
  "success-commission-hcc-coding-conflict": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/success-commission-hcc-coding-conflict`,
      title: "Success-commission HCC coding: the plan absorbs audit risk | Martlet AI",
      description:
        "Success-commission vendors are paid 15-30% of captures while the plan repays CMS at RADV. How to restructure your HCC coding contract in 2026.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/success-commission-hcc-coding-conflict/success-commission-hcc-coding-conflict-infographic.png`,
          width: 1200,
          height: 628,
          alt: "The Structural Conflict in Success-Commission Coding: capture revenue flow rewards the vendor while audit liability flow leaves the plan bearing 100% of audit risk",
        },
      ],
      publishedTime: "2026-08-20T00:00:00Z",
      authors: [`${SITE_URL}/author/ritwik-jain`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Success-commission HCC coding: the plan absorbs audit risk | Martlet AI",
      description:
        "Success-commission vendors are paid 15-30% of captures while the plan repays CMS at RADV. How to restructure your HCC coding contract in 2026.",
      images: [`${SITE_URL}/assets/blog/success-commission-hcc-coding-conflict/success-commission-hcc-coding-conflict-infographic.png`],
    },
  },
  "prospective-hcc-coding-query-fatigue": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/prospective-hcc-coding-query-fatigue`,
      title: "Prospective HCC coding without query fatigue: alert design | Martlet AI",
      description:
        "Physician attention is the budget your prospective HCC program spends. A four-pass pre-visit filter cuts point-of-care alerts to 1–3 per visit.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/prospective-hcc-coding-query-fatigue/prospective-hcc-coding-query-fatigue-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Prospective Coding Without Fatigue: four filters narrow a broad pool to actionable point-of-care suggestions",
        },
      ],
      publishedTime: "2026-08-25T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Prospective HCC coding without query fatigue: alert design | Martlet AI",
      description:
        "Physician attention is the budget your prospective HCC program spends. A four-pass pre-visit filter cuts point-of-care alerts to 1–3 per visit.",
      images: [`${SITE_URL}/assets/blog/prospective-hcc-coding-query-fatigue/prospective-hcc-coding-query-fatigue-infographic.jpg`],
    },
  },
  "v28-risk-score-reduction-ma-plan": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/v28-risk-score-reduction-ma-plan`,
      title: "V28 risk score reduction for a 200,000-life MA plan",
      description:
        "Model V28's 5.8% risk score reduction for a 200,000-life Medicare Advantage plan, including revenue impact, recovery scenarios, and audit-adjusted ROI.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/v28-risk-score-reduction-ma-plan/v28-risk-score-reduction-ma-plan-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Modeling V28's 5.8% risk score reduction: baseline $2.88B, V28 reduction −$167M, coding recovery +$50M–$83M, net position $2.76B–$2.80B, based on 200,000 MA lives at $1,200 average PMPM, with 268 new mappings and 30–50% potential recovery",
        },
      ],
      publishedTime: "2026-08-27T00:00:00Z",
      authors: [`${SITE_URL}/author/ritwik-jain`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "V28 risk score reduction for a 200,000-life MA plan",
      description:
        "Model V28's 5.8% risk score reduction for a 200,000-life Medicare Advantage plan, including revenue impact, recovery scenarios, and audit-adjusted ROI.",
      images: [`${SITE_URL}/assets/blog/v28-risk-score-reduction-ma-plan/v28-risk-score-reduction-ma-plan-infographic.jpg`],
    },
  },
  "retrospective-hcc-coding-missed-chronic-conditions": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/retrospective-hcc-coding-missed-chronic-conditions`,
      title: "Retrospective HCC Coding: Why Chronic Conditions Get Missed | Martlet AI",
      description:
        "Chronic conditions documented in the chart go uncoded. Cross-document reasoning and MEAT validation close the capture gap in retrospective HCC coding.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/retrospective-hcc-coding-missed-chronic-conditions/retrospective-hcc-coding-missed-chronic-conditions-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Three Patterns That Account for Most Misses: HCC sweeps miss conditions when evidence needs context — medication-implied diagnoses, negation or context patterns, cross-document dependencies",
        },
      ],
      publishedTime: "2026-09-01T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Retrospective HCC Coding: Why Chronic Conditions Get Missed | Martlet AI",
      description:
        "Chronic conditions documented in the chart go uncoded. Cross-document reasoning and MEAT validation close the capture gap in retrospective HCC coding.",
      images: [`${SITE_URL}/assets/blog/retrospective-hcc-coding-missed-chronic-conditions/retrospective-hcc-coding-missed-chronic-conditions-infographic.jpg`],
    },
  },
  "prospective-vs-retrospective-hcc-capture-economics": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/prospective-vs-retrospective-hcc-capture-economics`,
      title: "Prospective vs Retrospective HCC Coding: Cost per RAF Point | Martlet AI",
      description:
        "Model prospective vs retrospective HCC capture for a 200,000-life MA plan: cost per RAF point, audit posture after the DOJ March 2026 settlement.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/prospective-vs-retrospective-hcc-capture-economics/prospective-vs-retrospective-hcc-capture-economics-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Prospective vs. Retrospective HCC Economics: prospective costs $80–120 per RAF point with stronger audit evidence, retrospective costs $670–1,330 per RAF point and depends on existing chart quality",
        },
      ],
      publishedTime: "2026-09-03T00:00:00Z",
      authors: [`${SITE_URL}/author/ritwik-jain`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Prospective vs Retrospective HCC Coding: Cost per RAF Point | Martlet AI",
      description:
        "Model prospective vs retrospective HCC capture for a 200,000-life MA plan: cost per RAF point, audit posture after the DOJ March 2026 settlement.",
      images: [`${SITE_URL}/assets/blog/prospective-vs-retrospective-hcc-capture-economics/prospective-vs-retrospective-hcc-capture-economics-infographic.jpg`],
    },
  },
  "general-purpose-llms-clinical-chart-extraction": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/general-purpose-llms-clinical-chart-extraction`,
      title: "Why general-purpose LLMs fail at clinical chart extraction",
      description:
        "General-purpose LLMs pass medical boards yet miss HCCs in real charts. Five failure modes in clinical extraction, ranked by operational impact.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/general-purpose-llms-clinical-chart-extraction/general-purpose-llms-clinical-chart-extraction-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Taxonomy diagram showing the five structural failure modes general-purpose language models exhibit when reading clinical text: negation handling, abbreviation ambiguity, temporal reasoning, section-aware reading, and cross-chart reasoning",
        },
      ],
      publishedTime: "2026-09-08T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Why general-purpose LLMs fail at clinical chart extraction",
      description:
        "General-purpose LLMs pass medical boards yet miss HCCs in real charts. Five failure modes in clinical extraction, ranked by operational impact.",
      images: [`${SITE_URL}/assets/blog/general-purpose-llms-clinical-chart-extraction/general-purpose-llms-clinical-chart-extraction-infographic.jpg`],
    },
  },
  "v28-meat-documentation-standard": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/v28-meat-documentation-standard`,
      title: "V28 Documentation Precision: MEAT Criteria Standard for 2026",
      description:
        "See what V28 documentation requires in 2026: MEAT criteria for HCC coding, code specificity, CDI workflows, and evidence that holds up in RADV review.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/v28-meat-documentation-standard/v28-meat-documentation-standard-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Conceptual framework diagram showing the four MEAT documentation components — Monitor, Evaluate, Assess, Treat — as a unified structure",
        },
      ],
      publishedTime: "2026-09-10T00:00:00Z",
      authors: [`${SITE_URL}/author/ritwik-jain`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "V28 Documentation Precision: MEAT Criteria Standard for 2026",
      description:
        "See what V28 documentation requires in 2026: MEAT criteria for HCC coding, code specificity, CDI workflows, and evidence that holds up in RADV review.",
      images: [`${SITE_URL}/assets/blog/v28-meat-documentation-standard/v28-meat-documentation-standard-infographic.jpg`],
    },
  },
  "retrospective-hcc-coding-million-chart-scale": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/retrospective-hcc-coding-million-chart-scale`,
      title: "Retrospective HCC coding at million-chart scale | Martlet AI",
      description:
        "Where retrospective HCC coding breaks past 500,000 charts a year, and how to design for it: accuracy floors, reviewer capacity, evidence packets, audit logs.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/retrospective-hcc-coding-million-chart-scale/retrospective-hcc-coding-million-chart-scale-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "What changes in retrospective HCC coding at million-chart scale: 50,000 charts works cleanly with human review, 500,000 charts requires triage and continuous evidence assembly, 5 million charts requires chart staging, parallel coding, and layered storage with an append-only audit log",
        },
      ],
      publishedTime: "2026-09-15T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Retrospective HCC coding at million-chart scale | Martlet AI",
      description:
        "Where retrospective HCC coding breaks past 500,000 charts a year, and how to design for it: accuracy floors, reviewer capacity, evidence packets, audit logs.",
      images: [`${SITE_URL}/assets/blog/retrospective-hcc-coding-million-chart-scale/retrospective-hcc-coding-million-chart-scale-infographic.jpg`],
    },
  },
  "medicare-advantage-fca-enforcement-risk-bearingproviders": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/medicare-advantage-fca-enforcement-risk-bearingproviders`,
      title: "Percentage-of-Premium Contracts: $558M Risk Adjustment Lesson",
      description:
        "Three August 2026 FCA settlements totaling $558M hit risk-bearing providers. Four contract terms and a mock audit to limit your HCC coding exposure.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/medicare-advantage-fca-enforcement-risk-bearingproviders/medicare-advantage-fca-enforcement-risk-bearingproviders-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Diagram of Medicare Advantage percentage-of-premium payment flow with 2026 False Claims Act settlement markers on the provider group: CMS sets MA payments, the MA plan receives premium payments and manages risk, the provider group delivers care and assumes financial risk for a percentage of premium, with $558M at stake from the August 3, 24, and 26 settlement activity",
        },
      ],
      publishedTime: "2026-09-17T00:00:00Z",
      authors: [`${SITE_URL}/author/ritwik-jain`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Percentage-of-Premium Contracts: $558M Risk Adjustment Lesson",
      description:
        "Three August 2026 FCA settlements totaling $558M hit risk-bearing providers. Four contract terms and a mock audit to limit your HCC coding exposure.",
      images: [`${SITE_URL}/assets/blog/medicare-advantage-fca-enforcement-risk-bearingproviders/medicare-advantage-fca-enforcement-risk-bearingproviders-infographic.jpg`],
    },
  },
  "payment-year-discipline-icd10fy2027-py2024-radv": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/payment-year-discipline-icd10fy2027-py2024-radv`,
      title: "FY2027 ICD-10-CM & the First V24/V28 RADV Audit",
      description:
        "See how 190 new FY2027 ICD-10-CM codes and the 67/33 PY2024 V24/V28 blend affect HCC mapping, audit evidence, eligibility rules, and submission.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/payment-year-discipline-icd10fy2027-py2024-radv/payment-year-discipline-icd10fy2027-py2024-radv-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "FY2027 ICD-10-CM & V24/V28 RADV audit: 2026 dates of service split at the October 1 ICD-10-CM cutover between FY2026 and FY2027 code sets, and 2023 dates of service risk-adjusted on a 67% V24 / 33% V28 blend applied in the PY2024 RADV audit",
        },
      ],
      publishedTime: "2026-09-22T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "FY2027 ICD-10-CM & the First V24/V28 RADV Audit",
      description:
        "See how 190 new FY2027 ICD-10-CM codes and the 67/33 PY2024 V24/V28 blend affect HCC mapping, audit evidence, eligibility rules, and submission.",
      images: [`${SITE_URL}/assets/blog/payment-year-discipline-icd10fy2027-py2024-radv/payment-year-discipline-icd10fy2027-py2024-radv-infographic.jpg`],
    },
  },
  "standing-radv-response-programcost": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/standing-radv-response-programcost`,
      title: "RADV Audit Response: Staffing a Standing Program in 2026",
      description:
        "Four RADV audits are open at once. See the record counts, the $100K–$150K surge cost per payment year, and the 2–3 person team that replaces it.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/standing-radv-response-programcost/standing-radv-response-programcost-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Calendar of overlapping CMS RADV audit windows for payment years 2020 through 2025 across 2026 and early 2027",
        },
      ],
      publishedTime: "2026-10-01T00:00:00Z",
      authors: [`${SITE_URL}/author/ritwik-jain`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "RADV Audit Response: Staffing a Standing Program in 2026",
      description:
        "Four RADV audits are open at once. See the record counts, the $100K–$150K surge cost per payment year, and the 2–3 person team that replaces it.",
      images: [`${SITE_URL}/assets/blog/standing-radv-response-programcost/standing-radv-response-programcost-infographic.jpg`],
    },
  },
  "cms-radv-sampling-frame-mockaudit": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/cms-radv-sampling-frame-mockaudit`,
      title: "RADV Sampling Frame: How to Match CMS in a Mock Audit",
      description:
        "CMS draws RADV samples from the top risk quartile, so 35 random members is only a QA check. Get the frame rules, extrapolation math and sampler design.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/cms-radv-sampling-frame-mockaudit/cms-radv-sampling-frame-mockaudit-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Nested diagram showing how a CMS RADV sample is drawn from the top-quartile improper-payment frame rather than the full contract membership",
        },
      ],
      publishedTime: "2026-10-06T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "RADV Sampling Frame: How to Match CMS in a Mock Audit",
      description:
        "CMS draws RADV samples from the top risk quartile, so 35 random members is only a QA check. Get the frame rules, extrapolation math and sampler design.",
      images: [`${SITE_URL}/assets/blog/cms-radv-sampling-frame-mockaudit/cms-radv-sampling-frame-mockaudit-infographic.jpg`],
    },
  },
  "aco-risk-adjustment-lead-modelcap": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/aco-risk-adjustment-lead-modelcap`,
      title: "ACO Coding Under LEAD’s 3% Cap: Accuracy Over Capture",
      description:
        "Above LEAD’s 3% risk-score cap, a captured HCC adds nothing to the benchmark and still carries full audit exposure. Here is the 2027 ACO coding plan.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/aco-risk-adjustment-lead-modelcap/aco-risk-adjustment-lead-modelcap-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Chart showing ACO risk-score growth under the LEAD 3% cap, with growth above the cap earning no benchmark credit while still carrying audit exposure",
        },
      ],
      publishedTime: "2026-10-08T00:00:00Z",
      authors: [`${SITE_URL}/author/ritwik-jain`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "ACO Coding Under LEAD’s 3% Cap: Accuracy Over Capture",
      description:
        "Above LEAD’s 3% risk-score cap, a captured HCC adds nothing to the benchmark and still carries full audit exposure. Here is the 2027 ACO coding plan.",
      images: [`${SITE_URL}/assets/blog/aco-risk-adjustment-lead-modelcap/aco-risk-adjustment-lead-modelcap-infographic.jpg`],
    },
  },
  "hcc-coding-precisionevaluation-protocol": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/hcc-coding-precisionevaluation-protocol`,
      title: "99% Precision on Automated HCCs: The Evaluation Protocol",
      description:
        "How Martlet AI measures 99% precision on automated HCCs: two-coder gold standard, calibrated thresholds, and the 5% exception queue. Check any vendor’s number.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/hcc-coding-precisionevaluation-protocol/hcc-coding-precisionevaluation-protocol-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Calibration chart showing predicted confidence against observed precision for HCC decisions, with the automation threshold marked",
        },
      ],
      publishedTime: "2026-10-13T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "99% Precision on Automated HCCs: The Evaluation Protocol",
      description:
        "How Martlet AI measures 99% precision on automated HCCs: two-coder gold standard, calibrated thresholds, and the 5% exception queue. Check any vendor’s number.",
      images: [`${SITE_URL}/assets/blog/hcc-coding-precisionevaluation-protocol/hcc-coding-precisionevaluation-protocol-infographic.jpg`],
    },
  },
  "amendment-provenance-hcc-coding": {
    openGraph: {
      type: "article",
      siteName: "Martlet AI",
      locale: "en_US",
      url: `${SITE_URL}/resources/blog/amendment-provenance-hcc-coding`,
      title: "Amendment Provenance: Catching Late Addenda in HCC Coding",
      description:
        "Amendment provenance records who changed a clinical note and when. See five fields and four checks that flag late addenda before an HCC is submitted.",
      images: [
        {
          url: `${SITE_URL}/assets/blog/amendment-provenance-hcc-coding/amendment-provenance-hcc-coding-infographic.jpg`,
          width: 1200,
          height: 628,
          alt: "Diagram of an original clinical note and a later amendment, showing the timestamp, author, and added text that route an HCC to exception review",
        },
      ],
      publishedTime: "2026-10-15T00:00:00Z",
      authors: [`${SITE_URL}/author/hasham-ul-haq`],
      section: "Insights",
    },
    twitter: {
      card: "summary_large_image",
      title: "Amendment Provenance: Catching Late Addenda in HCC Coding",
      description:
        "Amendment provenance records who changed a clinical note and when. See five fields and four checks that flag late addenda before an HCC is submitted.",
      images: [`${SITE_URL}/assets/blog/amendment-provenance-hcc-coding/amendment-provenance-hcc-coding-infographic.jpg`],
    },
  },
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    return {
      title: "Blog Post Not Found | Martlet AI",
    };
  }

  return {
    title: post.metaTitle || post.title,
    description: post.description || post.excerpt,
    alternates: {
      canonical: post.canonical || `/resources/blog/${slug}`,
    },
    ...OPEN_GRAPH_BY_SLUG[slug],
  };
}

export async function generateStaticParams() {
  const posts = getBlogPosts();
  return posts.map((post) => ({
    slug: post.slug,
  }));
}



export default async function BlogPostPage({ params }: { params: Params }) {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const allPosts = getBlogPosts();
  const latestPosts = allPosts.filter((p) => p.slug !== post.slug).slice(0, 4);
  const headings = extractHeadings(post.content);

  return (
    <article className="pt-[132px] md:pt-[160px]">
      <PostHeader post={post} />
      <div className="container-main mx-auto mb-16 md:mb-20 grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10 lg:gap-16 items-start">
        <div className="min-w-0 flex flex-col gap-8 md:gap-10">
          <div className="prose prose-lg post-prose max-w-none">
            <MDXRemote
              source={post.content}
              components={mdxComponents}
              options={{
                mdxOptions: { remarkPlugins: [remarkGfm] },
                // Content is authored by us, not user-submitted — component props
                // like stats={[...]} need JS expressions to work. Keep the
                // dangerous-globals guard on regardless.
                blockJS: false,
                blockDangerousJS: true,
              }}
            />
          </div>
        </div>

        <PostSidebar headings={headings} tag={post.tag} latestPosts={latestPosts} />
      </div>
    </article>
  );
}
