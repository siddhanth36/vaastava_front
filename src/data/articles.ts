import type { ImageKey } from "../lib/images";

/** Articles published on vaastava.com/blog-page — text preserved, lightly formatted. */
export type Block = { type: "p"; text: string } | { type: "point"; title: string; text: string } | { type: "h"; text: string };

export type Article = {
  slug: string;
  title: string;
  date: string; // ISO
  author: string;
  category: string;
  cover: ImageKey;
  excerpt: string;
  body: Block[];
  original: string;
};

export const articles: Article[] = [
  {
    slug: "south-west-toilets-a-balanced-perspective",
    title: "Harnessing Vastu Shastra for South-West Toilets: A Balanced Perspective",
    date: "2024-03-07",
    author: "Ravi Kushal Garagandor",
    category: "Directions",
    cover: "concrete-light",
    excerpt:
      "Why Vastu advises against a toilet in the south-west — and what can be done when relocating it is not an option.",
    original: "https://vaastava.com/2024/03/07/harnessing-vastu-shastra-for-south-west-toilets-a-balanced-perspective/",
    body: [
      { type: "p", text: "The ancient Indian science of architecture, Vastu Shastra, has been guiding us for centuries on how to create harmonious spaces. Today, we delve into an often-overlooked aspect — the placement and attributes of toilets, particularly in the south-west direction." },
      { type: "p", text: "According to Vastu Shastra, each direction has its own unique attributes, and the south-west is associated with the element of Earth. It is considered the place of ‘Nairutya’. Therefore, Vastu advises against having a toilet in the south-west zone of a home or office." },
      { type: "p", text: "The primary reason is that the south-west direction is said to bring stability, and having a toilet there can lead to instability. The waste and water elements of a restroom can weaken the Earth element, leading to disturbances in personal and professional life." },
      { type: "p", text: "However, if a south-west toilet already exists and relocating it is not an option, there are several remedies suggested by Vastu experts. The aim is to lessen the negative impact and bring in positive energy." },
      { type: "p", text: "In conclusion, while Vastu Shastra ideally discourages south-west toilets, there are remedies if changing the layout is not feasible. The goal of Vastu is to create a harmonious space that promotes well-being. Every home and office is unique, and so are their Vastu needs — consultation with a Vastu expert can provide personalised guidance for your space." },
    ],
  },
  {
    slug: "vastu-for-factory",
    title: "Vastu for Factory",
    date: "2024-02-23",
    author: "Vaastava",
    category: "Industrial",
    cover: "factory-facade",
    excerpt: "Why some manufacturers consider Vastu when planning a factory — from material flow to the use of space.",
    original: "https://vaastava.com/2024/02/23/vastu-for-factory/",
    body: [
      { type: "p", text: "Vastu principles are considered important by some individuals and businesses when it comes to designing and constructing factories. Here are some reasons why people might prioritise Vastu in a factory setting:" },
      { type: "point", title: "Production efficiency", text: "Vastu aims to create an environment that is conducive to smooth operations." },
      { type: "point", title: "Safety and well-being of workers", text: "Properly applied Vastu principles can contribute to a safe and healthy work environment." },
      { type: "point", title: "The flow of materials and goods", text: "Vastu guidelines often emphasise the efficient movement of materials and products within a factory space." },
      { type: "point", title: "Reducing operational hurdles", text: "Vastu seeks to minimise potential sources of hindrance or obstacles in a factory." },
      { type: "point", title: "Harmonising energy flow", text: "Vastu principles aim to align the energy flow within a space, which is believed to create a balanced atmosphere." },
      { type: "point", title: "Optimal use of space", text: "Vastu guidelines often encourage efficient use of space, leading to a well-organised, functional layout." },
      { type: "p", text: "It is important to note that while some find value in applying Vastu principles to their factories, these beliefs are based on traditional wisdom and cultural practices, and there is no scientific evidence to prove the efficacy of Vastu conclusively. Individual preferences and cultural beliefs should be taken into account when deciding whether to incorporate Vastu principles into a factory." },
    ],
  },
  {
    slug: "vastu-for-office",
    title: "Vastu for Office",
    date: "2023-10-11",
    author: "Vaastava",
    category: "Workplace",
    cover: "office-glass",
    excerpt: "What businesses look for when they bring Vastu into the workplace — focus, organisation and the impression a space makes.",
    original: "https://vaastava.com/2023/10/11/vastu-for-office/",
    body: [
      { type: "p", text: "Vastu for offices is considered important by many people, particularly in cultures where Vastu principles are followed. Here are some reasons why individuals and businesses may prioritise Vastu in their office spaces:" },
      { type: "point", title: "Focus and clarity", text: "Vastu seeks to harmonise the energy flow within a space, which can help people maintain focus in their work." },
      { type: "point", title: "Use of space", text: "Vastu guidelines often emphasise efficient use of space, leading to a more organised and functional office layout." },
      { type: "point", title: "Atmosphere", text: "A Vastu-compliant office is believed to foster a positive and harmonious work atmosphere." },
      { type: "point", title: "Client impressions", text: "A well-organised and aesthetically pleasing office can create a positive impression on clients and visitors." },
      { type: "point", title: "Reduced stress and conflict", text: "A Vastu-compliant office may help minimise potential sources of stress or conflict." },
      { type: "p", text: "While many find value in applying Vastu principles to their office spaces, these beliefs are based on traditional wisdom and cultural practices, and there is no scientific evidence to prove the efficacy of Vastu conclusively. As with any design consideration, individual preferences and beliefs should be taken into account." },
    ],
  },
  {
    slug: "importance-of-vastu-for-home",
    title: "Vastu for Home",
    date: "2023-10-11",
    author: "Vaastava",
    category: "Residential",
    cover: "living-window",
    excerpt: "Why people bring Vastu into their homes — energy, comfort, family life and a sense of balance.",
    original: "https://vaastava.com/2023/10/11/importance-of-vastu-for-home/",
    body: [
      { type: "p", text: "Vastu, an ancient Indian architectural science, is believed to have a significant impact on the energy and overall well-being of a home. While its importance may vary depending on personal beliefs and cultural practices, here are some reasons why people consider Vastu important for their homes:" },
      { type: "point", title: "Energy flow", text: "Vastu aims to align the energy flow within a space, keeping it positive and harmonious." },
      { type: "point", title: "Health and well-being", text: "Proper Vastu is thought to support an environment that encourages relaxation and a sense of balance." },
      { type: "point", title: "Family harmony", text: "A Vastu-compliant home is said to foster better relationships and a sense of unity among family members." },
      { type: "point", title: "Quality of life", text: "A Vastu-compliant home is designed to provide comfort and convenience, optimising the use of space." },
      { type: "point", title: "Emotional well-being", text: "A well-designed home contributes to a sense of security and contentment." },
      { type: "p", text: "While there is no scientific evidence to prove the efficacy of Vastu conclusively, many people find value in applying these principles to their homes as a means of creating a balanced and harmonious living environment. Personal beliefs and practices vary, and everyone should feel free to explore what resonates with them." },
    ],
  },
];

export const getArticle = (slug: string | undefined) => articles.find((a) => a.slug === slug);

export const formatDate = (iso: string) =>
  new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
