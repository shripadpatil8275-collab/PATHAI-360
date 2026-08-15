# PATHAI 360 — Stage 4: Real AI Mentor

This stage connects the PATHAI 360 Mentor UI to the OpenAI Responses API through a server-side Node.js backend.

## Setup

### 1. Install Node.js

Install a current Node.js version if it is not already installed.

### 2. Open this project folder in VS Code

Open the integrated terminal in the folder.

### 3. Install dependencies

```bash
npm install
```

### 4. Create your environment file

Copy `.env.example` to `.env` and put your API key in:

```text
OPENAI_API_KEY=your_real_key_here
```

Do not put the key in `app.js` or `index.html`, and do not commit `.env` to GitHub.

### 5. Start PATHAI

```bash
npm start
```

Then open:

http://localhost:3000

## What is now real?

The Mentor receives:
- the student's profile
- class/level
- preferred language
- learning goal
- latest skill-check score
- detected weak areas
- Rural/Urban mode
- the student's current question

The backend converts that context into PATHAI's mentor instructions and sends the request to the AI model.

## Next stage

After the real mentor works, we will build:
1. Adaptive diagnostic assessment
2. AI-generated personalized roadmap
3. Practice engine that remembers mistakes
4. Local-language voice mode
5. Rural/offline PWA mode
6. Build-project recommendations
7. Opportunity matching
8. Final hackathon demo and deployment

## Security

Keep API keys on the server. Never expose them in browser JavaScript or commit them to GitHub.
