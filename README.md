# Certain Connections

A church membership administration app for managing members, regions, and local churches.

Repository: [https://github.com/tundes/certain-connections](https://github.com/tundes/certain-connections)

## Team setup

You’ll need [Visual Studio Code](https://code.visualstudio.com/download), [Git](https://git-scm.com/downloads), [Node.js LTS](https://nodejs.org/en/download), and access to the project’s GitHub repository.

1. In VS Code, open the Command Palette (`Cmd+Shift+P` on Mac or `Ctrl+Shift+P` on Windows/Linux), run **Git: Clone**, and paste `https://github.com/tundes/certain-connections.git`. Open the cloned project folder.
2. In VS Code, install the [Codex extension by OpenAI](https://marketplace.visualstudio.com/items?itemName=openai.chatgpt) from Extensions, then sign in with your Open AI / ChatGPT login details. If struggling to find the login window, check for Codex tab near the top right. 
3. Open **Terminal → New Terminal** and run:

   ```bash
   npm install
   npm run dev
   ```

4. Visit [http://localhost:3000](http://localhost:3000).

The app uses sample data only. Changes are held in memory and reset when the page is refreshed; there is no database yet. To share a browser preview without local setup, the app must be deployed separately.

## Useful checks

```bash
npm run lint
npx tsc --noEmit
npm run build
```

For Git commits, configure your author details once (use your preferred name and GitHub email, or your GitHub noreply address):

```bash
git config --global user.name "Your Name"
git config --global user.email "your-email@example.com"
```
