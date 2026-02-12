// src/main.tsx
import { Devvit } from '@devvit/public-api';

Devvit.configure({
  redditAPI: true,
});

// Register the custom post type
Devvit.addCustomPostType({
  name: 'Gridlock Daily',
  height: 'tall', // "tall" allows for better mobile vertical space
  render: (_context) => {
    return (
      <webview
        id="gridlock-webview"
        url="index.html"
        width="100%"
        height="100%"
      />
    );
  },
});

export default Devvit;