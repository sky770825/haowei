# Welcome to your Lovable project

## Project info

**URL**: https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID

## 專案稽核與維護

- **B (HIGH)**：`npm run typecheck`、`npm run lint`（0 error）、`npm run test` 需維持通過。
- **C (MEDIUM)**：API 網址用 `VITE_API_BASE_URL`（見 `.env.example`），勿硬編碼 localhost；專案已有 React Query / 快取跡象。
- **D (LOW/INFO)**：若有圖片 >300KB，請壓縮或改 WebP；RWD 已用 Tailwind 斷點（sm/md），可持續用 breakpoints 控差異。

## 環境變數與 Secret Manager

- **本機開發**：複製 `.env.example` 為 `.env`，填入 Supabase 等金鑰；`.env` 已加入 `.gitignore`，不會被提交。
- **正式環境**：請改用 Secret Manager（如 Vercel 環境變數、Supabase Vault、AWS Secrets Manager 等），在部署時注入變數，勿在程式碼或版控中寫入真實金鑰。

## How can I edit this code?

There are several ways of editing your application.

**Use Lovable**

Simply visit the [Lovable Project](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and start prompting.

Changes made via Lovable will be committed automatically to this repo.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can clone this repo and push changes. Pushed changes will also be reflected in Lovable.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Clone the repository using the project's Git URL.
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm i

# Step 4: Start the development server with auto-reloading and an instant preview.
npm run dev
```

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- Vite
- TypeScript
- React
- shadcn-ui
- Tailwind CSS

## How can I deploy this project?

Simply open [Lovable](https://lovable.dev/projects/REPLACE_WITH_PROJECT_ID) and click on Share -> Publish.

## Can I connect a custom domain to my Lovable project?

Yes, you can!

To connect a domain, navigate to Project > Settings > Domains and click Connect Domain.

Read more here: [Setting up a custom domain](https://docs.lovable.dev/features/custom-domain#custom-domain)
