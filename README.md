# Intervue AI 🚀

**Experience the future of interview preparation.**

Intervue AI is a cutting-edge, AI-powered platform designed to revolutionize how candidates prepare for their dream jobs. By combining real-time job market data, advanced AI simulations, and deep technical assessments, Intervue AI provides a holistic ecosystem for career acceleration.

![Intervue AI Banner](./public/overview.png)
*(Note: Place the generated banner image in `public/overview.png`)*

## ✨ Key Features

-   **🤖 AI-Powered Mock Interviews**: Engage in realistic, voice-enabled technical and behavioral interviews powered by advanced LLMs (DeepSeek/Gemini).
-   **🔍 Real-Time Job Discovery**: Integrated with **Adzuna API** to aggregate thousands of live job listings tailored to your profile.
-   **👨‍💻 Live Coding Environment**: Full-featured code editor (Monaco) with multi-language support and real-time execution key for technical rounds.
-   **📊 Career Readiness Dashboard**: Visual analytics to track your preparation progress, skill gaps, and interview performance over time.
-   **📄 Resume Intelligence**: AI-driven resume parsing and optimization suggestions to beat ATS filters.
-   **🔐 Secure & Personal**: Built with NextAuth.js for secure authentication and Prisma/PostgreSQL for robust data management.

## 🛠️ Tech Stack

-   **Framework**: [Next.js 14](https://nextjs.org/) (App Router)
-   **Language**: [TypeScript](https://www.typescriptlang.org/)
-   **Styling**: [Tailwind CSS](https://tailwindcss.com/) + [Shadcn UI](https://ui.shadcn.com/)
-   **Database**: [PostgreSQL](https://www.postgresql.org/) (via [Prisma ORM](https://www.prisma.io/))
-   **Authentication**: [NextAuth.js](https://next-auth.js.org/)
-   **AI Integration**: OpenAI / DeepSeek / Google Gemini APIs
-   **Deployment**: Vercel / VPS

## 🚀 Getting Started

Follow these steps to set up the project locally.

### Prerequisites

-   Node.js 18+
-   PostgreSQL connection

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/yourusername/intervue-ai.git
    cd intervue-ai
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Setup:**
    Create a `.env` file in the root directory (copy from `.env.example` if available) and add your keys:
    ```env
    DATABASE_URL="postgresql://user:password@localhost:5432/intervue_ai"
    NEXTAUTH_SECRET="your-super-secret-key"
    NEXTAUTH_URL="http://localhost:3000"
    
    # AI Providers
    AI_API_KEY="your-api-key"
    
    # Adzuna API (Job Search)
    NEXT_PUBLIC_ADZUNA_APP_ID="your-app-id"
    NEXT_PUBLIC_ADZUNA_API_KEY="your-app-key"
    ```

4.  **Database Migration:**
    Generate the Prisma client and push the schema to your database.
    ```bash
    npx prisma generate
    npx prisma db push
    ```

5.  **Run the Development Server:**
    ```bash
    npm run dev
    ```

    Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
