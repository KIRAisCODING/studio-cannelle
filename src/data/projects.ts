export interface Project {
  id: number;
  name: string;
  category: string;
  year: number;
  video: string;
  poster: string;
}

export const PROJECTS: Project[] = [
  {
    "id": 1,
    "name": "Lockin",
    "category": "Website",
    "year": 2026,
    "video": "/assets/videos/01-lockin.mp4",
    "poster": "/assets/videos/01-lockin.jpg"
  },
  {
    "id": 2,
    "name": "Shortlist",
    "category": "Website",
    "year": 2026,
    "video": "/assets/videos/02-shortlist.mp4",
    "poster": "/assets/videos/02-shortlist.jpg"
  },
  {
    "id": 3,
    "name": "Bombay Bug",
    "category": "Website",
    "year": 2026,
    "video": "/assets/videos/03-bombay-bug.mp4",
    "poster": "/assets/videos/03-bombay-bug.jpg"
  },
  {
    "id": 4,
    "name": "Portfolio",
    "category": "Website",
    "year": 2026,
    "video": "/assets/videos/04-portfolio.mp4",
    "poster": "/assets/videos/04-portfolio.jpg"
  }
];
