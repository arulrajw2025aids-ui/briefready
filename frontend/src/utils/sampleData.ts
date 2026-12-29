import type { AnalysisResult } from '../types/brief';

export const SAMPLE_CLIENT_REQUEST =
  'I need an e-commerce website for my clothing business. It should have product listings, user login, shopping cart and online payment. The design should be modern and attractive. I need it completed ASAP. I will provide product images.';

export const LANDING_EXAMPLE_ANALYSIS: Pick<
  AnalysisResult,
  'projectTitle' | 'confirmedRequirements' | 'unclearRequirements' | 'missingInformation' | 'vagueTerms' | 'clientQuestions'
> = {
  projectTitle: 'Clothing Business E-Commerce Website',
  confirmedRequirements: [
    {
      title: 'E-Commerce Storefront for Clothing Business',
      description: 'Build an online store tailored for selling clothing products.',
      category: 'Domain & Platform',
      evidence: 'e-commerce website for my clothing business',
    },
    {
      title: 'Product Listings',
      description: 'Display clothing products in browseable listings.',
      category: 'Core Features',
      evidence: 'product listings',
    },
    {
      title: 'User Authentication & Shopping Cart',
      description: 'Support user login and a shopping cart for customer orders.',
      category: 'Core Features',
      evidence: 'user login, shopping cart',
    },
    {
      title: 'Online Payment & Client Product Images',
      description: 'Accept online payments; client will supply product photography.',
      category: 'Payments & Content',
      evidence: 'online payment',
    },
  ],
  unclearRequirements: [
    {
      title: 'Subjective Visual Direction',
      description: 'Design quality requested without visual benchmarks or brand guidelines.',
      evidence: 'modern and attractive',
      reason: '"Modern" and "attractive" are subjective and do not specify colors, typography, or layout.',
      clarificationNeeded: 'Share 2–3 reference websites and brand style guidelines.',
    },
    {
      title: 'Undefined Delivery Urgency',
      description: 'Urgent timeline requested without a calendar target date.',
      evidence: 'ASAP',
      reason: 'ASAP does not define a concrete launch date or milestone schedule.',
      clarificationNeeded: 'Specify target launch date and any hard event deadlines.',
    },
  ],
  missingInformation: [
    {
      field: 'Payment Gateway',
      reason: 'Online payment is confirmed, but no provider (e.g., Stripe, Razorpay, PayPal) was specified.',
      priority: 'high',
    },
    {
      field: 'Project Budget & Exact Delivery Date',
      reason: 'Required to scope architecture, milestones, and prioritization.',
      priority: 'high',
    },
    {
      field: 'Number of Pages & Content Responsibilities',
      reason: 'Client confirmed product images, but copywriting, legal pages, and catalog size are unspecified.',
      priority: 'medium',
    },
  ],
  vagueTerms: [
    {
      term: 'modern and attractive',
      evidence: 'The design should be modern and attractive.',
      explanation: 'Subjective aesthetic phrasing with no concrete visual standard.',
      suggestion: 'Do you have any reference websites or preferred design styles?',
    },
  ],
  clientQuestions: [
    { question: 'Which payment gateway would you like to integrate for online payments?', priority: 'high' },
    { question: 'What is your target launch date or expected delivery deadline?', priority: 'high' },
    { question: 'What is your expected budget range for this project?', priority: 'high' },
    { question: 'How many pages are required (e.g., Home, Shop, Product Detail, About, Contact)?', priority: 'medium' },
    { question: 'Beyond product images, who will provide product descriptions and legal/policy copy?', priority: 'medium' },
  ],
};
