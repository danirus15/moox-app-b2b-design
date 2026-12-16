export type Article = {
  id: string;
  title: string;
  category: string;
  excerpt: string;
  readTime: string;
  tint: string;
  image?: string;
  body: string[];
};

export const articles: Article[] = [
  {
    id: "sharp-photos",
    title: "How to Capture Sharp Photos with MOO",
    category: "Photography",
    excerpt: "Simple habits that keep every point-of-view shot crisp and in focus.",
    readTime: "4 min read",
    tint: "from-[#1b6fd6] to-[#16c0c6]",
    image: "/img/explore/img1.avif",
    body: [
      "Because MOO captures from your point of view, the sharpness of every photo depends a lot on how steady you are. The good news: a few small habits make a big difference.",
      "Pause before you press. Take a breath and hold still for a moment before tapping the capture button — even half a second of stillness removes most motion blur.",
      "Mind the light. Face your subject toward the light source whenever possible. More light means a faster shutter and sharper detail.",
      "Keep the lens clean. A quick wipe with the microfiber cloth before you head out keeps your captures clear all day.",
    ],
  },
  {
    id: "pov-videos",
    title: "5 Tips for Better POV Videos",
    category: "Video",
    excerpt: "Shoot smooth, watchable first-person videos with your MOO glasses.",
    readTime: "5 min read",
    tint: "from-[#7b5cf0] to-[#b06ff0]",
    image: "/img/explore/img2.webp",
    body: [
      "First-person video is immersive, but it can get shaky fast. These five tips help you capture footage people actually want to watch.",
      "1. Move slowly. Walk heel-to-toe and turn your head gently. Smooth movement reads as cinematic; quick jerks read as chaos.",
      "2. Lead with your eyes. Look where you want the viewer to look a beat before you move there.",
      "3. Hold the key moments. Give the camera two or three seconds on anything important so it has room to breathe in the edit.",
      "4. Record in good light. Bright, even light keeps the footage clean and detailed.",
      "5. Keep clips short. Lots of short takes are easier to edit than one long, wandering shot.",
    ],
  },
  {
    id: "clear-audio",
    title: "Getting Clear Audio on MOO Axaka",
    category: "Audio",
    excerpt: "Make voice notes and calls sound crisp with the open-ear mics.",
    readTime: "3 min read",
    tint: "from-[#2d3440] to-[#4a5568]",
    image: "/img/explore/img3.jpeg",
    body: [
      "The MOO Axaka records with open-ear microphones, so a little care goes a long way toward clean audio.",
      "Reduce wind. In breezy conditions, turn slightly away from the wind or cup a hand near the temple to shield the mic.",
      "Keep a comfortable distance. For voice notes, normal speaking volume at arm's length from your subject works best.",
      "Enable Noise Reduction in Recording Settings when you're in a busy place — it keeps voices forward and background hum low.",
    ],
  },
  {
    id: "lighting-basics",
    title: "Lighting Basics for Everyday Shots",
    category: "Tips",
    excerpt: "Understand light and your photos and videos instantly improve.",
    readTime: "4 min read",
    tint: "from-[#f5a623] to-[#f97316]",
    image: "/img/explore/img4.jpeg",
    body: [
      "Lighting is the single biggest factor in how your captures look. You don't need gear — just an eye for where the light is coming from.",
      "Golden hour wins. The hour after sunrise and before sunset gives warm, soft light that flatters almost everything.",
      "Avoid harsh midday sun. Overhead light creates strong shadows. Step into open shade for softer, more even results.",
      "Backlight with care. Shooting toward a bright window or sky can silhouette your subject — move so the light falls on them instead.",
    ],
  },
  {
    id: "editing-clips",
    title: "Edit Your MOO Clips Like a Pro",
    category: "Video",
    excerpt: "Turn raw point-of-view footage into a story worth sharing.",
    readTime: "6 min read",
    tint: "from-[#8fe0d8] to-[#5fb8ae]",
    image: "/img/explore/img1.avif",
    body: [
      "Editing is where good footage becomes a great video. A simple, repeatable process keeps your edits fast and fun.",
      "Start with the best moments. Watch everything once and mark your favorite three to five clips before you touch the timeline.",
      "Cut on motion. Trim each clip to the part where something happens, and let movement carry the viewer between shots.",
      "Add a beat. Music gives your video rhythm — cut your clips to land on the beat and the whole thing feels intentional.",
      "Keep it short. A tight 20–40 second video almost always beats a long one.",
    ],
  },
  {
    id: "care-glasses",
    title: "Caring for Your MOO Glasses",
    category: "Guide",
    excerpt: "Keep your glasses looking and working their best for years.",
    readTime: "3 min read",
    tint: "from-[#6fc9e0] to-[#4a9fc2]",
    image: "/img/explore/img4.jpeg",
    body: [
      "A little maintenance keeps your MOO glasses crisp, responsive, and ready to capture.",
      "Clean gently. Use the included microfiber cloth. Avoid paper towels and harsh cleaners, which can scratch the lenses and coating.",
      "Store safely. Pop them in the case when they're not on your face to protect the frame and camera.",
      "Charge smart. Top up before long outings, and avoid leaving the glasses in a hot car — heat is hard on the battery.",
    ],
  },
];

export function getArticle(id: string): Article | undefined {
  return articles.find((a) => a.id === id);
}
