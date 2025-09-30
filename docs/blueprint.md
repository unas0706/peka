# **App Name**: Peka

## Core Features:

- User Authentication: Secure user registration and login with credential storage. Stores hashed and salted credentials locally; no external database is used in this MVP.
- Category Selection: Displays three card categories: Least Count, Sequence, and Spades.
- Leaderboard Display: Presents a leaderboard for each category, showing player rankings (1st, 2nd, 3rd). Leaderboard information uses AI to select and rank only information for locally stored game results.
- Game Creation: Allows users to create new games by specifying the number of players, player names, and maximum points.
- Real-time Score Updates: Tool to allow Users to input points gained by each player and the value updates to the previous one. It utilizes AI to prevent data inconsistencies and prevent value overflows
- Responsive Design: The application layout should be responsive across various screen sizes and platforms. Provides mobile-app-like responsive styling.

## Style Guidelines:

- Primary color: Deep blue (#3F51B5) for a trustworthy and sophisticated feel.
- Background color: Light gray (#F0F2F5), providing a clean backdrop.
- Accent color: Yellow-amber (#FFC107) for highlights and action elements.
- Font pairing: 'Space Grotesk' (sans-serif) for headers, 'Inter' (sans-serif) for body.
- Use clean and modern icons for categories and actions.
- Mobile-first, responsive layout with clear separation of content areas. Emphasize larger tap targets on mobile.
- Subtle transitions and animations for score updates and page transitions to give a sense of flow.