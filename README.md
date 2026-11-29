# 🤖 AI Daily News Digest

An automated AI news digest built using **Google Apps Script, Google News RSS, Gemini API, and Gmail**.

The system collects AI news across multiple topics, uses Gemini to analyze and select the most important stories, formats them into an HTML email, and sends the digest automatically every morning.

---

## 🚀 How It Works

The pipeline follows this process:

```text
5 predefined AI topics
        ↓
Google News RSS
        ↓
5 articles per topic
        ↓
25 candidate articles
        ↓
Gemini API
        ↓
Duplicate removal + importance filtering
        ↓
Top 5 AI stories
        ↓
Summary + career impact
        ↓
HTML email
        ↓
Gmail
```

---

## 📰 News Collection

The project monitors five manually defined topics:

1. AI Industry
2. AI Agents
3. AI Coding Tools
4. AI Careers & Jobs
5. AI Data Analytics

For each topic, the application queries Google News RSS and collects up to five articles.

Therefore:

```text
5 topics × 5 articles = 25 candidate articles
```

These 25 articles form the initial news pool.

---

## 🧠 AI-Powered Filtering

The 25 candidate articles are sent to the **Gemini API**.

Gemini is instructed to:

- Remove duplicate stories
- Ignore clickbait
- Ignore minor announcements
- Ignore promotional content
- Prioritize major AI developments
- Select the five most important stories

The selected stories are then summarized with:

- What Happened
- Why It Matters
- Career Impact

The digest also includes:

- One Thing to Learn Today
- Career Signal

---

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| JavaScript | Core programming language |
| Google Apps Script | Cloud execution and automation |
| Google News RSS | News collection |
| Gemini API | AI analysis and summarization |
| GmailApp | Email delivery |
| HTML/CSS | Email formatting |
| Apps Script Trigger | Daily automation |

---

## 🔄 Processing Flow

### 1. Define Topics

The five news topics are defined in JavaScript:

```javascript
const NEWS_TOPICS = [
  "AI industry",
  "AI agents",
  "AI coding tools",
  "AI careers jobs",
  "AI data analytics"
];
```

### 2. Collect News

For each topic, the application constructs a Google News RSS URL and retrieves the RSS response.

```javascript
const response =
  UrlFetchApp.fetch(newsUrl);
```

### 3. Parse RSS

The RSS/XML response is parsed using:

```javascript
XmlService.parse(...)
```

The article title and link are then extracted.

```javascript
const title =
  items[i].getChildText("title");

const link =
  items[i].getChildText("link");
```

### 4. Build Candidate Pool

Five articles are collected from each topic:

```text
5 topics × 5 articles
= 25 candidate articles
```

### 5. Gemini Analysis

The 25 articles are sent to Gemini through an API request.

Gemini analyzes the candidate pool and selects the five most important stories based on the criteria defined in the prompt.

### 6. HTML Formatting

The Gemini response is converted into an HTML email containing formatted story cards and highlighted sections.

### 7. Email Delivery

The final digest is sent using:

```javascript
GmailApp.sendEmail(...)
```

### 8. Automation

A Google Apps Script time-driven trigger runs the main function automatically each day.

---

## 🔐 API Key Security

The Gemini API key is stored in **Google Apps Script Script Properties** rather than directly inside the source code.

The application retrieves it using:

```javascript
PropertiesService
  .getScriptProperties()
  .getProperty("GEMINI_API_KEY");
```

The API key should **never be committed to GitHub**.

---

## 📧 Example Output

The final email contains:

- AI news headline
- What happened
- Why it matters
- Career impact
- One thing to learn today
- Career signal

<img width="1920" height="3790" alt="image" src="https://github.com/user-attachments/assets/46f5e567-0282-4282-819a-f9fb6d087a8e" />




---

## 🎯 Why I Built This

I built this project to learn how to combine:

- API integration
- RSS data collection
- Data processing
- AI-powered analysis
- Prompt engineering
- HTML email generation
- Cloud automation
- Scheduled workflows

It also provides a practical way to track developments in AI, software development, data analytics, and emerging AI-related careers.

---

## 🔮 Future Improvements

Possible future enhancements include:

- More news sources
- Article publication-date filtering
- Better duplicate detection
- Source reliability scoring
- Historical news storage
- Weekly AI trend reports
- Tracking recurring AI topics
- Dashboard for AI news trends

---

## 📌 Project Architecture

```text
Google Apps Script
        │
        ├── Google News RSS
        │       ↓
        │   News Collection
        │       ↓
        │   25 Articles
        │
        ├── Gemini API
        │       ↓
        │   Top 5 Selection
        │       ↓
        │   AI Analysis
        │
        ├── HTML/CSS
        │       ↓
        │   Email Formatting
        │
        └── GmailApp
                ↓
          Daily Email Digest
```

---
## ✨ Key Features

- Collects AI news from Google News RSS
- Covers 5 manually defined AI topics
- Collects up to 25 candidate articles
- Uses Gemini API for AI-powered filtering
- Removes duplicate and low-value stories
- Selects the top 5 important developments
- Generates career-impact analysis
- Creates a formatted HTML email
- Sends the digest automatically through Gmail
- Runs daily using a Google Apps Script trigger

---
## ⚙️ Setup

1. Create a Google Apps Script project.
2. Add the contents of `Code.gs`.
3. Create a Gemini API key using Google AI Studio.
4. Store the API key in Apps Script Script Properties:

   `GEMINI_API_KEY`

5. Set up a time-driven trigger for `runDailyDigest()`.
6. Authorize the required Google services.
7. Run the workflow.

> Do not hardcode your Gemini API key in the source code or commit it to GitHub.


---
## 👩‍💻Note

**Vidhyalakshmi Ramanujan**

Built as a practical AI automation project to explore API integration, AI-powered data processing, and workflow automation.
