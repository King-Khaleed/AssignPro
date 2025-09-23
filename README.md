# AssignPro: Modern Assignment Submission Platform

AssignPro is a Next.JS starter project for a modern, all-in-one platform designed to streamline the academic workflow for both students and lecturers. It provides tools to manage assignments, check for plagiarism, and provide feedback efficiently.

This project is a frontend prototype built with **Next.js**, **React**, **TypeScript**, **ShadCN UI**, and **Tailwind CSS**. It uses **Genkit** for its AI-powered features.

## Project State

This is a feature-complete frontend prototype. All UI/UX is implemented, and all user flows are mocked using `localStorage` for data persistence across browser sessions. The application is ready for backend integration.

## Major Features

- **Role-Based Dashboards**: Separate, tailored interfaces for Students and Lecturers.
- **Assignment Management**: Lecturers can create, view, and manage assignments.
- **Student Submission Flow**: Students can view assignments and submit their work through a drag-and-drop interface.
- **AI Plagiarism Checker**: An integrated tool for students to check their work before submission.
- **Grading & Feedback**: UI for lecturers to grade submissions and for students to view their feedback.
- **Authentication**: Complete login and registration flows with client-side validation.
- **Search & Filtering**: Dynamic search and status filtering on assignment dashboards.
- **Responsive Design**: The application is fully responsive and works on mobile, tablet, and desktop screens.
- **Loading & Error States**: Comprehensive use of skeleton loaders, spinners, and user-friendly error messages to create a smooth user experience.

## Getting Started

### Prerequisites

- Node.js (v18 or later recommended)
- npm or yarn

### Setup and Installation

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd <repository-directory>
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a `.env` file in the root of the project by copying the example:
    ```bash
    cp .env.example .env
    ```
    You will need to add your Google AI API key to enable the AI Plagiarism Checker feature.
    ```
    GEMINI_API_KEY=your_api_key_here
    ```

4.  **Run the development server:**
    The application runs on two processes: one for the Next.js frontend and one for the Genkit AI tools.

    -   **Start the Next.js app:**
        ```bash
        npm run dev
        ```
        This will start the frontend on [http://localhost:9002](http://localhost:9002).

    -   **Start the Genkit tools (in a separate terminal):**
        ```bash
        npm run genkit:watch
        ```
        This starts the Genkit development server, which the Next.js app will call for AI features.

### Usage

- **Student Login**:
  - Email: `jane.doe@university.edu`
  - Password: `password`
- **Lecturer Login**:
  - Email: `alan.grant@university.edu`
  - Password: `password`

You can register new users, and they will be saved in your browser's `localStorage`.

## Folder Structure

```
/
├── src/
│   ├── ai/               # Genkit AI flows and configuration
│   ├── app/              # Next.js App Router: pages and layouts
│   │   ├── (dashboard)/  # Route group for all protected dashboard pages
│   │   ├── login/
│   │   ├── register/
│   │   ├── page.tsx      # Landing page
│   │   └── layout.tsx    # Root layout
│   ├── components/       # Reusable React components (UI and features)
│   ├── hooks/            # Custom React hooks (e.g., useAuth, useToast)
│   └── lib/              # Core logic, data, types, and utilities
│       ├── actions.ts    # Server Actions for backend communication
│       ├── data.ts       # Mock data and localStorage logic
│       ├── types.ts      # TypeScript type definitions
│       └── users.ts      # Mock user data and localStorage logic
├── public/               # Static assets (images, fonts, etc.)
└── ...                   # Configuration files
```
